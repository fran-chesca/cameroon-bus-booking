<?php

namespace App\Http\Requests\Schedule;

use Illuminate\Foundation\Http\FormRequest;

class StoreScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bus_id' => ['required', 'exists:buses,id'],
            'route_id' => ['required', 'exists:routes,id'],
            'departure_date' => ['required', 'date', 'after_or_equal:today'],
            'departure_time' => ['required', 'date_format:H:i'],
            'arrival_time' => ['required', 'date_format:H:i'],
            'base_price' => ['required', 'numeric', 'min:500', 'max:100000'],
            'vip_price' => ['nullable', 'numeric', 'min:500', 'max:200000'],
            'is_recurring' => ['nullable', 'boolean'],
            'recurring_days' => ['required_if:is_recurring,true', 'array'],
            'recurring_days.*' => ['in:monday,tuesday,wednesday,thursday,friday,saturday,sunday'],
        ];
    }

    public function messages(): array
    {
        return [
            'departure_date.after_or_equal' => 'Departure date must be today or a future date.',
            'base_price.min' => 'Base price must be at least 500 XAF.',
        ];
    }
}
