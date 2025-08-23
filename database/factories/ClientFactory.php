<?php

namespace Database\Factories;

use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Factories\Factory;

class ClientFactory extends Factory
{
    protected $model = \App\Models\Client::class;

    public function definition(): array
    {
        return [
            'name' => $this->faker->name,
            'document' => $this->faker->optional()->numerify('###########'),
            'phone' => $this->faker->numerify('11#########'),
            'status' => 'active',
        ];
    }
}
