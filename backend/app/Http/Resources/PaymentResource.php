<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PaymentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'payment_reference' => $this->payment_reference,
            'amount' => (float) $this->amount,
            'formatted_amount' => $this->formatted_amount,
            'currency' => $this->currency,
            'payment_method' => $this->payment_method,
            'payment_method_label' => $this->payment_method_label,
            'phone_number' => $this->when(
                $this->isMobileMoney(),
                $this->phone_number
            ),
            'transaction_id' => $this->transaction_id,
            'status' => $this->status,
            'status_color' => $this->getStatusColor(),
            'failure_reason' => $this->failure_reason,

            // Refund info
            'refund_amount' => $this->refund_amount ? (float) $this->refund_amount : null,
            'refunded_at' => $this->refunded_at?->toISOString(),

            'paid_at' => $this->paid_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
