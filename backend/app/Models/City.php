<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class City extends Model
{
    use HasFactory;

    protected $fillable = [
        'name_en',
        'name_fr',
        'slug',
        'region',
        'latitude',
        'longitude',
        'is_active',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'is_active' => 'boolean',
    ];

    protected $appends = ['name'];

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($city) {
            if (empty($city->slug)) {
                $city->slug = Str::slug($city->name_en);
            }
        });
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get routes originating from this city
     */
    public function originRoutes()
    {
        return $this->hasMany(Route::class, 'origin_city_id');
    }

    /**
     * Get routes ending at this city
     */
    public function destinationRoutes()
    {
        return $this->hasMany(Route::class, 'destination_city_id');
    }

    /**
     * Get all routes (both origin and destination)
     */
    public function allRoutes()
    {
        return Route::where('origin_city_id', $this->id)
            ->orWhere('destination_city_id', $this->id);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get only active cities
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to filter by region
     */
    public function scopeInRegion($query, $region)
    {
        return $query->where('region', $region);
    }

    /**
     * Scope to search cities
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('name_en', 'like', "%{$search}%")
                ->orWhere('name_fr', 'like', "%{$search}%");
        });
    }

    // ==================== ACCESSORS ====================

    /**
     * Get localized name based on app locale
     */
    public function getNameAttribute(): string
    {
        $locale = app()->getLocale();
        return $locale === 'fr' ? $this->name_fr : $this->name_en;
    }

    /**
     * Get region display name
     */
    public function getRegionDisplayAttribute(): string
    {
        $regions = [
            'Adamawa' => ['en' => 'Adamawa', 'fr' => 'Adamaoua'],
            'Centre' => ['en' => 'Centre', 'fr' => 'Centre'],
            'East' => ['en' => 'East', 'fr' => 'Est'],
            'Far North' => ['en' => 'Far North', 'fr' => 'Extrême-Nord'],
            'Littoral' => ['en' => 'Littoral', 'fr' => 'Littoral'],
            'North' => ['en' => 'North', 'fr' => 'Nord'],
            'Northwest' => ['en' => 'Northwest', 'fr' => 'Nord-Ouest'],
            'South' => ['en' => 'South', 'fr' => 'Sud'],
            'Southwest' => ['en' => 'Southwest', 'fr' => 'Sud-Ouest'],
            'West' => ['en' => 'West', 'fr' => 'Ouest'],
        ];

        $locale = app()->getLocale();
        return $regions[$this->region][$locale] ?? $this->region;
    }

    // ==================== HELPERS ====================

    /**
     * Get list of all Cameroon regions
     */
    public static function getRegions(): array
    {
        return [
            'Adamawa',
            'Centre',
            'East',
            'Far North',
            'Littoral',
            'North',
            'Northwest',
            'South',
            'Southwest',
            'West',
        ];
    }
}
