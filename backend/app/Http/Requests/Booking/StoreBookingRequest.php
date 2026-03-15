<?php

namespace App\Http\Requests\Booking;

use Illuminate\Foundation\Http\FormRequest;

class StoreBookingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'schedule_id' => ['required', 'exists:schedules,id'],
            'seat_numbers' => ['required', 'array', 'min:1', 'max:10'],
            'seat_numbers.*' => ['required', 'string'],

            // Guest info (required if not logged in)
            'guest_name' => ['required_without:user_id', 'string', 'max:255'],
            'guest_email' => ['required_without:user_id', 'email', 'max:255'],
            'guest_phone' => ['required_without:user_id', 'string', 'max:20'],

            // Passengers
            'passengers' => ['required', 'array', 'min:1'],
            'passengers.*.seat_number' => ['required', 'string'],
            'passengers.*.first_name' => ['required', 'string', 'max:100'],
            'passengers.*.last_name' => ['required', 'string', 'max:100'],
            'passengers.*.phone' => ['nullable', 'string', 'max:20'],
            'passengers.*.email' => ['nullable', 'email', 'max:255'],
            'passengers.*.id_type' => ['nullable', 'in:cni,passport,other'],
            'passengers.*.id_number' => ['nullable', 'string', 'max:50'],
            'passengers.*.gender' => ['nullable', 'in:male,female,other'],
            'passengers.*.is_primary' => ['nullable', 'boolean'],

            // Additional
            'special_requests' => ['nullable', 'string', 'max:1000'],
            'boarding_point' => ['nullable', 'string', 'max:255'],
            'dropping_point' => ['nullable', 'string', 'max:255'],
        ];
    }

    public function messages(): array
    {
        $locale = app()->getLocale();

        if ($locale === 'fr') {
            return [
                'schedule_id.required' => 'L\'horaire est requis.',
                'seat_numbers.required' => 'Veuillez sélectionner au moins un siège.',
                'passengers.required' => 'Les informations des passagers sont requises.',
            ];
        }

        return [
            'schedule_id.required' => 'Schedule is required.',
            'seat_numbers.required' => 'Please select at least one seat.',
            'passengers.required' => 'Passenger information is required.',
        ];
    }
}
