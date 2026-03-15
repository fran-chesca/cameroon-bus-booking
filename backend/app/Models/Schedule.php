<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class Schedule extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'agency_id',
        'bus_id',
        'route_id',
        'departure_date',
        'departure_time',
        'arrival_time',
        'base_price',
        'vip_price',
        'total_seats',
        'available_seats',
        'booked_seats',
        'status',
        'status_reason',
        'delayed_departure_time',
        'is_recurring',
        'recurring_days',
    ];

    protected $casts = [
        'departure_date' => 'date',
        'base_price' => 'decimal:2',
        'vip_price' => 'decimal:2',
        'booked_seats' => 'array',
        'recurring_days' => 'array',
        'is_recurring' => 'boolean',
    ];

    protected $appends = [
        'formatted_departure_time',
        'formatted_arrival_time',
        'is_bookable',
        'departure_datetime',
    ];

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the agency
     */
    public function agency()
    {
        return $this->belongsTo(Agency::class);
    }

    /**
     * Get the bus
     */
    public function bus()
    {
        return $this->belongsTo(Bus::class);
    }

    /**
     * Get the route
     */
    public function route()
    {
        return $this->belongsTo(Route::class);
    }

    /**
     * Get all bookings for this schedule
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Get confirmed bookings
     */
    public function confirmedBookings()
    {
        return $this->bookings()->where('booking_status', 'confirmed');
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get only scheduled trips
     */
    public function scopeScheduled($query)
    {
        return $query->where('status', 'scheduled');
    }

    /**
     * Scope to get upcoming schedules
     */
    public function scopeUpcoming($query)
    {
        return $query->where('departure_date', '>=', now()->toDateString())
            ->where('status', 'scheduled');
    }

    /**
     * Scope to get schedules for a specific date
     */
    public function scopeOnDate($query, $date)
    {
        return $query->where('departure_date', $date);
    }

    /**
     * Scope to get schedules for a date range
     */
    public function scopeBetweenDates($query, $startDate, $endDate)
    {
        return $query->whereBetween('departure_date', [$startDate, $endDate]);
    }

    /**
     * Scope to get schedules with available seats
     */
    public function scopeWithAvailableSeats($query, $minSeats = 1)
    {
        return $query->where('available_seats', '>=', $minSeats);
    }

    /**
     * Scope to get schedules for a specific route
     */
    public function scopeForRoute($query, $routeId)
    {
        return $query->where('route_id', $routeId);
    }

    /**
     * Scope to search schedules
     */
    public function scopeSearch($query, $originId, $destinationId, $date, $passengers = 1)
    {
        return $query->whereHas('route', function ($q) use ($originId, $destinationId) {
            $q->where('origin_city_id', $originId)
                ->where('destination_city_id', $destinationId);
        })
            ->where('departure_date', $date)
            ->where('available_seats', '>=', $passengers)
            ->where('status', 'scheduled')
            ->whereHas('agency', function ($q) {
                $q->where('status', 'active')
                    ->where('verification_status', 'approved');
            });
    }

    // ==================== ACCESSORS ====================

    /**
     * Get formatted departure time
     */
    public function getFormattedDepartureTimeAttribute(): string
    {
        return \Carbon\Carbon::parse($this->attributes['departure_time'])->format('h:i A');
    }

    public function getFormattedArrivalTimeAttribute(): string
    {
        return \Carbon\Carbon::parse($this->attributes['arrival_time'])->format('h:i A');
    }

    /**
     * Get departure datetime
     */
    // ... inside Schedule class

    /**
     * Get formatted departure time (AM/PM)
     */
    public function getDepartureTimeAttribute($value)
    {
        return \Carbon\Carbon::parse($value)->format('h:i A');
    }

    /**
     * Get formatted arrival time (AM/PM)
     */
    public function getArrivalTimeAttribute($value)
    {
        return \Carbon\Carbon::parse($value)->format('h:i A');
    }


    /**
     * Check if schedule is bookable
     */
    /**
     * Check if schedule is bookable
     */
    public function getIsBookableAttribute(): bool
    {
        // Check if status is scheduled
        if ($this->status !== 'scheduled') {
            return false;
        }

        // Check if there are available seats
        if ($this->available_seats <= 0) {
            return false;
        }

        try {
            // Safe access to departure datetime
            $departureDateTime = $this->departure_datetime;

            // Check if it's a valid Carbon object
            if (!$departureDateTime instanceof \Carbon\Carbon) {
                return false;
            }

            // Check if departure is in the future (at least 30 minutes before)
            if ($departureDateTime->isPast() || $departureDateTime->diffInMinutes(now()) < 30) {
                return false;
            }
        } catch (\Exception $e) {
            // If date parsing fails, assume not bookable
            return false;
        }

        return true;
    }

    /**
     * Get departure datetime (Computed Attribute)
     */
    public function getDepartureDatetimeAttribute()
    {
        // Get raw values directly from DB attributes array to avoid Accessor formatting
        $date = $this->attributes['departure_date'] ?? null;
        $time = $this->attributes['departure_time'] ?? null;

        if (empty($date) || empty($time)) {
            return null;
        }

        try {
            // Combine raw date and time (e.g. "2026-02-10" and "06:00:00")
            return \Carbon\Carbon::parse($date . ' ' . $time);
        } catch (\Exception $e) {
            return null;
        }
    }

    /**
     * Get booking percentage
     */
    public function getBookingPercentageAttribute(): float
    {
        if ($this->total_seats <= 0) {
            return 0;
        }

        return round((($this->total_seats - $this->available_seats) / $this->total_seats) * 100, 1);
    }

    // ==================== HELPERS ====================

    /**
     * Check if a seat is available
     */
    public function isSeatAvailable(string $seatNumber): bool
    {
        $bookedSeats = $this->booked_seats ?? [];
        return !in_array($seatNumber, $bookedSeats);
    }

    /**
     * Check if seats are available
     */
    public function areSeatsAvailable(array $seatNumbers): bool
    {
        foreach ($seatNumbers as $seat) {
            if (!$this->isSeatAvailable($seat)) {
                return false;
            }
        }
        return true;
    }

    /**
     * Book seats
     */
    public function bookSeats(array $seatNumbers): bool
    {
        if (!$this->areSeatsAvailable($seatNumbers)) {
            return false;
        }

        $bookedSeats = $this->booked_seats ?? [];
        $bookedSeats = array_merge($bookedSeats, $seatNumbers);

        $this->update([
            'booked_seats' => $bookedSeats,
            'available_seats' => $this->available_seats - count($seatNumbers),
        ]);

        return true;
    }

    /**
     * Release seats
     */
    public function releaseSeats(array $seatNumbers): void
    {
        $bookedSeats = $this->booked_seats ?? [];
        $bookedSeats = array_diff($bookedSeats, $seatNumbers);

        $this->update([
            'booked_seats' => array_values($bookedSeats),
            'available_seats' => $this->available_seats + count($seatNumbers),
        ]);
    }

    /**
     * Get available seat numbers
     */
    public function getAvailableSeatNumbers(): array
    {
        $allSeats = range(1, $this->total_seats);
        $bookedSeats = $this->booked_seats ?? [];

        return array_values(array_diff($allSeats, $bookedSeats));
    }

    /**
     * Auto-assign seats
     */
    public function autoAssignSeats(int $count): array
    {
        $availableSeats = $this->getAvailableSeatNumbers();

        if (count($availableSeats) < $count) {
            return [];
        }

        return array_slice($availableSeats, 0, $count);
    }

    /**
     * Cancel schedule
     */
    public function cancel(string $reason = null): void
    {
        $this->update([
            'status' => 'cancelled',
            'status_reason' => $reason,
        ]);
    }

    /**
     * Mark as delayed
     */
    public function markAsDelayed(string $newTime, string $reason = null): void
    {
        $this->update([
            'status' => 'delayed',
            'delayed_departure_time' => $newTime,
            'status_reason' => $reason,
        ]);
    }

    /**
     * Get status color for UI
     */
    public function getStatusColor(): string
    {
        return match($this->status) {
            'scheduled' => 'green',
            'boarding' => 'blue',
            'departed' => 'gray',
            'arrived' => 'gray',
            'cancelled' => 'red',
            'delayed' => 'yellow',
            default => 'gray',
        };
    }
}
