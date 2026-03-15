<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Bus extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'agency_id',
        'bus_number',
        'plate_number',
        'brand',
        'model',
        'year',
        'bus_type',
        'total_seats',
        'seats_per_row',
        'seat_layout',
        'has_ac',
        'has_wifi',
        'has_tv',
        'has_usb_charging',
        'has_refreshments',
        'has_toilet',
        'has_legroom',
        'images',
        'status',
    ];

    protected $casts = [
        'seat_layout' => 'array',
        'images' => 'array',
        'has_ac' => 'boolean',
        'has_wifi' => 'boolean',
        'has_tv' => 'boolean',
        'has_usb_charging' => 'boolean',
        'has_refreshments' => 'boolean',
        'has_toilet' => 'boolean',
        'has_legroom' => 'boolean',
        'year' => 'integer',
    ];

    protected $appends = ['amenities', 'image_urls'];

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the agency that owns the bus
     */
    public function agency()
    {
        return $this->belongsTo(Agency::class);
    }

    /**
     * Get all schedules for this bus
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
     * Scope to get only active buses
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope to filter by bus type
     */
    public function scopeOfType($query, $type)
    {
        return $query->where('bus_type', $type);
    }

    /**
     * Scope to filter by amenities
     */
    public function scopeWithAmenity($query, $amenity)
    {
        return $query->where("has_{$amenity}", true);
    }

    /**
     * Scope to get available buses for a date
     */
    public function scopeAvailableOn($query, $date)
    {
        return $query->active()
            ->whereDoesntHave('schedules', function ($q) use ($date) {
                $q->where('departure_date', $date)
                    ->whereIn('status', ['scheduled', 'boarding', 'departed']);
            });
    }

    // ==================== ACCESSORS ====================

    /**
     * Get list of amenities
     */
    public function getAmenitiesAttribute(): array
    {
        $amenities = [];

        if ($this->has_ac) $amenities[] = ['key' => 'ac', 'name_en' => 'Air Conditioning', 'name_fr' => 'Climatisation'];
        if ($this->has_wifi) $amenities[] = ['key' => 'wifi', 'name_en' => 'WiFi', 'name_fr' => 'WiFi'];
        if ($this->has_tv) $amenities[] = ['key' => 'tv', 'name_en' => 'TV', 'name_fr' => 'Télévision'];
        if ($this->has_usb_charging) $amenities[] = ['key' => 'usb', 'name_en' => 'USB Charging', 'name_fr' => 'Chargeur USB'];
        if ($this->has_refreshments) $amenities[] = ['key' => 'refreshments', 'name_en' => 'Refreshments', 'name_fr' => 'Rafraîchissements'];
        if ($this->has_toilet) $amenities[] = ['key' => 'toilet', 'name_en' => 'Toilet', 'name_fr' => 'Toilettes'];
        if ($this->has_legroom) $amenities[] = ['key' => 'legroom', 'name_en' => 'Extra Legroom', 'name_fr' => 'Espace jambes'];

        return $amenities;
    }

    /**
     * Get image URLs
     */
    public function getImageUrlsAttribute(): array
    {
        if (!$this->images) {
            return [];
        }

        return array_map(function ($image) {
            return asset('storage/' . $image);
        }, $this->images);
    }

    /**
     * Get bus type label
     */
    public function getBusTypeLabelAttribute(): array
    {
        $types = [
            'Classic' => ['en' => 'Classic', 'fr' => 'Classique', 'color' => 'blue'],
            'VIP' => ['en' => 'VIP', 'fr' => 'VIP', 'color' => 'purple'],
        ];

        return $types[$this->bus_type] ?? $types['Classic'];
    }

    // ==================== HELPERS ====================

    /**
     * Check if bus is active
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Check if bus is available on a specific date
     */
    public function isAvailableOn(string $date): bool
    {
        return !$this->schedules()
            ->where('departure_date', $date)
            ->whereIn('status', ['scheduled', 'boarding', 'departed'])
            ->exists();
    }

    /**
     * Get default seat layout based on seats_per_row and total_seats
     */
    public function getDefaultSeatLayout(): array
    {
        $layout = [];
        $seatNumber = 1;
        $rows = ceil($this->total_seats / $this->seats_per_row);

        for ($row = 1; $row <= $rows; $row++) {
            $rowSeats = [];
            for ($seat = 1; $seat <= $this->seats_per_row; $seat++) {
                if ($seatNumber <= $this->total_seats) {
                    $rowSeats[] = [
                        'number' => $seatNumber,
                        'type' => 'regular', // regular, vip, disabled, aisle
                        'available' => true,
                    ];
                    $seatNumber++;
                }
            }
            $layout[] = $rowSeats;
        }

        return $layout;
    }

    /**
     * Get bus types
     */
    public static function getBusTypes(): array
    {
        return ['Classic', 'VIP'];
    }
}
