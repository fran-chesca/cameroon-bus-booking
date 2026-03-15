<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AgencyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = app()->getLocale();

        return [
            'id' => $this->id,
            'company_name' => $this->company_name,
            'slug' => $this->slug,
            'logo' => $this->logo_url,
            'banner' => $this->banner_url,
            'description' => $locale === 'fr' ? $this->description_fr : $this->description_en,
            'description_en' => $this->when(auth()->check() && auth()->user()->role === 'admin', $this->description_en),
            'description_fr' => $this->when(auth()->check() && auth()->user()->role === 'admin', $this->description_fr),
            'license_number' => $this->license_number,
            'address' => $this->address,
            'city' => $this->city,
            'phone' => $this->phone,
            'whatsapp' => $this->whatsapp,
            'email' => $this->email,
            'website' => $this->website,
            'seat_selection_type' => $this->seat_selection_type,
            'verification_status' => $this->verification_status,
            'is_verified' => $this->isVerified(),
            'status' => $this->status,
            'commission_rate' => $this->when(
                auth()->check() && in_array(auth()->user()->role, ['admin', 'agency']),
                $this->commission_rate
            ),

            // Include rejection reason only for agency owner or admin
            'rejection_reason' => $this->when(
                $this->verification_status === 'rejected' &&
                auth()->check() &&
                (auth()->id() === $this->user_id || auth()->user()->role === 'admin'),
                $this->rejection_reason
            ),

            // Statistics (only for agency dashboard)
            'statistics' => $this->when(
                $request->routeIs('agency.*') && auth()->check() && auth()->id() === $this->user_id,
                fn() => $this->getStatistics()
            ),

            // Counts
            'buses_count' => $this->when($this->relationLoaded('buses'), fn() => $this->buses->count()),

            'created_at' => $this->created_at?->toISOString(),
            'verified_at' => $this->verified_at?->toISOString(),
        ];
    }
}
