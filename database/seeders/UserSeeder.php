<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'João Vitor',
            'email' => 'joaovitor@example.com',
            'password' => Hash::make('adminadmin'),
            'role' => 'admin',
        ]);

        User::create([
            'name' => 'Maria Financeiro',
            'email' => 'financeiro@example.com',
            'password' => Hash::make('password'),
            'role' => 'financial',
        ]);

        User::create([
            'name' => 'Carlos Funcionario',
            'email' => 'funcionario@example.com',
            'password' => Hash::make('password'),
            'role' => 'employee',
        ]);
    }
}
