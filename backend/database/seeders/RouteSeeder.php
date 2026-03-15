<?php

namespace Database\Seeders;

use App\Models\City;
use App\Models\Route;
use Illuminate\Database\Seeder;

class RouteSeeder extends Seeder
{
    public function run(): void
    {
        // Get cities by name
        $cities = City::pluck('id', 'name_en')->toArray();

        $routes = [
            // Major Routes from Douala
            ['origin' => 'Douala', 'destination' => 'Yaoundé', 'distance' => 250, 'duration' => 240],
            ['origin' => 'Douala', 'destination' => 'Bafoussam', 'distance' => 270, 'duration' => 300],
            ['origin' => 'Douala', 'destination' => 'Bamenda', 'distance' => 370, 'duration' => 420],
            ['origin' => 'Douala', 'destination' => 'Limbe', 'distance' => 75, 'duration' => 90],
            ['origin' => 'Douala', 'destination' => 'Buea', 'distance' => 70, 'duration' => 80],
            ['origin' => 'Douala', 'destination' => 'Kumba', 'distance' => 150, 'duration' => 180],
            ['origin' => 'Douala', 'destination' => 'Kribi', 'distance' => 180, 'duration' => 210],
            ['origin' => 'Douala', 'destination' => 'Ebolowa', 'distance' => 270, 'duration' => 300],
            ['origin' => 'Douala', 'destination' => 'Nkongsamba', 'distance' => 140, 'duration' => 150],
            ['origin' => 'Douala', 'destination' => 'Edéa', 'distance' => 60, 'duration' => 60],
            ['origin' => 'Douala', 'destination' => 'Dschang', 'distance' => 300, 'duration' => 330],

            // Major Routes from Yaoundé
            ['origin' => 'Yaoundé', 'destination' => 'Douala', 'distance' => 250, 'duration' => 240],
            ['origin' => 'Yaoundé', 'destination' => 'Bafoussam', 'distance' => 300, 'duration' => 330],
            ['origin' => 'Yaoundé', 'destination' => 'Bamenda', 'distance' => 400, 'duration' => 450],
            ['origin' => 'Yaoundé', 'destination' => 'Kribi', 'distance' => 280, 'duration' => 300],
            ['origin' => 'Yaoundé', 'destination' => 'Ebolowa', 'distance' => 170, 'duration' => 180],
            ['origin' => 'Yaoundé', 'destination' => 'Bertoua', 'distance' => 340, 'duration' => 360],
            ['origin' => 'Yaoundé', 'destination' => 'Sangmélima', 'distance' => 220, 'duration' => 240],
            ['origin' => 'Yaoundé', 'destination' => 'Ngaoundéré', 'distance' => 800, 'duration' => 720],
            ['origin' => 'Yaoundé', 'destination' => 'Garoua', 'distance' => 1000, 'duration' => 900],
            ['origin' => 'Yaoundé', 'destination' => 'Maroua', 'distance' => 1200, 'duration' => 1080],
            ['origin' => 'Yaoundé', 'destination' => 'Mbalmayo', 'distance' => 50, 'duration' => 45],
            ['origin' => 'Yaoundé', 'destination' => 'Limbe', 'distance' => 320, 'duration' => 330],
            ['origin' => 'Yaoundé', 'destination' => 'Buea', 'distance' => 315, 'duration' => 320],

            // Bafoussam Routes
            ['origin' => 'Bafoussam', 'destination' => 'Douala', 'distance' => 270, 'duration' => 300],
            ['origin' => 'Bafoussam', 'destination' => 'Yaoundé', 'distance' => 300, 'duration' => 330],
            ['origin' => 'Bafoussam', 'destination' => 'Bamenda', 'distance' => 95, 'duration' => 120],
            ['origin' => 'Bafoussam', 'destination' => 'Dschang', 'distance' => 50, 'duration' => 60],
            ['origin' => 'Bafoussam', 'destination' => 'Foumban', 'distance' => 75, 'duration' => 90],
            ['origin' => 'Bafoussam', 'destination' => 'Mbouda', 'distance' => 25, 'duration' => 30],

            // Bamenda Routes
            ['origin' => 'Bamenda', 'destination' => 'Douala', 'distance' => 370, 'duration' => 420],
            ['origin' => 'Bamenda', 'destination' => 'Yaoundé', 'distance' => 400, 'duration' => 450],
            ['origin' => 'Bamenda', 'destination' => 'Bafoussam', 'distance' => 95, 'duration' => 120],
            ['origin' => 'Bamenda', 'destination' => 'Kumbo', 'distance' => 120, 'duration' => 150],
            ['origin' => 'Bamenda', 'destination' => 'Wum', 'distance' => 85, 'duration' => 120],

            // Northern Routes
            ['origin' => 'Ngaoundéré', 'destination' => 'Garoua', 'distance' => 280, 'duration' => 300],
            ['origin' => 'Ngaoundéré', 'destination' => 'Yaoundé', 'distance' => 800, 'duration' => 720],
            ['origin' => 'Garoua', 'destination' => 'Maroua', 'distance' => 210, 'duration' => 210],
            ['origin' => 'Garoua', 'destination' => 'Ngaoundéré', 'distance' => 280, 'duration' => 300],
            ['origin' => 'Maroua', 'destination' => 'Kousseri', 'distance' => 210, 'duration' => 240],
            ['origin' => 'Maroua', 'destination' => 'Garoua', 'distance' => 210, 'duration' => 210],

            // Southwest Routes
            ['origin' => 'Limbe', 'destination' => 'Douala', 'distance' => 75, 'duration' => 90],
            ['origin' => 'Limbe', 'destination' => 'Buea', 'distance' => 25, 'duration' => 30],
            ['origin' => 'Buea', 'destination' => 'Douala', 'distance' => 70, 'duration' => 80],
            ['origin' => 'Buea', 'destination' => 'Limbe', 'distance' => 25, 'duration' => 30],
            ['origin' => 'Kumba', 'destination' => 'Douala', 'distance' => 150, 'duration' => 180],
            ['origin' => 'Kumba', 'destination' => 'Mamfe', 'distance' => 120, 'duration' => 180],

            // East Routes
            ['origin' => 'Bertoua', 'destination' => 'Yaoundé', 'distance' => 340, 'duration' => 360],
            ['origin' => 'Bertoua', 'destination' => 'Batouri', 'distance' => 100, 'duration' => 120],
            ['origin' => 'Bertoua', 'destination' => 'Yokadouma', 'distance' => 260, 'duration' => 300],

            // South Routes
            ['origin' => 'Ebolowa', 'destination' => 'Yaoundé', 'distance' => 170, 'duration' => 180],
            ['origin' => 'Ebolowa', 'destination' => 'Kribi', 'distance' => 120, 'duration' => 150],
            ['origin' => 'Ebolowa', 'destination' => 'Ambam', 'distance' => 85, 'duration' => 90],
            ['origin' => 'Kribi', 'destination' => 'Douala', 'distance' => 180, 'duration' => 210],
            ['origin' => 'Kribi', 'destination' => 'Yaoundé', 'distance' => 280, 'duration' => 300],
            ['origin' => 'Kribi', 'destination' => 'Ebolowa', 'distance' => 120, 'duration' => 150],
        ];

        $createdCount = 0;
        foreach ($routes as $route) {
            $originId = $cities[$route['origin']] ?? null;
            $destinationId = $cities[$route['destination']] ?? null;

            if ($originId && $destinationId) {
                Route::firstOrCreate(
                    [
                        'origin_city_id' => $originId,
                        'destination_city_id' => $destinationId,
                    ],
                    [
                        'distance_km' => $route['distance'],
                        'estimated_duration_minutes' => $route['duration'],
                        'is_active' => true,
                    ]
                );
                $createdCount++;
            }
        }

        $this->command->info("✅ Created {$createdCount} routes!");
    }
}
