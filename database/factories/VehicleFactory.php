<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class VehicleFactory extends Factory
{
    protected $model = \App\Models\Vehicle::class;

    public function definition(): array
    {
        $models = [
            'Fiat Uno',
            'Volkswagen Gol',
            'Chevrolet Onix',
            'Hyundai HB20',
            'Ford Ka',
            'Renault Kwid',
            'Honda Civic',
            'Toyota Corolla',
            'Jeep Renegade',
            'Nissan Versa',
        ];

        $colors = [
            'Preto',
            'Branco',
            'Prata',
            'Cinza',
            'Vermelho',
            'Azul',
            'Verde',
            'Amarelo',
        ];

        $placa = strtoupper($this->faker->regexify('[A-Z]{3}[0-9]{1}[A-Z]{1}[0-9]{2}'));

        return [
            'model' => $this->faker->randomElement($models),
            'plate' => $placa,
            'color' => $this->faker->randomElement($colors),
        ];
    }
}
