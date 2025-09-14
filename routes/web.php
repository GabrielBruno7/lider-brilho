<?php

use App\Http\Controllers\ClientController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ErrorLogController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\VehicleController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::middleware(['role:financial'])->group(function () {
        Route::get('/dashboard/report', [ReportController::class, 'dashboard'])->name('dashboard.report');
    });
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::middleware(['role:employee'])->group(function () {
        Route::resource('clients', ClientController::class);
        Route::resource('services', ServiceController::class);
        Route::resource('vehicles', VehicleController::class);
        Route::resource('orders', OrderController::class);
    });

    // Rotas para sistema de logs - apenas para admins
    Route::middleware(['role:admin'])->group(function () {
        Route::prefix('logs')->name('error-logs.')->group(function () {
            Route::get('/', [ErrorLogController::class, 'index'])->name('index');
            Route::get('/{errorLog}', [ErrorLogController::class, 'show'])->name('show');
            Route::delete('/cleanup', [ErrorLogController::class, 'cleanup'])->name('cleanup');
            Route::get('/export/csv', [ErrorLogController::class, 'export'])->name('export');
            Route::get('/api/dashboard', [ErrorLogController::class, 'dashboard'])->name('dashboard');
        });
        
        // Rota de teste para demonstrar o sistema de logs
        Route::get('/test-logs', function () {
            \App\Services\ErrorLogService::logInfo('Teste do sistema de logs executado', [
                'user_id' => \Illuminate\Support\Facades\Auth::id(),
                'timestamp' => now()->toDateTimeString(),
                'test_data' => ['status' => 'success', 'message' => 'Sistema funcionando']
            ]);
            
            // Simular um erro para teste
            try {
                throw new \Exception('Erro simulado para teste do sistema de logs');
            } catch (\Exception $e) {
                \App\Services\ErrorLogService::log($e, request(), 'error', [
                    'test_type' => 'simulated_error',
                    'user_action' => 'testing_log_system'
                ]);
            }
            
            return redirect()->route('error-logs.index')->with('success', 'Logs de teste criados! Verifique na lista de logs.');
        })->name('test-logs');
    });
});


require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
