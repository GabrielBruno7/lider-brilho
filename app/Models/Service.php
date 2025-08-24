<?php

namespace App\Models;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Service extends Model
{
    use HasFactory;

    protected $table = 'services';

    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = ['name', 'description', 'price'];

    protected static function booted()
    {
        static::creating(function ($service) {
            $service->id = (string) Str::uuid();
        });
    }

    public function orders()
    {
        return $this->belongsToMany(Order::class, 'order_service')
            ->withPivot('price')
            ->withTimestamps()
        ;
    }
}
