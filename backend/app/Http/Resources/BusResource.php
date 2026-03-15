<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BusResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'bus_number' => $this->bus_number,
            'plate_number' => $this->plate_number,
            'brand' => $this->brand,
            'model' => $this->model,
            'year' => $this->year,
            'bus_type' => $this->bus_type,
            'bus_type_label' => $this->bus_type_label,
            'total_seats' => $this->total_seats,
            'seats_per_row' => $this->seats_per_row,
            'seat_layout' => $this->seat_layout ?? $this->getDefaultSeatLayout(),
            'amenities' => $this->amenities,
            'images' => $this->image_urls,
            'status' => $this->status,

            // Agency info
            'agency' => $this->when(
                $this->relationLoaded('agency'),
                fn() => [
                    'id' => $this->agency->id,
                    'company_name' => $this->agency->company_name,
                    'slug' => $this->agency->slug,
                ]
            ),

            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
