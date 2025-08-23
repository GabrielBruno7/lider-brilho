<?php

namespace App\Models;

use Exception;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    public const STATUS_INACTIVE = 'inactive';
    public const STATUS_ACTIVE = 'active';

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

    public function checkCpf(string $cpf)
    {
        if (!$this->validateDocument($cpf)) {
            throw new Exception('CPF Inválido');
        }
    }

    private function validateDocument(string $document): bool
    {
        if (strlen($document) > 11) {
            return true;
        }

        $document = preg_replace('/[^0-9]/', '', $document);

        if (strlen($document) !== 11) {
            return false;
        }

        if (preg_match('/^(\d)\1{10}$/', $document)) {
            return false;
        }

        for ($t = 9; $t < 11; $t++) {
            $sum = 0;
            for ($i = 0; $i < $t; $i++) {
                $sum += (int) $document[$i] * (($t + 1) - $i);
            }
            $digit = (10 * $sum) % 11;
            if ($digit === 10) {
                $digit = 0;
            }
            if ((int) $document[$t] !== $digit) {
                return false;
            }
        }

        return true;
    }
}
