<?php

namespace App\Http\Controllers;

use App\Models\ErrorLog;
use App\Services\ErrorLogService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ErrorLogController extends Controller
{

    public function index(Request $request)
    {
        try {
            $logs = ErrorLogService::getLogsWithFilters(
                $request->level,
                $request->user_id,
                $request->days ?? 7,
                $request->per_page ?? 15
            );

            $stats = ErrorLogService::getLogStats($request->days ?? 7);

            return Inertia::render('ErrorLogs/Index', [
                'logs' => $logs,
                'stats' => $stats,
                'filters' => $request->only(['level', 'user_id', 'days', 'per_page']),
                'levels' => ['error', 'warning', 'info', 'debug'],
            ]);
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'view_error_logs'
            ]);
            
            return redirect()->back()->with('error', 'Erro ao carregar logs do sistema.');
        }
    }

    /**
     * Display the specified error log
     */
    public function show(ErrorLog $errorLog)
    {
        try {
            $errorLog->load('user');
            
            return Inertia::render('ErrorLogs/Show', [
                'log' => $errorLog,
            ]);
        } catch (\Throwable $e) {
            ErrorLogService::log($e, request(), 'error', [
                'action' => 'view_single_error_log',
                'log_id' => $errorLog->id
            ]);
            
            return redirect()->route('error-logs.index')->with('error', 'Erro ao visualizar log.');
        }
    }

    public function cleanup(Request $request)
    {
        $request->validate([
            'days_to_keep' => 'required|integer|min:1|max:365'
        ]);

        try {
            $deletedCount = ErrorLogService::cleanOldLogs($request->days_to_keep);

            ErrorLogService::logInfo(
                'Limpeza de logs executada',
                ['days_to_keep' => $request->days_to_keep, 'deleted_count' => $deletedCount]
            );

            return redirect()->route('error-logs.index')
                ->with('success', "Limpeza concluída. {$deletedCount} logs antigos foram removidos.");
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'cleanup_logs',
                'days_to_keep' => $request->days_to_keep ?? null
            ]);
            
            return redirect()->route('error-logs.index')->with('error', 'Erro ao realizar limpeza.');
        }
    }

    public function export(Request $request)
    {
        $request->validate([
            'level' => 'nullable|string|in:error,warning,info,debug',
            'days' => 'nullable|integer|min:1|max:365',
            'user_id' => 'nullable|integer|exists:users,id'
        ]);

        try {
            $query = ErrorLog::with('user')->orderBy('occurred_at', 'desc');

            if ($request->level) {
                $query->byLevel($request->level);
            }

            if ($request->user_id) {
                $query->byUser($request->user_id);
            }

            if ($request->days) {
                $query->recent($request->days);
            }

            $logs = $query->limit(5000)->get(); // Limite de 5000 registros para performance

            // Verificar se há registros para exportar
            if ($logs->isEmpty()) {
                return redirect()->route('error-logs.index')
                    ->with('error', 'Não há registros para exportar com os filtros selecionados.');
            }

            $filename = 'error_logs_' . date('Y-m-d_H-i-s') . '.csv';
            
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            ];

            $callback = function() use ($logs) {
                $file = fopen('php://output', 'w');
                
                // Cabeçalho CSV
                fputcsv($file, [
                    'ID',
                    'Data/Hora',
                    'Nível',
                    'Usuário',
                    'Mensagem',
                    'Arquivo',
                    'Linha',
                    'URL',
                    'Método',
                    'IP',
                    'User Agent'
                ]);

                foreach ($logs as $log) {
                    fputcsv($file, [
                        $log->id,
                        $log->occurred_at->format('d/m/Y H:i:s'),
                        $log->level,
                        $log->user ? $log->user->name : 'Não identificado',
                        $log->message,
                        $log->file,
                        $log->line,
                        $log->url,
                        $log->method,
                        $log->ip_address,
                        $log->user_agent
                    ]);
                }

                fclose($file);
            };

            ErrorLogService::logInfo('Exportação de logs realizada', [
                'filters' => $request->only(['level', 'days', 'user_id']),
                'exported_count' => $logs->count()
            ]);

            return response()->stream($callback, 200, $headers);
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'export_logs'
            ]);
            
            return redirect()->route('error-logs.index')
                ->with('error', 'Erro ao exportar logs.');
        }
    }

    /**
     * Get dashboard statistics for API
     */
    public function dashboard(Request $request)
    {
        try {
            $days = $request->get('days', 7);
            $stats = ErrorLogService::getLogStats($days);
            
            // Logs recentes por nível
            $recentByLevel = ErrorLog::recent($days)
                ->selectRaw('level, COUNT(*) as count')
                ->groupBy('level')
                ->pluck('count', 'level');

            // Top erros mais frequentes
            $topErrors = ErrorLog::recent($days)
                ->where('level', 'error')
                ->selectRaw('message, COUNT(*) as count')
                ->groupBy('message')
                ->orderByDesc('count')
                ->limit(10)
                ->get();

            // Usuários com mais erros
            $topUsers = ErrorLog::with('user')
                ->recent($days)
                ->whereNotNull('user_id')
                ->selectRaw('user_id, COUNT(*) as count')
                ->groupBy('user_id')
                ->orderByDesc('count')
                ->limit(5)
                ->get();

            return response()->json([
                'stats' => $stats,
                'recent_by_level' => $recentByLevel,
                'top_errors' => $topErrors,
                'top_users' => $topUsers,
                'period_days' => $days
            ]);
        } catch (\Throwable $e) {
            ErrorLogService::log($e, $request, 'error', [
                'action' => 'get_dashboard_stats'
            ]);
            
            return response()->json(['error' => 'Erro ao carregar estatísticas'], 500);
        }
    }
}
