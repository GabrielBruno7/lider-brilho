<?php

namespace Database\Seeders;

use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $services = [
            ['name' => 'Lavagem simples', 'description' => 'Lavagem externa do veículo', 'price' => 50.00],
            ['name' => 'Lavagem completa', 'description' => 'Lavagem interna e externa', 'price' => 100.00],
            ['name' => 'Polimento', 'description' => 'Polimento completo da lataria', 'price' => 200.00],
            ['name' => 'Higienização interna', 'description' => 'Limpeza completa interna', 'price' => 150.00],
            ['name' => 'Troca de óleo', 'description' => 'Troca de óleo e filtro', 'price' => 120.00],
        ];

        foreach ($services as $service) {
            Service::create($service);
        }
    }
}