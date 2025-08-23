<?php

namespace Database\Seeders;

use App\Models\Client;
use App\Models\Vehicle;
use Illuminate\Database\Seeder;

class ClientVehicleSeeder extends Seeder
{
    public function run(): void
    {
        Client::factory()->count(5)->create()->each(function ($client) {
            Vehicle::factory()->count(rand(1, 3))->create([
                'client_id' => $client->id,
            ]);
        });
    }
}
