<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CityResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $locale = app()->getLocale();

        return [
            'id' => $this->id,
            'name' => $locale === 'fr' ? $this->name_fr : $this->name_en,
            'name_en' => $this->name_en,
            'name_fr' => $this->name_fr,
            'slug' => $this->slug,
            'region' => $this->region,
            'region_display' => $this->region_display,
            'coordinates' => [
                'latitude' => $this->latitude,
                'longitude' => $this->longitude,
            ],
            'is_active' => $this->is_active,
        ];
    }
}
