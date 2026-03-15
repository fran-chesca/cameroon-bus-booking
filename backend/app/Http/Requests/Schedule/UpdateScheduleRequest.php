<?php

namespace App\Http\Requests\Schedule;

use Illuminate\Foundation\Http\FormRequest;

class UpdateScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bus_id' => ['sometimes', 'exists:buses,id'],
            'departure_date' => ['sometimes', 'date', 'after_or_equal:today'],
            'departure_time' => ['sometimes', 'date_format:H:i'],
            'arrival_time' => ['sometimes', 'date_format:H:i'],
            'base_price' => ['sometimes', 'numeric', 'min:500', 'max:100000'],
            'vip_price' => ['nullable', 'numeric', 'min:500', 'max:200000'],
            'status' => ['sometimes', 'in:scheduled,cancelled,delayed'],
            'status_reason' => ['required_if:status,cancelled,delayed', 'string', 'max:500'],
            'delayed_departure_time' => ['required_if:status,delayed', 'date_format:H:i'],
        ];
    }
}
