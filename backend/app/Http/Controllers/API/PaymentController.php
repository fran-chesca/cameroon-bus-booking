<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Ticket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    /**
     * Initiate payment
     */
    public function initiate(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'booking_id' => 'required|exists:bookings,id',
                'payment_method' => 'required|in:mtn_momo,orange_money,cash',
                'phone_number' => 'required_if:payment_method,mtn_momo,orange_money|string|max:20',
            ]);

            $booking = Booking::findOrFail($validated['booking_id']);

            // Create Pending Payment
            $payment = Payment::create([
                'booking_id' => $booking->id,
                'user_id' => $request->user()?->id,
                'payment_reference' => 'PAY-' . strtoupper(Str::random(10)),
                'amount' => (int) ceil($booking->total_amount),
                'currency' => 'XAF',
                'payment_method' => $validated['payment_method'],
                'phone_number' => $validated['phone_number'],
                'status' => 'pending',
            ]);

            // --- ACTUAL CAMPAY CALL ---
            $campay = new \App\Services\CampayService();

            // Format phone number to start with 237
            $phone = $validated['phone_number'];
            if (!str_starts_with($phone, '237')) {
                $phone = '237' . ltrim($phone, '+'); // Removes + if user typed +237
            }

            // This will throw an exception if it fails!
            $response = $campay->collect([
                'amount' => (int) ceil($booking->total_amount),
                'currency' => 'XAF',
                'from' => $phone,
                'description' => "Booking #{$booking->booking_reference}",
                'external_reference' => $payment->payment_reference
            ]);

            // If we reach here, Campay accepted the request!
            $payment->update(['transaction_id' => $response['reference']]);

            return response()->json([
                'success' => true,
                'message' => 'Payment initiated. Check your phone.',
                'data' => [
                    'payment' => $payment,
                    'booking' => $booking,
                ],
            ]);

        } catch (\Exception $e) {
            // If anything fails, delete the pending payment and throw the REAL error
            $payment->update([
                'status' => 'failed',
                'failure_reason' => $e->getMessage()
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Provider Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get payment status
     */
    public function status(string $paymentReference): JsonResponse
    {
        $payment = Payment::where('payment_reference', $paymentReference)->first();

        if (!$payment) {
            return response()->json(['message' => 'Not found'], 404);
        }

        // If still pending, check with Campay
        if ($payment->status === 'pending' && $payment->transaction_id) {
            try {
                $campay = new \App\Services\CampayService();
                $statusData = $campay->checkTransaction($payment->transaction_id);

                if ($statusData['status'] === 'SUCCESSFUL') {
                    // It succeeded! Verify it internally
                    $this->verify(request(), $paymentReference);
                    $payment->refresh(); // Reload status
                } else if ($statusData['status'] === 'FAILED') {
                    $payment->update(['status' => 'failed']);
                }
            } catch (\Exception $e) {
                // Ignore API errors, just return current status
            }
        }

        return response()->json([
            'success' => true,
            'data' => $payment,
        ]);
    }

    /**
     * Verify/Confirm payment (webhook or manual verification)
     */
    public function verify(Request $request, string $paymentReference): JsonResponse
    {
        try {
            $payment = Payment::where('payment_reference', $paymentReference)->firstOrFail();

            if ($payment->status === 'successful') {
                return response()->json([
                    'success' => true,
                    'message' => 'Payment already verified',
                    'data' => [
                        'payment' => $payment,
                        'booking' => $payment->booking,
                    ],
                ]);
            }

            return DB::transaction(function () use ($payment) {
                // Mark payment as successful
                $payment->update([
                    'status' => 'successful',
                    'transaction_id' => 'TXN-' . strtoupper(Str::random(10)),
                    'paid_at' => now(),
                ]);

                // Confirm booking
                $booking = $payment->booking;
                $booking->update([
                    'booking_status' => 'confirmed',
                    'payment_status' => 'paid',
                    'expires_at' => null,
                ]);

                // Generate tickets
                $this->generateTickets($booking);

                // Reload relationships
                $booking->load(['tickets.passenger', 'schedule.route']);

                return response()->json([
                    'success' => true,
                    'message' => 'Payment verified successfully',
                    'data' => [
                        'payment' => $payment,
                        'booking' => $booking,
                        'tickets_generated' => true,
                    ],
                ]);
            });

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Verification failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Simulate payment success (for demo/testing)
     */
    public function simulateSuccess(Request $request): JsonResponse
    {
        $request->validate([
            'payment_reference' => 'required|exists:payments,payment_reference',
        ]);

        return $this->verify($request, $request->payment_reference);
    }

    /**
     * Get user's payment history
     */
    public function history(Request $request): JsonResponse
    {
        try {
            $payments = Payment::with('booking.schedule.route')
                ->where('user_id', $request->user()->id)
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $payments,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error fetching history',
            ], 500);
        }
    }

    // ==================== HELPERS ====================

    /**
     * Generate tickets for a booking
     */
    private function generateTickets(Booking $booking): void
    {
        foreach ($booking->passengers as $passenger) {
            // Check if ticket already exists
            if ($passenger->ticket) {
                continue;
            }

            Ticket::create([
                'booking_id' => $booking->id,
                'passenger_id' => $passenger->id,
                'ticket_number' => 'TKT-' . date('Y') . '-' . strtoupper(Str::random(6)),
                'qr_code_data' => json_encode([
                    'ticket' => 'TKT-' . date('Y') . '-' . strtoupper(Str::random(6)),
                    'booking' => $booking->booking_reference,
                    'passenger' => $passenger->id,
                    'seat' => $passenger->seat_number,
                ]),
                'status' => 'active',
            ]);
        }
    }

    /**
     * Get payment instructions based on method
     */
    private function getPaymentInstructions(string $method, ?string $phone, float $amount): array
    {
        $formattedAmount = number_format($amount, 0, '.', ' ') . ' XAF';

        if ($method === 'mtn_momo') {
            return [
                'method' => 'MTN Mobile Money',
                'message' => "Dial *126# to confirm payment of {$formattedAmount}",
                'phone' => $phone,
            ];
        }

        if ($method === 'orange_money') {
            return [
                'method' => 'Orange Money',
                'message' => "Dial #150# to confirm payment of {$formattedAmount}",
                'phone' => $phone,
            ];
        }

        return [];
    }

    public function webhook(Request $request)
    {
        // Verify signature if possible
        $data = $request->all();

        if ($data['status'] === 'SUCCESSFUL') {
            $payment = Payment::where('transaction_id', $data['reference'])->first();
            if ($payment && $payment->status !== 'successful') {
                $this->verify($request, $payment->payment_reference); // Reuse verify logic
            }
        }

        return response()->json(['status' => 'ok']);
    }
}
