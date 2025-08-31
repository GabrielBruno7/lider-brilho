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

    protected $appends = [
        'status_formatted',
        'short_id',
        'is_paid_formatted',
        'payment_method_formatted'
    ];

    protected $fillable = [
        'client_id',
        'vehicle_id',
        'status',
        'paid',
        'payment_method',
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

    public function getShortIdAttribute()
    {
        return explode('-', $this->id)[0];
    }

    public function getStatusFormattedAttribute()
    {
        return match ($this->status) {
            'pending' => ['text' => 'Aberto', 'color' => 'text-blue-300'],
            'in_progress' => ['text' => 'Em andamento', 'color' => 'text-yellow-300'],
            'completed' => ['text' => 'Concluído', 'color' => 'text-green-300'],
            'canceled' => ['text' => 'Cancelado', 'color' => 'text-red-300'],
        };
    }

    public function getPaymentMethodFormattedAttribute()
    {
        return match ($this->payment_method) {
            'pix' => 'Pix',
            'money' => 'Dinheiro',
            'card' => 'Cartão',
        };
    }

    public function getIsPaidFormattedAttribute()
    {
        return match ($this->paid) {
            0 => ['text' => 'Não pago', 'color' => 'text-red-300'],
            1 => ['text' => 'Pago', 'color' => 'text-green-300']
        };
    }
}
