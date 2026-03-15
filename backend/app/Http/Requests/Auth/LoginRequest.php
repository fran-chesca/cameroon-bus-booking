<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        $locale = app()->getLocale();

        if ($locale === 'fr') {
            return [
                'email.required' => 'L\'email est requis.',
                'email.email' => 'Format d\'email invalide.',
                'password.required' => 'Le mot de passe est requis.',
            ];
        }

        return [
            'email.required' => 'Email is required.',
            'email.email' => 'Invalid email format.',
            'password.required' => 'Password is required.',
        ];
    }
}
