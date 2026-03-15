<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScheduleSearchResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = app()->getLocale();

        return [
            'id' => $this->id,

            // Agency
            'agency' => [
                'id' => $this->agency->id,
                'name' => $this->agency->company_name,
                'slug' => $this->agency->slug,
                'logo' => $this->agency->logo_url,
                'seat_selection_type' => $this->agency->seat_selection_type,
            ],

            // Route
            'origin' => [
                'id' => $this->route->originCity->id,
                'name' => $locale === 'fr' ? $this->route->originCity->name_fr : $this->route->originCity->name_en,
            ],
            'destination' => [
                'id' => $this->route->destinationCity->id,
                'name' => $locale === 'fr' ? $this->route->destinationCity->name_fr : $this->route->destinationCity->name_en,
            ],

            // Bus
            'bus_type' => $this->bus->bus_type,
            'amenities' => $this->bus->amenities,

            // Schedule
            'departure_date' => $this->departure_date->format('Y-m-d'),
            'departure_time' => $this->formatted_departure_time,
            'arrival_time' => $this->formatted_arrival_time,
            'duration' => $this->route->formatted_duration,

            // Pricing & Seats
            'price' => (float) $this->base_price,
            'formatted_price' => number_format($this->base_price, 0, '.', ' ') . ' XAF',
            'available_seats' => $this->available_seats,
            'total_seats' => $this->total_seats,

            'is_bookable' => $this->is_bookable,
        ];
    }
}
