<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Route extends Model
{
    use HasFactory;

    protected $fillable = [
        'origin_city_id',
        'destination_city_id',
        'distance_km',
        'estimated_duration_minutes',
        'stops',
        'is_active',
    ];

    protected $casts = [
        'distance_km' => 'decimal:2',
        'stops' => 'array',
        'is_active' => 'boolean',
    ];

    protected $appends = ['formatted_duration', 'route_name'];

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the origin city
     */
    public function originCity()
    {
        return $this->belongsTo(City::class, 'origin_city_id');
    }

    /**
     * Get the destination city
     */
    public function destinationCity()
    {
        return $this->belongsTo(City::class, 'destination_city_id');
    }

    /**
     * Get all schedules for this route
     */
    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }

    /**
     * Get upcoming schedules
     */
    public function upcomingSchedules()
    {
        return $this->schedules()
            ->where('departure_date', '>=', now()->toDateString())
            ->where('status', 'scheduled');
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get only active routes
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to search by origin and destination
     */
    public function scopeBetweenCities($query, $originId, $destinationId)
    {
        return $query->where('origin_city_id', $originId)
            ->where('destination_city_id', $destinationId);
    }

    /**
     * Scope to search by origin city
     */
    public function scopeFromCity($query, $cityId)
    {
        return $query->where('origin_city_id', $cityId);
    }

    /**
     * Scope to search by destination city
     */
    public function scopeToCity($query, $cityId)
    {
        return $query->where('destination_city_id', $cityId);
    }

    /**
     * Scope with active schedules
     */
    public function scopeWithActiveSchedules($query)
    {
        return $query->whereHas('schedules', function ($q) {
            $q->where('departure_date', '>=', now()->toDateString())
                ->where('status', 'scheduled');
        });
    }

    // ==================== ACCESSORS ====================

    /**
     * Get formatted duration
     */
    public function getFormattedDurationAttribute(): string
    {
        $hours = floor($this->estimated_duration_minutes / 60);
        $minutes = $this->estimated_duration_minutes % 60;

        if ($hours > 0 && $minutes > 0) {
            return "{$hours}h {$minutes}min";
        } elseif ($hours > 0) {
            return "{$hours}h";
        } else {
            return "{$minutes}min";
        }
    }

    /**
     * Get route name (Origin - Destination)
     */
    public function getRouteNameAttribute(): string
    {
        return $this->originCity->name . ' → ' . $this->destinationCity->name;
    }

    /**
     * Get route name in specific language
     */
    public function getRouteName(string $locale = 'en'): string
    {
        $originName = $locale === 'fr' ? $this->originCity->name_fr : $this->originCity->name_en;
        $destName = $locale === 'fr' ? $this->destinationCity->name_fr : $this->destinationCity->name_en;

        return $originName . ' → ' . $destName;
    }

    // ==================== HELPERS ====================

    /**
     * Check if route has available schedules
     */
    public function hasAvailableSchedules(): bool
    {
        return $this->upcomingSchedules()->exists();
    }

    /**
     * Get number of stops
     */
    public function getStopsCount(): int
    {
        return $this->stops ? count($this->stops) : 0;
    }

    /**
     * Find or create a route between two cities
     */
    public static function findOrCreateBetween(int $originId, int $destinationId, array $attributes = []): self
    {
        return static::firstOrCreate(
            [
                'origin_city_id' => $originId,
                'destination_city_id' => $destinationId,
            ],
            $attributes
        );
    }

    /**
     * Get all bookings for this route through schedules
     */
    public function bookings()
    {
        return $this->hasManyThrough(Booking::class, Schedule::class);
    }
}
