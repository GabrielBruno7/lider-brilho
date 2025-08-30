<?php

namespace App\Models;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Vehicle extends Model
{
    use HasFactory;

    protected $table = 'vehicles';
    public $incrementing = false;
    protected $keyType = 'string';
    protected $appends = ['plate_formatted'];
    protected $fillable = ['client_id', 'model', 'plate', 'color'];

    protected static function booted()
    {
        static::creating(function ($vehicle) {
            $vehicle->id = (string) Str::uuid();
        });
    }
    
    public function getPlateFormattedAttribute()
    {
        $cleaned = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', $this->plate));

        if (strlen($cleaned) === 7) {
            return substr($cleaned, 0, 3) . '-' . substr($cleaned, 3);
        }

        return $this->plate;
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class, 'client_id', 'id');
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}
