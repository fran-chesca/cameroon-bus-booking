<?php

namespace App\Http\Requests\Payment;

use Illuminate\Foundation\Http\FormRequest;

class InitiatePaymentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'booking_id' => ['required', 'exists:bookings,id'],
            'payment_method' => ['required', 'in:mtn_momo,orange_money,cash'],
            'phone_number' => ['required_if:payment_method,mtn_momo,orange_money', 'string', 'max:20'],
        ];
    }

    public function messages(): array
    {
        return [
            'phone_number.required_if' => 'Phone number is required for mobile money payments.',
        ];
    }
}

