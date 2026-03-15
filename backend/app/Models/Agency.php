<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Agency extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'company_name',
        'slug',
        'logo',
        'banner_image',
        'license_number',
        'description_en',
        'description_fr',
        'address',
        'city',
        'phone',
        'whatsapp',
        'email',
        'website',
        'seat_selection_type',
        'verification_status',
        'rejection_reason',
        'verified_at',
        'verified_by',
        'status',
        'commission_rate',
    ];

    protected $casts = [
        'verified_at' => 'datetime',
        'commission_rate' => 'decimal:2',
    ];

    protected $appends = ['description', 'logo_url', 'banner_url'];

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($agency) {
            if (empty($agency->slug)) {
                $agency->slug = Str::slug($agency->company_name);
            }
        });
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the user that owns the agency
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the admin who verified the agency
     */
    public function verifier()
    {
        return $this->belongsTo(User::class, 'verified_by');
    }

    /**
     * Get all buses owned by the agency
     */
    public function buses()
    {
        return $this->hasMany(Bus::class);
    }

    /**
     * Get all schedules for the agency
     */
    public function schedules()
    {
        return $this->hasMany(Schedule::class);
    }

    /**
     * Get all bookings for the agency
     */
    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get only verified agencies
     */
    public function scopeVerified($query)
    {
        return $query->where('verification_status', 'approved');
    }

    /**
     * Scope to get pending verification
     */
    public function scopePendingVerification($query)
    {
        return $query->where('verification_status', 'pending');
    }

    /**
     * Scope to get only active agencies
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active')
            ->where('verification_status', 'approved');
    }

    /**
     * Scope to search agencies
     */
    public function scopeSearch($query, $search)
    {
        return $query->where(function ($q) use ($search) {
            $q->where('company_name', 'like', "%{$search}%")
                ->orWhere('city', 'like', "%{$search}%");
        });
    }

    // ==================== ACCESSORS ====================

    /**
     * Get localized description
     */
    public function getDescriptionAttribute(): ?string
    {
        $locale = app()->getLocale();
        return $locale === 'fr' ? $this->description_fr : $this->description_en;
    }

    /**
     * Get logo URL
     */
    public function getLogoUrlAttribute(): ?string
    {
        if ($this->logo) {
            return asset('storage/' . $this->logo);
        }
        return null;
    }

    /**
     * Get banner URL
     */
    public function getBannerUrlAttribute(): ?string
    {
        if ($this->banner_image) {
            return asset('storage/' . $this->banner_image);
        }
        return null;
    }

    /**
     * Get formatted phone
     */
    public function getFormattedPhoneAttribute(): string
    {
        return '+237 ' . $this->phone;
    }

    // ==================== HELPERS ====================

    /**
     * Check if agency is verified
     */
    public function isVerified(): bool
    {
        return $this->verification_status === 'approved';
    }

    /**
     * Check if agency is active
     */
    public function isActive(): bool
    {
        return $this->status === 'active' && $this->isVerified();
    }

    /**
     * Check if agency uses visual seat selection
     */
    public function usesVisualSeatSelection(): bool
    {
        return $this->seat_selection_type === 'visual';
    }

    /**
     * Approve agency
     */
    public function approve(User $admin): void
    {
        $this->update([
            'verification_status' => 'approved',
            'verified_at' => now(),
            'verified_by' => $admin->id,
            'status' => 'active',
            'rejection_reason' => null,
        ]);
    }

    /**
     * Reject agency
     */
    public function reject(User $admin, string $reason): void
    {
        $this->update([
            'verification_status' => 'rejected',
            'verified_at' => now(),
            'verified_by' => $admin->id,
            'rejection_reason' => $reason,
        ]);
    }

    /**
     * Get statistics for the agency
     */
    public function getStatistics(): array
    {
        return [
            'total_buses' => $this->buses()->count(),
            'active_buses' => $this->buses()->where('status', 'active')->count(),
            'total_schedules' => $this->schedules()->count(),
            'upcoming_schedules' => $this->schedules()
                ->where('departure_date', '>=', now()->toDateString())
                ->where('status', 'scheduled')
                ->count(),
            'total_bookings' => $this->bookings()->count(),
            'confirmed_bookings' => $this->bookings()->where('booking_status', 'confirmed')->count(),
            'total_revenue' => $this->bookings()
                ->where('payment_status', 'paid')
                ->sum('total_amount'),
        ];
    }

    // Add this inside the Agency class, near your other relationships:
    public function terminals()
    {
        return $this->hasMany(Terminal::class);
    }
}
