<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Order extends Model
{
    use HasFactory;

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'client_id',
        'vehicle_id',
        'status',
        'total',
    ];

    protected static function booted()
    {
        static::creating(function ($service) {
            $service->id = (string) Str::uuid();
        });
    }

    public function client()
    {
        return $this->belongsTo(Client::class);
    }

    public function vehicle()
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function services()
    {
        return  $this->belongsToMany(Service::class, 'order_service')
            ->withPivot('price')
            ->withTimestamps()
        ;
    }
}
