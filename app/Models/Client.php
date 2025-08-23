<?php

namespace App\Models;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    use HasFactory;

    protected $table = 'clients';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $fillable = ['name', 'document', 'phone', 'status'];

    protected static function booted()
    {
        static::creating(function ($client) {
            $client->id = (string) Str::uuid();
        });
    }

    public function vehicles(): HasMany
    {
        return $this->hasMany(Vehicle::class, 'client_id', 'id');
    }
}
