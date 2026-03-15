<?php

namespace Database\Seeders;

use App\Models\Agency;
use App\Models\Bus;
use App\Models\Route;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoAgencySeeder extends Seeder
{
    public function run(): void
    {
        // Create demo agencies
        $agencies = [
            [
                'company_name' => 'Touristique Express',
                'email' => 'contact@touristique.cm',
                'phone' => '677000001',
                'city' => 'Douala',
                'seat_selection_type' => 'visual',
                'description_en' => 'The leading bus company in Cameroon with over 20 years of experience.',
                'description_fr' => 'La principale compagnie de bus au Cameroun avec plus de 20 ans d\'expérience.',
            ],
            [
                'company_name' => 'Vatican Express',
                'email' => 'info@vaticanexpress.cm',
                'phone' => '677000002',
                'city' => 'Yaoundé',
                'seat_selection_type' => 'visual',
                'description_en' => 'Comfortable and safe travel across Cameroon.',
                'description_fr' => 'Voyage confortable et sûr à travers le Cameroun.',
            ],
            [
                'company_name' => 'General Express Voyages',
                'email' => 'contact@generalexpress.cm',
                'phone' => '677000003',
                'city' => 'Bafoussam',
                'seat_selection_type' => 'automatic',
                'description_en' => 'Fast and reliable bus services connecting major cities.',
                'description_fr' => 'Services de bus rapides et fiables reliant les grandes villes.',
            ],
            [
                'company_name' => 'Buca Voyages',
                'email' => 'info@bucavoyages.cm',
                'phone' => '677000004',
                'city' => 'Buea',
                'seat_selection_type' => 'visual',
                'description_en' => 'Your trusted partner for Southwest region travels.',
                'description_fr' => 'Votre partenaire de confiance pour les voyages dans la région du Sud-Ouest.',
            ],
            [
                'company_name' => 'Finex Voyages',
                'email' => 'contact@finexvoyages.cm',
                'phone' => '677000005',
                'city' => 'Bamenda',
                'seat_selection_type' => 'automatic',
                'description_en' => 'Serving the Northwest region with excellence.',
                'description_fr' => 'Au service de la région du Nord-Ouest avec excellence.',
            ],
        ];

        foreach ($agencies as $index => $agencyData) {
            // Create agency user
            $user = User::create([
                'name' => $agencyData['company_name'],
                'email' => $agencyData['email'],
                'password' => Hash::make('password123'),
                'phone' => $agencyData['phone'],
                'role' => 'agency',
                'status' => 'active',
                'preferred_language' => 'fr',
                'email_verified_at' => now(),
            ]);

            // Create agency
            $agency = Agency::create([
                'user_id' => $user->id,
                'company_name' => $agencyData['company_name'],
                'license_number' => 'LIC-' . str_pad($index + 1, 6, '0', STR_PAD_LEFT),
                'description_en' => $agencyData['description_en'],
                'description_fr' => $agencyData['description_fr'],
                'address' => 'Main Bus Station',
                'city' => $agencyData['city'],
                'phone' => $agencyData['phone'],
                'whatsapp' => $agencyData['phone'],
                'email' => $agencyData['email'],
                'seat_selection_type' => $agencyData['seat_selection_type'],
                'verification_status' => 'approved',
                'verified_at' => now(),
                'status' => 'active',
                'commission_rate' => 5.00,
            ]);

            // Create buses for this agency
            $busTypes = ['Classic', 'VIP'];

            for ($b = 1; $b <= 3; $b++) {
                // Pick a type: VIP for bus 3, Classic for others
                $type = ($b % 3 === 0) ? 'VIP' : 'Classic';

                Bus::create([
                    'agency_id' => $agency->id,
                    'bus_number' => strtoupper(substr($agencyData['company_name'], 0, 2)) . '-' . str_pad($b, 3, '0', STR_PAD_LEFT),
                    'plate_number' => 'LT-' . rand(1000, 9999) . '-' . chr(rand(65, 90)),
                    'brand' => ['Toyota', 'Mercedes', 'Volvo'][rand(0, 2)],
                    'model' => ['Coaster', 'Sprinter', 'B7R'][rand(0, 2)],
                    'year' => rand(2018, 2024),
                    'bus_type' => $type,
                    'total_seats' => $type === 'VIP' ? 30 : 60,
                    'seats_per_row' => $type === 'VIP' ? 3 : 5,
                    'has_ac' => true,
                    'has_wifi' => $type === 'VIP',
                    'has_tv' => true,
                    'has_usb_charging' => $type === 'VIP',
                    'has_refreshments' => $type === 'VIP',
                    'has_toilet' => $type === 'VIP',
                    'has_legroom' => $type === 'VIP',
                    'status' => 'active',
                ]);
            }

            $this->command->info("✅ Created agency: {$agencyData['company_name']}");
        }

        // Create some demo schedules
        $this->createDemoSchedules();

        $this->command->info('');
        $this->command->info('📧 Demo Agency Logins:');
        $this->command->info('   contact@touristique.cm / password123');
        $this->command->info('   info@vaticanexpress.cm / password123');
        $this->command->info('   contact@generalexpress.cm / password123');
    }

    private function createDemoSchedules(): void
    {
        $agencies = Agency::with('buses')->get();
        $routes = Route::take(10)->get();

        if ($routes->isEmpty()) {
            return;
        }

        foreach ($agencies as $agency) {
            foreach ($agency->buses as $bus) {
                // Create schedules for next 7 days
                for ($day = 0; $day < 7; $day++) {
                    $route = $routes->random();
                    $departureDate = now()->addDays($day);

                    // Morning departure
                    Schedule::create([
                        'agency_id' => $agency->id,
                        'bus_id' => $bus->id,
                        'route_id' => $route->id,
                        'departure_date' => $departureDate->toDateString(),
                        'departure_time' => '06:00:00',
                        'arrival_time' => $departureDate->copy()->addMinutes($route->estimated_duration_minutes)->format('H:i:s'),
                        'base_price' => $this->calculatePrice($route->distance_km, $bus->bus_type),
                        'vip_price' => $bus->bus_type === 'VIP' ? null : $this->calculatePrice($route->distance_km, 'VIP'),
                        'total_seats' => $bus->total_seats,
                        'available_seats' => $bus->total_seats,
                        'booked_seats' => [],
                        'status' => 'scheduled',
                    ]);

                    // Afternoon departure
                    if ($day < 3) {
                        Schedule::create([
                            'agency_id' => $agency->id,
                            'bus_id' => $bus->id,
                            'route_id' => $route->id,
                            'departure_date' => $departureDate->toDateString(),
                            'departure_time' => '14:00:00',
                            'arrival_time' => $departureDate->copy()->addMinutes($route->estimated_duration_minutes + 480)->format('H:i:s'),
                            'base_price' => $this->calculatePrice($route->distance_km, $bus->bus_type),
                            'total_seats' => $bus->total_seats,
                            'available_seats' => $bus->total_seats,
                            'booked_seats' => [],
                            'status' => 'scheduled',
                        ]);
                    }
                }
            }
        }

        $this->command->info('✅ Created demo schedules for next 7 days');
    }

    private function calculatePrice(float $distance, string $busType): float
    {
        $baseRate = match($busType) {
            'VIP' => 25,
            'VVIP' => 35,
            'Classic' => 18,
            default => 15,
        };

        // Price per km + base fare
        $price = ($distance * $baseRate) + 500;

        // Round to nearest 500
        return ceil($price / 500) * 500;
    }
}
