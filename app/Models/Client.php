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
    protected $appends = ['phone_formatted'];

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

    public function getPhoneFormattedAttribute()
    {
        $phone = preg_replace('/\D/', '', $this->phone);

        if (strlen($phone) === 11) {
            return sprintf("(%s) %s %s-%s",
                substr($phone, 0, 2),
                substr($phone, 2, 1),
                substr($phone, 3, 4),
                substr($phone, 7)
            );
        }

        return $this->phone;
    }
}
