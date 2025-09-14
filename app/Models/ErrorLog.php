<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ErrorLog extends Model
{
    protected $fillable = [
        'user_id',
        'level',
        'message',
        'exception_class',
        'stack_trace',
        'file',
        'line',
        'url',
        'method',
        'request_data',
        'ip_address',
        'user_agent',
        'context',
        'occurred_at',
    ];

    protected $casts = [
        'request_data' => 'array',
        'context' => 'array',
        'occurred_at' => 'datetime',
        'line' => 'integer',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeByLevel($query, string $level)
    {
        return $query->where('level', $level);
    }

    public function scopeRecent($query, int $days = 7)
    {
        return $query->where('occurred_at', '>=', now()->subDays($days));
    }

    public function scopeByUser($query, int $userId)
    {
        return $query->where('user_id', $userId);
    }
}
