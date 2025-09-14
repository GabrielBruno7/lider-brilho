<?php

namespace App\Traits;

use App\Services\ErrorLogService;
use Illuminate\Http\Request;

trait LogsErrors
{
    /**
     * Log an exception with context
     */
    protected function logError(\Throwable $exception, Request $request = null, array $context = []): void
    {
        ErrorLogService::log(
            $exception,
            $request ?? request(),
            'error',
            array_merge(['controller' => static::class], $context)
        );
    }

    /**
     * Log a warning message
     */
    protected function logWarning(string $message, array $context = []): void
    {
        ErrorLogService::logWarning(
            $message,
            array_merge(['controller' => static::class], $context)
        );
    }

    /**
     * Log an info message
     */
    protected function logInfo(string $message, array $context = []): void
    {
        ErrorLogService::logInfo(
            $message,
            array_merge(['controller' => static::class], $context)
        );
    }

    /**
     * Log a debug message
     */
    protected function logDebug(string $message, array $context = []): void
    {
        ErrorLogService::logDebug(
            $message,
            array_merge(['controller' => static::class], $context)
        );
    }

    /**
     * Execute a callable with error logging
     */
    protected function executeWithLogging(callable $callback, Request $request = null, array $context = [])
    {
        try {
            return $callback();
        } catch (\Throwable $e) {
            $this->logError($e, $request, $context);
            throw $e; // Re-throw to maintain original behavior
        }
    }

    /**
     * Execute a callable and return a safe response on error
     */
    protected function executeWithSafeResponse(
        callable $callback,
        $errorResponse = null,
        Request $request = null,
        array $context = []
    ) {
        try {
            return $callback();
        } catch (\Throwable $e) {
            $this->logError($e, $request, $context);
            
            if ($errorResponse) {
                return $errorResponse;
            }
            
            return redirect()->back()->with('error', 'Ocorreu um erro inesperado. Tente novamente.');
        }
    }
}