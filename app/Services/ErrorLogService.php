<?php

namespace App\Services;

use App\Models\ErrorLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Throwable;

class ErrorLogService
{
    public static function log(
        Throwable $exception,
        Request $request = null,
        string $level = 'error',
        array $context = []
    ): ErrorLog {
        $request = $request ?? request();
        
        return ErrorLog::create([
            'user_id' => Auth::id(),
            'level' => $level,
            'message' => $exception->getMessage(),
            'exception_class' => get_class($exception),
            'stack_trace' => $exception->getTraceAsString(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine(),
            'url' => $request->fullUrl(),
            'method' => $request->method(),
            'request_data' => self::filterSensitiveData($request->all()),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'context' => $context,
            'occurred_at' => now(),
        ]);
    }

    public static function logMessage(
        string $message,
        string $level = 'info',
        array $context = [],
        Request $request = null
    ): ErrorLog {
        $request = $request ?? request();
        
        return ErrorLog::create([
            'user_id' => Auth::id(),
            'level' => $level,
            'message' => $message,
            'url' => $request->fullUrl(),
            'method' => $request->method(),
            'request_data' => self::filterSensitiveData($request->all()),
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'context' => $context,
            'occurred_at' => now(),
        ]);
    }

    public static function logWarning(string $message, array $context = []): ErrorLog
    {
        return self::logMessage($message, 'warning', $context);
    }

    public static function logInfo(string $message, array $context = []): ErrorLog
    {
        return self::logMessage($message, 'info', $context);
    }

    public static function logDebug(string $message, array $context = []): ErrorLog
    {
        return self::logMessage($message, 'debug', $context);
    }

    /**
     * Remove dados sensíveis do request antes de armazenar
     */
    private static function filterSensitiveData(array $data): array
    {
        $sensitiveFields = [
            'password',
            'password_confirmation',
            'token',
            'api_key',
            'secret',
            'credit_card',
            'cvv',
            'ssn',
        ];

        foreach ($sensitiveFields as $field) {
            if (isset($data[$field])) {
                $data[$field] = '[FILTERED]';
            }
        }

        return $data;
    }

    /**
     * Buscar logs com filtros
     */
    public static function getLogsWithFilters(
        ?string $level = null,
        ?int $userId = null,
        ?int $days = 7,
        int $perPage = 15
    ) {
        $query = ErrorLog::with('user')->orderBy('occurred_at', 'desc');

        if ($level) {
            $query->byLevel($level);
        }

        if ($userId) {
            $query->byUser($userId);
        }

        if ($days) {
            $query->recent($days);
        }

        return $query->paginate($perPage);
    }

    /**
     * Limpar logs antigos
     */
    public static function cleanOldLogs(int $daysToKeep = 30): int
    {
        return ErrorLog::where('occurred_at', '<', now()->subDays($daysToKeep))->delete();
    }

    /**
     * Estatísticas de logs
     */
    public static function getLogStats(int $days = 7): array
    {
        $query = ErrorLog::recent($days);

        return [
            'total' => $query->count(),
            'by_level' => $query->selectRaw('level, COUNT(*) as count')
                ->groupBy('level')
                ->pluck('count', 'level')
                ->toArray(),
            'by_day' => $query->selectRaw('DATE(occurred_at) as date, COUNT(*) as count')
                ->groupBy('date')
                ->orderBy('date')
                ->pluck('count', 'date')
                ->toArray(),
        ];
    }
}