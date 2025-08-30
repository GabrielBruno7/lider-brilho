<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Order;
use App\Models\Client;
use App\Models\Vehicle;
use App\Models\Service;
use Illuminate\Support\Str;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $client = Client::first();
        $vehicle = Vehicle::first();

        if (!$client || !$vehicle) {
            $this->command->warn('Nenhum cliente ou veículo encontrado para criar ordem.');
            return;
        }

        $order = Order::create([
            'id' => (string) Str::uuid(),
            'client_id' => $client->id,
            'vehicle_id' => $vehicle->id,
            'status' => 'pending',
            'total' => 0,
        ]);

        $services = Service::inRandomOrder()->take(2)->get();

        foreach ($services as $service) {
            $order->services()->attach($service->id, [
                'price' => $service->price,
            ]);
        }

        $order->update([
            'total' => $services->sum('price'),
        ]);
    }
}
