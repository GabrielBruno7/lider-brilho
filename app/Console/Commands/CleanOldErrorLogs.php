<?php

namespace App\Console\Commands;

use App\Services\ErrorLogService;
use Illuminate\Console\Command;

class CleanOldErrorLogs extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'logs:cleanup {--days=30 : Days to keep logs} {--force : Force cleanup without confirmation}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean old error logs from the database';

    public function handle()
    {
        $daysToKeep = (int) $this->option('days');
        $force = $this->option('force');

        if ($daysToKeep < 1) {
            $this->error('Days to keep must be at least 1.');
            return Command::FAILURE;
        }

        $this->info("Preparing to clean error logs older than {$daysToKeep} days...");

        $oldLogsCount = \App\Models\ErrorLog::where('occurred_at', '<', now()->subDays($daysToKeep))->count();

        if ($oldLogsCount === 0) {
            $this->info('No old logs found to clean.');
            return Command::SUCCESS;
        }

        $this->warn("Found {$oldLogsCount} logs that will be deleted.");

        if (!$force && !$this->confirm('Are you sure you want to proceed?')) {
            $this->info('Cleanup cancelled.');
            return Command::SUCCESS;
        }

        $this->info('Starting cleanup...');

        try {
            $deletedCount = ErrorLogService::cleanOldLogs($daysToKeep);

            if ($deletedCount > 0) {
                $this->info("✅ Successfully deleted {$deletedCount} old error logs.");
 
                ErrorLogService::logInfo('Automated log cleanup executed', [
                    'days_to_keep' => $daysToKeep,
                    'deleted_count' => $deletedCount,
                    'executed_via' => 'artisan_command'
                ]);
            } else {
                $this->info('No logs were deleted.');
            }

            return Command::SUCCESS;
        } catch (\Throwable $e) {
            $this->error("❌ Error during cleanup: {$e->getMessage()}");

            ErrorLogService::log($e, null, 'error', [
                'action' => 'automated_log_cleanup',
                'days_to_keep' => $daysToKeep
            ]);

            return Command::FAILURE;
        }
    }
}
