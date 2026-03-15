<?php

namespace Database\Seeders;

use App\Models\City;
use Illuminate\Database\Seeder;

class CitySeeder extends Seeder
{
    public function run(): void
    {
        $cities = [
            // ========== ADAMAWA REGION ==========
            ['name_en' => 'Ngaoundéré', 'name_fr' => 'Ngaoundéré', 'region' => 'Adamawa', 'lat' => 7.3167, 'lng' => 13.5833],
            ['name_en' => 'Meiganga', 'name_fr' => 'Meiganga', 'region' => 'Adamawa', 'lat' => 6.5167, 'lng' => 14.3000],
            ['name_en' => 'Tibati', 'name_fr' => 'Tibati', 'region' => 'Adamawa', 'lat' => 6.4667, 'lng' => 12.6167],
            ['name_en' => 'Banyo', 'name_fr' => 'Banyo', 'region' => 'Adamawa', 'lat' => 6.7500, 'lng' => 11.8167],
            ['name_en' => 'Tignère', 'name_fr' => 'Tignère', 'region' => 'Adamawa', 'lat' => 7.3667, 'lng' => 12.6500],

            // ========== CENTRE REGION ==========
            ['name_en' => 'Yaoundé', 'name_fr' => 'Yaoundé', 'region' => 'Centre', 'lat' => 3.8667, 'lng' => 11.5167],
            ['name_en' => 'Mbalmayo', 'name_fr' => 'Mbalmayo', 'region' => 'Centre', 'lat' => 3.5167, 'lng' => 11.5000],
            ['name_en' => 'Obala', 'name_fr' => 'Obala', 'region' => 'Centre', 'lat' => 4.1667, 'lng' => 11.5333],
            ['name_en' => 'Nanga Eboko', 'name_fr' => 'Nanga Eboko', 'region' => 'Centre', 'lat' => 4.6833, 'lng' => 12.3667],
            ['name_en' => 'Bafia', 'name_fr' => 'Bafia', 'region' => 'Centre', 'lat' => 4.7500, 'lng' => 11.2333],
            ['name_en' => 'Eséka', 'name_fr' => 'Eséka', 'region' => 'Centre', 'lat' => 3.6500, 'lng' => 10.7667],
            ['name_en' => 'Monatélé', 'name_fr' => 'Monatélé', 'region' => 'Centre', 'lat' => 4.2500, 'lng' => 11.2000],
            ['name_en' => 'Ntui', 'name_fr' => 'Ntui', 'region' => 'Centre', 'lat' => 4.4500, 'lng' => 11.6333],
            ['name_en' => 'Akonolinga', 'name_fr' => 'Akonolinga', 'region' => 'Centre', 'lat' => 3.7667, 'lng' => 12.2500],
            ['name_en' => 'Ayos', 'name_fr' => 'Ayos', 'region' => 'Centre', 'lat' => 3.9000, 'lng' => 12.5167],
            ['name_en' => 'Mfou', 'name_fr' => 'Mfou', 'region' => 'Centre', 'lat' => 3.7333, 'lng' => 11.6333],
            ['name_en' => 'Soa', 'name_fr' => 'Soa', 'region' => 'Centre', 'lat' => 3.9833, 'lng' => 11.5833],

            // ========== EAST REGION ==========
            ['name_en' => 'Bertoua', 'name_fr' => 'Bertoua', 'region' => 'East', 'lat' => 4.5833, 'lng' => 13.6833],
            ['name_en' => 'Batouri', 'name_fr' => 'Batouri', 'region' => 'East', 'lat' => 4.4333, 'lng' => 14.3667],
            ['name_en' => 'Abong-Mbang', 'name_fr' => 'Abong-Mbang', 'region' => 'East', 'lat' => 3.9833, 'lng' => 13.1833],
            ['name_en' => 'Yokadouma', 'name_fr' => 'Yokadouma', 'region' => 'East', 'lat' => 3.5167, 'lng' => 15.0500],
            ['name_en' => 'Moloundou', 'name_fr' => 'Moloundou', 'region' => 'East', 'lat' => 2.0500, 'lng' => 15.2167],
            ['name_en' => 'Garoua-Boulaï', 'name_fr' => 'Garoua-Boulaï', 'region' => 'East', 'lat' => 5.8833, 'lng' => 14.5500],
            ['name_en' => 'Bélabo', 'name_fr' => 'Bélabo', 'region' => 'East', 'lat' => 4.9333, 'lng' => 13.3000],

            // ========== FAR NORTH REGION ==========
            ['name_en' => 'Maroua', 'name_fr' => 'Maroua', 'region' => 'Far North', 'lat' => 10.5833, 'lng' => 14.3167],
            ['name_en' => 'Kousseri', 'name_fr' => 'Kousseri', 'region' => 'Far North', 'lat' => 12.0833, 'lng' => 15.0333],
            ['name_en' => 'Mokolo', 'name_fr' => 'Mokolo', 'region' => 'Far North', 'lat' => 10.7333, 'lng' => 13.8000],
            ['name_en' => 'Mora', 'name_fr' => 'Mora', 'region' => 'Far North', 'lat' => 11.0500, 'lng' => 14.1333],
            ['name_en' => 'Yagoua', 'name_fr' => 'Yagoua', 'region' => 'Far North', 'lat' => 10.3500, 'lng' => 15.2333],
            ['name_en' => 'Kaélé', 'name_fr' => 'Kaélé', 'region' => 'Far North', 'lat' => 10.1000, 'lng' => 14.4500],
            ['name_en' => 'Guidiguis', 'name_fr' => 'Guidiguis', 'region' => 'Far North', 'lat' => 10.1167, 'lng' => 14.6833],

            // ========== LITTORAL REGION ==========
            ['name_en' => 'Douala', 'name_fr' => 'Douala', 'region' => 'Littoral', 'lat' => 4.0500, 'lng' => 9.7000],
            ['name_en' => 'Nkongsamba', 'name_fr' => 'Nkongsamba', 'region' => 'Littoral', 'lat' => 4.9500, 'lng' => 9.9333],
            ['name_en' => 'Edéa', 'name_fr' => 'Edéa', 'region' => 'Littoral', 'lat' => 3.8000, 'lng' => 10.1333],
            ['name_en' => 'Loum', 'name_fr' => 'Loum', 'region' => 'Littoral', 'lat' => 4.7167, 'lng' => 9.7333],
            ['name_en' => 'Mbanga', 'name_fr' => 'Mbanga', 'region' => 'Littoral', 'lat' => 4.5000, 'lng' => 9.5667],
            ['name_en' => 'Manjo', 'name_fr' => 'Manjo', 'region' => 'Littoral', 'lat' => 4.8333, 'lng' => 9.8167],
            ['name_en' => 'Penja', 'name_fr' => 'Penja', 'region' => 'Littoral', 'lat' => 4.6333, 'lng' => 9.6833],
            ['name_en' => 'Njombe', 'name_fr' => 'Njombe', 'region' => 'Littoral', 'lat' => 4.5833, 'lng' => 9.6500],

            // ========== NORTH REGION ==========
            ['name_en' => 'Garoua', 'name_fr' => 'Garoua', 'region' => 'North', 'lat' => 9.3000, 'lng' => 13.4000],
            ['name_en' => 'Guider', 'name_fr' => 'Guider', 'region' => 'North', 'lat' => 9.9333, 'lng' => 13.9500],
            ['name_en' => 'Figuil', 'name_fr' => 'Figuil', 'region' => 'North', 'lat' => 9.7500, 'lng' => 13.9667],
            ['name_en' => 'Pitoa', 'name_fr' => 'Pitoa', 'region' => 'North', 'lat' => 9.3833, 'lng' => 13.5000],
            ['name_en' => 'Poli', 'name_fr' => 'Poli', 'region' => 'North', 'lat' => 8.4833, 'lng' => 13.2333],
            ['name_en' => 'Tcholliré', 'name_fr' => 'Tcholliré', 'region' => 'North', 'lat' => 8.4000, 'lng' => 14.1667],
            ['name_en' => 'Rey Bouba', 'name_fr' => 'Rey Bouba', 'region' => 'North', 'lat' => 8.6667, 'lng' => 14.1833],
            ['name_en' => 'Lagdo', 'name_fr' => 'Lagdo', 'region' => 'North', 'lat' => 9.0500, 'lng' => 13.6667],

            // ========== NORTHWEST REGION ==========
            ['name_en' => 'Bamenda', 'name_fr' => 'Bamenda', 'region' => 'Northwest', 'lat' => 5.9500, 'lng' => 10.1500],
            ['name_en' => 'Kumbo', 'name_fr' => 'Kumbo', 'region' => 'Northwest', 'lat' => 6.2000, 'lng' => 10.6667],
            ['name_en' => 'Wum', 'name_fr' => 'Wum', 'region' => 'Northwest', 'lat' => 6.3833, 'lng' => 10.0667],
            ['name_en' => 'Fundong', 'name_fr' => 'Fundong', 'region' => 'Northwest', 'lat' => 6.2500, 'lng' => 10.2667],
            ['name_en' => 'Mbengwi', 'name_fr' => 'Mbengwi', 'region' => 'Northwest', 'lat' => 6.0167, 'lng' => 10.0000],
            ['name_en' => 'Nkambe', 'name_fr' => 'Nkambe', 'region' => 'Northwest', 'lat' => 6.6167, 'lng' => 10.6667],
            ['name_en' => 'Ndop', 'name_fr' => 'Ndop', 'region' => 'Northwest', 'lat' => 5.9667, 'lng' => 10.4167],
            ['name_en' => 'Bali', 'name_fr' => 'Bali', 'region' => 'Northwest', 'lat' => 5.8833, 'lng' => 10.0167],
            ['name_en' => 'Batibo', 'name_fr' => 'Batibo', 'region' => 'Northwest', 'lat' => 5.8333, 'lng' => 9.8500],
            ['name_en' => 'Santa', 'name_fr' => 'Santa', 'region' => 'Northwest', 'lat' => 5.7833, 'lng' => 10.1500],

            // ========== SOUTH REGION ==========
            ['name_en' => 'Ebolowa', 'name_fr' => 'Ebolowa', 'region' => 'South', 'lat' => 2.9000, 'lng' => 11.1500],
            ['name_en' => 'Kribi', 'name_fr' => 'Kribi', 'region' => 'South', 'lat' => 2.9500, 'lng' => 9.9167],
            ['name_en' => 'Sangmélima', 'name_fr' => 'Sangmélima', 'region' => 'South', 'lat' => 2.9333, 'lng' => 11.9833],
            ['name_en' => 'Ambam', 'name_fr' => 'Ambam', 'region' => 'South', 'lat' => 2.3833, 'lng' => 11.2833],
            ['name_en' => 'Lolodorf', 'name_fr' => 'Lolodorf', 'region' => 'South', 'lat' => 3.2333, 'lng' => 10.7333],
            ['name_en' => 'Mvangan', 'name_fr' => 'Mvangan', 'region' => 'South', 'lat' => 2.6667, 'lng' => 11.5167],
            ['name_en' => 'Djoum', 'name_fr' => 'Djoum', 'region' => 'South', 'lat' => 2.6667, 'lng' => 12.6667],
            ['name_en' => 'Mintom', 'name_fr' => 'Mintom', 'region' => 'South', 'lat' => 2.4333, 'lng' => 13.0000],
            ['name_en' => 'Campo', 'name_fr' => 'Campo', 'region' => 'South', 'lat' => 2.3667, 'lng' => 9.8333],

            // ========== SOUTHWEST REGION ==========
            ['name_en' => 'Buea', 'name_fr' => 'Buea', 'region' => 'Southwest', 'lat' => 4.1500, 'lng' => 9.2333],
            ['name_en' => 'Limbe', 'name_fr' => 'Limbé', 'region' => 'Southwest', 'lat' => 4.0167, 'lng' => 9.2000],
            ['name_en' => 'Kumba', 'name_fr' => 'Kumba', 'region' => 'Southwest', 'lat' => 4.6333, 'lng' => 9.4500],
            ['name_en' => 'Tiko', 'name_fr' => 'Tiko', 'region' => 'Southwest', 'lat' => 4.0667, 'lng' => 9.3667],
            ['name_en' => 'Mutengene', 'name_fr' => 'Mutengene', 'region' => 'Southwest', 'lat' => 4.0833, 'lng' => 9.3167],
            ['name_en' => 'Mamfe', 'name_fr' => 'Mamfé', 'region' => 'Southwest', 'lat' => 5.7667, 'lng' => 9.3167],
            ['name_en' => 'Mundemba', 'name_fr' => 'Mundemba', 'region' => 'Southwest', 'lat' => 4.9500, 'lng' => 8.8667],
            ['name_en' => 'Fontem', 'name_fr' => 'Fontem', 'region' => 'Southwest', 'lat' => 5.4667, 'lng' => 9.8833],
            ['name_en' => 'Bangem', 'name_fr' => 'Bangem', 'region' => 'Southwest', 'lat' => 5.1333, 'lng' => 9.8333],
            ['name_en' => 'Ekondo-Titi', 'name_fr' => 'Ekondo-Titi', 'region' => 'Southwest', 'lat' => 4.9167, 'lng' => 9.0833],
            ['name_en' => 'Idenau', 'name_fr' => 'Idenau', 'region' => 'Southwest', 'lat' => 4.2167, 'lng' => 8.9833],

            // ========== WEST REGION ==========
            ['name_en' => 'Bafoussam', 'name_fr' => 'Bafoussam', 'region' => 'West', 'lat' => 5.4667, 'lng' => 10.4167],
            ['name_en' => 'Dschang', 'name_fr' => 'Dschang', 'region' => 'West', 'lat' => 5.4500, 'lng' => 10.0667],
            ['name_en' => 'Mbouda', 'name_fr' => 'Mbouda', 'region' => 'West', 'lat' => 5.6167, 'lng' => 10.2500],
            ['name_en' => 'Foumban', 'name_fr' => 'Foumban', 'region' => 'West', 'lat' => 5.7167, 'lng' => 10.9000],
            ['name_en' => 'Bangangté', 'name_fr' => 'Bangangté', 'region' => 'West', 'lat' => 5.1500, 'lng' => 10.5167],
            ['name_en' => 'Bandjoun', 'name_fr' => 'Bandjoun', 'region' => 'West', 'lat' => 5.3833, 'lng' => 10.4167],
            ['name_en' => 'Bafang', 'name_fr' => 'Bafang', 'region' => 'West', 'lat' => 5.1667, 'lng' => 10.1833],
            ['name_en' => 'Foumbot', 'name_fr' => 'Foumbot', 'region' => 'West', 'lat' => 5.5000, 'lng' => 10.6333],
            ['name_en' => 'Tonga', 'name_fr' => 'Tonga', 'region' => 'West', 'lat' => 4.9667, 'lng' => 10.7000],
            ['name_en' => 'Bana', 'name_fr' => 'Bana', 'region' => 'West', 'lat' => 5.1500, 'lng' => 10.3167],
            ['name_en' => 'Bazou', 'name_fr' => 'Bazou', 'region' => 'West', 'lat' => 5.0667, 'lng' => 10.4667],
            ['name_en' => 'Kekem', 'name_fr' => 'Kekem', 'region' => 'West', 'lat' => 5.1500, 'lng' => 10.0333],
            ['name_en' => 'Baham', 'name_fr' => 'Baham', 'region' => 'West', 'lat' => 5.3333, 'lng' => 10.3833],
            ['name_en' => 'Bamendjou', 'name_fr' => 'Bamendjou', 'region' => 'West', 'lat' => 5.4000, 'lng' => 10.3167],
        ];

        foreach ($cities as $city) {
            City::create([
                'name_en' => $city['name_en'],
                'name_fr' => $city['name_fr'],
                'region' => $city['region'],
                'latitude' => $city['lat'],
                'longitude' => $city['lng'],
                'is_active' => true,
            ]);
        }

        $this->command->info('✅ Created ' . count($cities) . ' Cameroon cities!');
    }
}
