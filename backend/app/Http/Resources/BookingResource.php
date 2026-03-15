<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'booking_reference' => $this->booking_reference,

            // Customer info
            'customer' => [
                'name' => $this->customer_name,
                'email' => $this->customer_email,
                'phone' => $this->customer_phone,
            ],

            // Schedule info
            'schedule' => new ScheduleResource($this->whenLoaded('schedule')),

            // Agency info
            'agency' => $this->when(
                $this->relationLoaded('agency'),
                fn() => [
                    'id' => $this->agency->id,
                    'company_name' => $this->agency->company_name,
                    'phone' => $this->agency->phone,
                ]
            ),

            // Seats
            'seat_numbers' => $this->seat_numbers,
            'formatted_seats' => $this->formatted_seats,
            'number_of_seats' => $this->number_of_seats,

            // Pricing
            'subtotal' => (float) $this->subtotal,
            'service_fee' => (float) $this->service_fee,
            'discount' => (float) $this->discount,
            'total_amount' => (float) $this->total_amount,
            'formatted_total' => number_format($this->total_amount, 0, '.', ' ') . ' XAF',

            // Status
            'booking_status' => $this->booking_status,
            'booking_status_color' => $this->getStatusColor(),
            'payment_status' => $this->payment_status,
            'payment_status_color' => $this->getPaymentStatusColor(),

            // Passengers
            'passengers' => PassengerResource::collection($this->whenLoaded('passengers')),

            // Tickets
            'tickets' => TicketResource::collection($this->whenLoaded('tickets')),

            // Payments
            'payments' => PaymentResource::collection($this->whenLoaded('payments')),

            // Additional info
            'special_requests' => $this->special_requests,
            'boarding_point' => $this->boarding_point,
            'dropping_point' => $this->dropping_point,

            // Cancellation
            'can_cancel' => $this->canBeCancelled(),
            'refund_amount' => $this->when(
                $this->canBeCancelled(),
                fn() => $this->calculateRefundAmount()
            ),
            'cancelled_at' => $this->cancelled_at?->toISOString(),
            'cancellation_reason' => $this->cancellation_reason,

            // Expiry (for pending bookings)
            'expires_at' => $this->when(
                $this->booking_status === 'pending',
                fn() => $this->expires_at?->toISOString()
            ),
            'is_expired' => $this->is_expired,

            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
