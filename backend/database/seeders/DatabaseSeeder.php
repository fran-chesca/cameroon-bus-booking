<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🚌 Seeding Cameroon Bus Booking Database...');
        $this->command->info('');

        $this->call([
            CitySeeder::class,
            AdminSeeder::class,
            RouteSeeder::class,
            DemoAgencySeeder::class,
        ]);

        $this->command->info('');
        $this->command->info('✅ Database seeding completed!');
        $this->command->info('');
        $this->command->info('🔐 Login Credentials:');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->command->info('Admin:  admin@cameroonbus.com / password123');
        $this->command->info('Agency: contact@touristique.cm / password123');
        $this->command->info('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    }
}
