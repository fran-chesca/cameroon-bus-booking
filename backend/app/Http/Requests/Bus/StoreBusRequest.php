<?php

namespace App\Http\Requests\Bus;

use Illuminate\Foundation\Http\FormRequest;

class StoreBusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'bus_number' => ['required', 'string', 'max:50', 'unique:buses'],
            'plate_number' => ['required', 'string', 'max:20', 'unique:buses'],
            'brand' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'year' => ['nullable', 'integer', 'min:2000', 'max:' . (date('Y') + 1)],
            'bus_type' => ['required', 'in:Standard,Classic,VIP,VVIP'],
            'total_seats' => ['required', 'integer', 'min:10', 'max:100'],
            'seats_per_row' => ['nullable', 'integer', 'in:3,4,5'],
            'seat_layout' => ['nullable', 'array'],
            'has_ac' => ['nullable', 'boolean'],
            'has_wifi' => ['nullable', 'boolean'],
            'has_tv' => ['nullable', 'boolean'],
            'has_usb_charging' => ['nullable', 'boolean'],
            'has_refreshments' => ['nullable', 'boolean'],
            'has_toilet' => ['nullable', 'boolean'],
            'has_legroom' => ['nullable', 'boolean'],
            'images' => ['nullable', 'array', 'max:5'],
            'images.*' => ['image', 'mimes:jpeg,png,jpg', 'max:2048'],
        ];
    }
}
