<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ScheduleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,

            // Route info
            'route' => new RouteResource($this->whenLoaded('route')),

            // Bus info
            'bus' => new BusResource($this->whenLoaded('bus')),

            // Agency info
            'agency' => $this->when(
                $this->relationLoaded('agency'),
                fn() => [
                    'id' => $this->agency->id,
                    'company_name' => $this->agency->company_name,
                    'slug' => $this->agency->slug,
                    'logo' => $this->agency->logo_url,
                    'seat_selection_type' => $this->agency->seat_selection_type,
                ]
            ),

            // Schedule details
            'departure_date' => $this->departure_date->format('Y-m-d'),
            'departure_time' => $this->formatted_departure_time,
            'arrival_time' => $this->formatted_arrival_time,
            'departure_datetime' => $this->departure_datetime->toISOString(),

            // Pricing
            'base_price' => (float) $this->base_price,
            'vip_price' => $this->vip_price ? (float) $this->vip_price : null,
            'formatted_price' => number_format($this->base_price, 0, '.', ' ') . ' XAF',

            // Seats
            'total_seats' => $this->total_seats,
            'available_seats' => $this->available_seats,
            'booked_seats' => $this->booked_seats ?? [],
            'booking_percentage' => $this->booking_percentage,

            // Status
            'status' => $this->status,
            'status_color' => $this->getStatusColor(),
            'status_reason' => $this->status_reason,
            'delayed_departure_time' => $this->delayed_departure_time,
            'is_bookable' => $this->is_bookable,

            // Recurring
            'is_recurring' => $this->is_recurring,
            'recurring_days' => $this->recurring_days,

            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
