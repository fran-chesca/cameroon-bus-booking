<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Create Super Admin
        User::create([
            'name' => 'Super Admin',
            'email' => 'admin@cameroonbus.com',
            'password' => Hash::make('password123'),
            'phone' => '670000000',
            'role' => 'admin',
            'status' => 'active',
            'preferred_language' => 'en',
            'email_verified_at' => now(),
        ]);

        // Create French Admin
        User::create([
            'name' => 'Administrateur',
            'email' => 'admin.fr@cameroonbus.com',
            'password' => Hash::make('password123'),
            'phone' => '670000001',
            'role' => 'admin',
            'status' => 'active',
            'preferred_language' => 'fr',
            'email_verified_at' => now(),
        ]);

        $this->command->info('✅ Created admin users!');
        $this->command->info('   📧 admin@cameroonbus.com / password123');
        $this->command->info('   📧 admin.fr@cameroonbus.com / password123');
    }
}
