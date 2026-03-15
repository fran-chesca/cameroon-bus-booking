<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;

class SearchScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'origin_city_id' => ['required', 'exists:cities,id'],
            'destination_city_id' => ['required', 'exists:cities,id', 'different:origin_city_id'],
            'departure_date' => ['required', 'date', 'after_or_equal:today'],
            'passengers' => ['nullable', 'integer', 'min:1', 'max:10'],
            'bus_type' => ['nullable', 'in:Standard,Classic,VIP,VVIP'],
            'sort_by' => ['nullable', 'in:price,departure_time,duration'],
            'sort_order' => ['nullable', 'in:asc,desc'],
        ];
    }
}
