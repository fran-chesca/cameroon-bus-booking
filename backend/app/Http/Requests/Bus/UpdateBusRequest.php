<?php

namespace App\Http\Requests\Bus;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $busId = $this->route('bus')->id;

        return [
            'bus_number' => ['sometimes', 'string', 'max:50', Rule::unique('buses')->ignore($busId)],
            'plate_number' => ['sometimes', 'string', 'max:20', Rule::unique('buses')->ignore($busId)],
            'brand' => ['nullable', 'string', 'max:100'],
            'model' => ['nullable', 'string', 'max:100'],
            'year' => ['nullable', 'integer', 'min:2000', 'max:' . (date('Y') + 1)],
            'bus_type' => ['sometimes', 'in:Standard,Classic,VIP,VVIP'],
            'total_seats' => ['sometimes', 'integer', 'min:10', 'max:100'],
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
            'status' => ['sometimes', 'in:active,maintenance,inactive'],
        ];
    }
}
