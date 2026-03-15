<?php

namespace App\Http\Requests\Agency;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAgencyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $agencyId = $this->route('agency')?->id ?? $this->agency?->id;

        return [
            'company_name' => ['sometimes', 'string', 'max:255'],
            'license_number' => [
                'sometimes',
                'string',
                'max:100',
                Rule::unique('agencies')->ignore($agencyId)
            ],
            'description_en' => ['nullable', 'string', 'max:2000'],
            'description_fr' => ['nullable', 'string', 'max:2000'],
            'address' => ['sometimes', 'string', 'max:500'],
            'city' => ['sometimes', 'string', 'max:100'],
            'phone' => ['sometimes', 'string', 'max:20'],
            'whatsapp' => ['nullable', 'string', 'max:20'],
            'email' => ['sometimes', 'email', 'max:255'],
            'website' => ['nullable', 'url', 'max:255'],
            'seat_selection_type' => ['nullable', 'in:visual,automatic'],
            'logo' => ['nullable', 'image', 'mimes:jpeg,png,jpg', 'max:2048'],
            'banner_image' => ['nullable', 'image', 'mimes:jpeg,png,jpg', 'max:4096'],
        ];
    }
}
