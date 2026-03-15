<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Booking extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'booking_reference',
        'user_id',
        'schedule_id',
        'agency_id',
        'guest_name',
        'guest_email',
        'guest_phone',
        'seat_numbers',
        'number_of_seats',
        'subtotal',
        'service_fee',
        'discount',
        'total_amount',
        'booking_status',
        'payment_status',
        'cancelled_at',
        'cancellation_reason',
        'cancelled_by',
        'special_requests',
        'boarding_point',
        'dropping_point',
        'expires_at',
    ];

    protected $casts = [
        'seat_numbers' => 'array',
        'subtotal' => 'decimal:2',
        'service_fee' => 'decimal:2',
        'discount' => 'decimal:2',
        'total_amount' => 'decimal:2',
        'cancelled_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    protected $appends = ['customer_name', 'customer_email', 'customer_phone', 'is_expired'];

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($booking) {
            if (empty($booking->booking_reference)) {
                $booking->booking_reference = self::generateBookingReference();
            }

            // Set expiry time (15 minutes from now) if pending
            if ($booking->booking_status === 'pending' && empty($booking->expires_at)) {
                $booking->expires_at = now()->addMinutes(15);
            }
        });
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the user who made the booking
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the schedule
     */
    public function schedule()
    {
        return $this->belongsTo(Schedule::class);
    }

    /**
     * Get the agency
     */
    public function agency()
    {
        return $this->belongsTo(Agency::class);
    }

    /**
     * Get the user who cancelled the booking
     */
    public function cancelledByUser()
    {
        return $this->belongsTo(User::class, 'cancelled_by');
    }

    /**
     * Get all passengers for this booking
     */
    public function passengers()
    {
        return $this->hasMany(Passenger::class);
    }

    /**
     * Get the primary passenger
     */
    public function primaryPassenger()
    {
        return $this->hasOne(Passenger::class)->where('is_primary', true);
    }

    /**
     * Get all payments for this booking
     */
    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Get successful payment
     */
    public function successfulPayment()
    {
        return $this->hasOne(Payment::class)->where('status', 'successful');
    }

    /**
     * Get all tickets for this booking
     */
    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    /**
     * Get SMS logs
     */
    public function smsLogs()
    {
        return $this->hasMany(SmsLog::class);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get pending bookings
     */
    public function scopePending($query)
    {
        return $query->where('booking_status', 'pending');
    }

    /**
     * Scope to get confirmed bookings
     */
    public function scopeConfirmed($query)
    {
        return $query->where('booking_status', 'confirmed');
    }

    /**
     * Scope to get paid bookings
     */
    public function scopePaid($query)
    {
        return $query->where('payment_status', 'paid');
    }

    /**
     * Scope to get expired pending bookings
     */
    public function scopeExpired($query)
    {
        return $query->where('booking_status', 'pending')
            ->where('expires_at', '<', now());
    }

    /**
     * Scope to search bookings
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('booking_reference', 'like', "%{$search}%")
                ->orWhere('guest_name', 'like', "%{$search}%")
                ->orWhere('guest_email', 'like', "%{$search}%")
                ->orWhere('guest_phone', 'like', "%{$search}%")
                ->orWhereHas('user', function ($q2) use ($search) {
                    $q2->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
        });
    }

    // ==================== ACCESSORS ====================

    /**
     * Get customer name (user or guest)
     */
    public function getCustomerNameAttribute(): string
    {
        return $this->user ? $this->user->name : ($this->guest_name ?? 'Guest');
    }

    /**
     * Get customer email
     */
    public function getCustomerEmailAttribute(): ?string
    {
        return $this->user ? $this->user->email : $this->guest_email;
    }

    /**
     * Get customer phone
     */
    public function getCustomerPhoneAttribute(): ?string
    {
        return $this->user ? $this->user->phone : $this->guest_phone;
    }

    /**
     * Check if booking is expired
     */
    public function getIsExpiredAttribute(): bool
    {
        if ($this->booking_status !== 'pending') {
            return false;
        }

        if (is_null($this->expires_at)) {
            return false;
        }

        // Ensure it's a Carbon instance
        $expiry = $this->expires_at instanceof \Carbon\Carbon
            ? $this->expires_at
            : \Carbon\Carbon::parse($this->expires_at);

        return $expiry->isPast();
    }

    /**
     * Get formatted seat numbers
     */
    public function getFormattedSeatsAttribute(): string
    {
        $seats = $this->seat_numbers ?? [];
        return implode(', ', $seats);
    }

    // ==================== HELPERS ====================

    /**
     * Generate unique booking reference
     */
    public static function generateBookingReference(): string
    {
        do {
            $reference = 'CMB-' . strtoupper(Str::random(6));
        } while (self::where('booking_reference', $reference)->exists());

        return $reference;
    }

    /**
     * Check if booking can be cancelled
     */
    public function canBeCancelled(): bool
    {
        // Can't cancel if already cancelled, completed, or refunded
        if (in_array($this->booking_status, ['cancelled', 'completed', 'refunded'])) {
            return false;
        }

        // Check if departure is at least 2 hours away
        $departureDateTime = $this->schedule->departure_datetime;
        return $departureDateTime->diffInHours(now()) >= 2;
    }

    /**
     * Cancel booking
     */
    public function cancel(User $user = null, string $reason = null): bool
    {
        if (!$this->canBeCancelled()) {
            return false;
        }

        // Release seats
        $this->schedule->releaseSeats($this->seat_numbers);

        // Update booking
        $this->update([
            'booking_status' => 'cancelled',
            'cancelled_at' => now(),
            'cancelled_by' => $user?->id,
            'cancellation_reason' => $reason,
        ]);

        // Update tickets
        $this->tickets()->update(['status' => 'cancelled']);

        return true;
    }

    /**
     * Confirm booking (after payment)
     */
    public function confirm(): void
    {
        $this->update([
            'booking_status' => 'confirmed',
            'payment_status' => 'paid',
            'expires_at' => null,
        ]);
    }

    /**
     * Calculate refund amount based on cancellation policy
     */
    public function calculateRefundAmount(): float
    {
        $departureDateTime = $this->schedule->departure_datetime;
        $hoursUntilDeparture = now()->diffInHours($departureDateTime, false);

        // Refund policy:
        // - More than 24 hours: 100% refund
        // - 12-24 hours: 75% refund
        // - 6-12 hours: 50% refund
        // - 2-6 hours: 25% refund
        // - Less than 2 hours: No refund

        if ($hoursUntilDeparture >= 24) {
            return $this->total_amount;
        } elseif ($hoursUntilDeparture >= 12) {
            return $this->total_amount * 0.75;
        } elseif ($hoursUntilDeparture >= 6) {
            return $this->total_amount * 0.50;
        } elseif ($hoursUntilDeparture >= 2) {
            return $this->total_amount * 0.25;
        }

        return 0;
    }

    /**
     * Get booking status color
     */
    public function getStatusColor(): string
    {
        return match($this->booking_status) {
            'pending' => 'yellow',
            'confirmed' => 'green',
            'cancelled' => 'red',
            'completed' => 'blue',
            'no_show' => 'gray',
            'refunded' => 'purple',
            default => 'gray',
        };
    }

    /**
     * Get payment status color
     */
    public function getPaymentStatusColor(): string
    {
        return match($this->payment_status) {
            'pending' => 'yellow',
            'paid' => 'green',
            'failed' => 'red',
            'refunded' => 'purple',
            'partial' => 'orange',
            default => 'gray',
        };
    }
}
