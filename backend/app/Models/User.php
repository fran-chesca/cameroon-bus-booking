<?php

namespace App\Models;

use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'phone',
        'role',
        'status',
        'preferred_language',
        'avatar',
        'city',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the agency associated with the user (if agency role)
     */
    public function agency()
    {
        return $this->hasOne(Agency::class);
    }

    /**
     * Get all bookings made by the user
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    /**
     * Get all payments made by the user
     */
    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    /**
     * Get agencies verified by this user (if admin)
     */
    public function verifiedAgencies()
    {
        return $this->hasMany(Agency::class, 'verified_by');
    }

    /**
     * Get SMS logs for this user
     */
    public function smsLogs()
    {
        return $this->hasMany(SmsLog::class);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get only passengers
     */
    public function scopePassengers($query)
    {
        return $query->where('role', 'passenger');
    }

    /**
     * Scope to get only agency users
     */
    public function scopeAgencyUsers($query)
    {
        return $query->where('role', 'agency');
    }

    /**
     * Scope to get only admins
     */
    public function scopeAdmins($query)
    {
        return $query->where('role', 'admin');
    }

    /**
     * Scope to get only active users
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    // ==================== HELPERS ====================

    /**
     * Check if user is admin
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Check if user is agency
     */
    public function isAgency(): bool
    {
        return $this->role === 'agency';
    }

    /**
     * Check if user is passenger
     */
    public function isPassenger(): bool
    {
        return $this->role === 'passenger';
    }

    /**
     * Check if user is active
     */
    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    /**
     * Get user's preferred language
     */
    public function getPreferredLocale(): string
    {
        return $this->preferred_language ?? 'en';
    }

    /**
     * Get avatar URL
     */
    public function getAvatarUrlAttribute(): string
    {
        if ($this->avatar) {
            return asset('storage/' . $this->avatar);
        }
        return 'https://ui-avatars.com/api/?name=' . urlencode($this->name) . '&color=7F9CF5&background=EBF4FF';
    }
}
