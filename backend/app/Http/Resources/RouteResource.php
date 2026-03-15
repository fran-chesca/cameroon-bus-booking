<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class RouteResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'origin' => new CityResource($this->whenLoaded('originCity')),
            'destination' => new CityResource($this->whenLoaded('destinationCity')),
            'origin_city_id' => $this->origin_city_id,
            'destination_city_id' => $this->destination_city_id,
            'route_name' => $this->route_name,
            'distance_km' => $this->distance_km,
            'estimated_duration_minutes' => $this->estimated_duration_minutes,
            'formatted_duration' => $this->formatted_duration,
            'stops' => $this->stops,
            'stops_count' => $this->getStopsCount(),
            'is_active' => $this->is_active,
            'has_available_schedules' => $this->when(
                $this->relationLoaded('schedules'),
                fn() => $this->schedules->where('status', 'scheduled')->count() > 0
            ),
        ];
    }
}
