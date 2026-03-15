<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Passenger extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'seat_number',
        'first_name',
        'last_name',
        'phone',
        'email',
        'id_type',
        'id_number',
        'gender',
        'date_of_birth',
        'is_primary',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'is_primary' => 'boolean',
    ];

    protected $appends = ['full_name'];

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the booking
     */
    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * Get the ticket for this passenger
     */
    public function ticket()
    {
        return $this->hasOne(Ticket::class);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get primary passengers
     */
    public function scopePrimary($query)
    {
        return $query->where('is_primary', true);
    }

    // ==================== ACCESSORS ====================

    /**
     * Get full name
     */
    public function getFullNameAttribute(): string
    {
        return $this->first_name . ' ' . $this->last_name;
    }

    /**
     * Get age
     */
    public function getAgeAttribute(): ?int
    {
        if (!$this->date_of_birth) {
            return null;
        }

        return $this->date_of_birth->age;
    }

    /**
     * Get ID type label
     */
    public function getIdTypeLabelAttribute(): string
    {
        return match($this->id_type) {
            'cni' => 'National ID Card',
            'passport' => 'Passport',
            'other' => 'Other',
            default => 'Not provided',
        };
    }

    // ==================== HELPERS ====================

    /**
     * Get ID types
     */
    public static function getIdTypes(): array
    {
        return [
            'cni' => ['en' => 'National ID Card', 'fr' => 'Carte Nationale d\'Identité'],
            'passport' => ['en' => 'Passport', 'fr' => 'Passeport'],
            'other' => ['en' => 'Other', 'fr' => 'Autre'],
        ];
    }
}
