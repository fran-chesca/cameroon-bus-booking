<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'role' => $this->role,
            'status' => $this->status,
            'preferred_language' => $this->preferred_language,
            'avatar' => $this->avatar_url,
            'email_verified' => !is_null($this->email_verified_at),
            'created_at' => $this->created_at?->toISOString(),

            // Include agency details if user is agency
            'agency' => $this->when(
                $this->role === 'agency' && $this->relationLoaded('agency'),
                fn() => new AgencyResource($this->agency)
            ),
        ];
    }
}
