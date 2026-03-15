<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_id',
        'user_id',
        'payment_reference',
        'amount',
        'currency',
        'payment_method',
        'transaction_id',
        'external_reference',
        'phone_number',
        'status',
        'failure_reason',
        'refund_amount',
        'refunded_at',
        'refund_reference',
        'provider_response',
        'ip_address',
        'user_agent',
        'paid_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'refund_amount' => 'decimal:2',
        'refunded_at' => 'datetime',
        'paid_at' => 'datetime',
        'provider_response' => 'array',
    ];

    protected $appends = ['formatted_amount', 'payment_method_label'];

    // ==================== BOOT ====================

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($payment) {
            if (empty($payment->payment_reference)) {
                $payment->payment_reference = self::generatePaymentReference();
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
     * Get the user
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // ==================== SCOPES ====================

    /**
     * Scope to get successful payments
     */
    public function scopeSuccessful($query)
    {
        return $query->where('status', 'successful');
    }

    /**
     * Scope to get pending payments
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope to get failed payments
     */
    public function scopeFailed($query)
    {
        return $query->where('status', 'failed');
    }

    /**
     * Scope to filter by payment method
     */
    public function scopeByMethod($query, $method)
    {
        return $query->where('payment_method', $method);
    }

    /**
     * Scope for date range
     */
    public function scopeBetweenDates($query, $startDate, $endDate)
    {
        return $query->whereBetween('created_at', [$startDate, $endDate]);
    }

    // ==================== ACCESSORS ====================

    /**
     * Get formatted amount
     */
    public function getFormattedAmountAttribute(): string
    {
        return number_format($this->amount, 0, '.', ' ') . ' ' . $this->currency;
    }

    /**
     * Get payment method label
     */
    public function getPaymentMethodLabelAttribute(): array
    {
        $methods = [
            'mtn_momo' => ['en' => 'MTN Mobile Money', 'fr' => 'MTN Mobile Money', 'icon' => 'mtn'],
            'orange_money' => ['en' => 'Orange Money', 'fr' => 'Orange Money', 'icon' => 'orange'],
            'cash' => ['en' => 'Cash', 'fr' => 'Espèces', 'icon' => 'cash'],
            'bank_transfer' => ['en' => 'Bank Transfer', 'fr' => 'Virement Bancaire', 'icon' => 'bank'],
            'card' => ['en' => 'Card', 'fr' => 'Carte', 'icon' => 'card'],
        ];

        return $methods[$this->payment_method] ?? ['en' => $this->payment_method, 'fr' => $this->payment_method, 'icon' => 'default'];
    }

    // ==================== HELPERS ====================

    /**
     * Generate unique payment reference
     */
    public static function generatePaymentReference(): string
    {
        do {
            $reference = 'PAY-' . date('Ymd') . '-' . strtoupper(Str::random(6));
        } while (self::where('payment_reference', $reference)->exists());

        return $reference;
    }

    /**
     * Mark payment as successful
     */
    public function markAsSuccessful(string $transactionId = null, array $providerResponse = null): void
    {
        $this->update([
            'status' => 'successful',
            'transaction_id' => $transactionId,
            'provider_response' => $providerResponse,
            'paid_at' => now(),
        ]);

        // Confirm the booking
        $this->booking->confirm();
    }

    /**
     * Mark payment as failed
     */
    public function markAsFailed(string $reason = null, array $providerResponse = null): void
    {
        $this->update([
            'status' => 'failed',
            'failure_reason' => $reason,
            'provider_response' => $providerResponse,
        ]);
    }

    /**
     * Process refund
     */
    public function processRefund(float $amount = null): bool
    {
        if ($this->status !== 'successful') {
            return false;
        }

        $refundAmount = $amount ?? $this->amount;

        $this->update([
            'status' => 'refunded',
            'refund_amount' => $refundAmount,
            'refunded_at' => now(),
            'refund_reference' => 'REF-' . strtoupper(Str::random(8)),
        ]);

        return true;
    }

    /**
     * Get status color
     */
    public function getStatusColor(): string
    {
        return match($this->status) {
            'pending' => 'yellow',
            'processing' => 'blue',
            'successful' => 'green',
            'failed' => 'red',
            'cancelled' => 'gray',
            'refunded' => 'purple',
            default => 'gray',
        };
    }

    /**
     * Check if payment is for mobile money
     */
    public function isMobileMoney(): bool
    {
        return in_array($this->payment_method, ['mtn_momo', 'orange_money']);
    }

    /**
     * Get available payment methods
     */
    public static function getPaymentMethods(): array
    {
        return [
            'mtn_momo',
            'orange_money',
            'cash',
            'bank_transfer',
            'card',
        ];
    }
}
