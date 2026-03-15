<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'passenger_id',
        'ticket_number',
        'qr_code',
        'qr_code_data',
        'pdf_path',
        'status',
        'is_validated',
        'validated_at',
        'validated_by',
        'download_count',
        'last_downloaded_at',
    ];

    protected $casts = [
        'is_validated' => 'boolean',
        'validated_at' => 'datetime',
        'last_downloaded_at' => 'datetime',
    ];

    protected $appends = ['qr_code_url', 'pdf_url'];

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($ticket) {
            if (empty($ticket->ticket_number)) {
                $ticket->ticket_number = self::generateTicketNumber();
            }

            if (empty($ticket->qr_code_data)) {
                $ticket->qr_code_data = self::generateQrCodeData($ticket);
            }
        });
    }

    // ==================== RELATIONSHIPS ====================

    /**
     * Get the booking
     */
    public function booking()
    {
        return $this->belongsTo(Booking::class);
    }

    /**
     * Get the passenger
     */
    public function passenger()
    {
        return $this->belongsTo(Passenger::class);
    }

    /**
     * Get the user who validated the ticket
     */
    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get active tickets
     */
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    /**
     * Scope to get used tickets
     */
    public function scopeUsed($query)
    {
        return $query->where('status', 'used');
    }

    /**
     * Scope to get validated tickets
     */
    public function scopeValidated($query)
    {
        return $query->where('is_validated', true);
    }

    // ==================== ACCESSORS ====================

    /**
     * Get QR code URL
     */
    public function getQrCodeUrlAttribute(): ?string
    {
        if ($this->qr_code) {
            return asset('storage/' . $this->qr_code);
        }
        return null;
    }

    /**
     * Get PDF URL
     */
    public function getPdfUrlAttribute(): ?string
    {
        if ($this->pdf_path) {
            return asset('storage/' . $this->pdf_path);
        }
        return null;
    }

    // ==================== HELPERS ====================

    /**
     * Generate unique ticket number
     */
    public static function generateTicketNumber(): string
    {
        do {
            $number = 'TKT-' . date('Y') . '-' . strtoupper(Str::random(6));
        } while (self::where('ticket_number', $number)->exists());

        return $number;
    }

    /**
     * Generate QR code data
     */
    public static function generateQrCodeData($ticket): string
    {
        return json_encode([
            'ticket' => $ticket->ticket_number ?? 'PENDING',
            'booking' => $ticket->booking->booking_reference ?? 'PENDING',
            'passenger' => $ticket->passenger_id,
            'timestamp' => now()->timestamp,
            'hash' => Str::random(16),
        ]);
    }

    /**
     * Validate ticket
     */
    public function validate(User $validator): bool
    {
        if ($this->status !== 'active') {
            return false;
        }

        if ($this->is_validated) {
            return false;
        }

        $this->update([
            'is_validated' => true,
            'validated_at' => now(),
            'validated_by' => $validator->id,
            'status' => 'used',
        ]);

        return true;
    }

    /**
     * Record download
     */
    public function recordDownload(): void
    {
        $this->increment('download_count');
        $this->update(['last_downloaded_at' => now()]);
    }

    /**
     * Get status color
     */
    public function getStatusColor(): string
    {
        return match($this->status) {
            'active' => 'green',
            'used' => 'blue',
            'cancelled' => 'red',
            'expired' => 'gray',
            default => 'gray',
        };
    }
}
