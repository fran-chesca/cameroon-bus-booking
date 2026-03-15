<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_number' => $this->ticket_number,
            'qr_code_url' => $this->qr_code_url,
            'pdf_url' => $this->pdf_url,
            'status' => $this->status,
            'status_color' => $this->getStatusColor(),
            'is_validated' => $this->is_validated,
            'validated_at' => $this->validated_at?->toISOString(),
            'download_count' => $this->download_count,

            // Passenger info
            'passenger' => new PassengerResource($this->whenLoaded('passenger')),

            // Booking reference
            'booking_reference' => $this->when(
                $this->relationLoaded('booking'),
                fn() => $this->booking->booking_reference
            ),

            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
