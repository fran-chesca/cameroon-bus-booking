<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Passenger;
use App\Models\Schedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            $bookings = Booking::with([
                'schedule.route.originCity',
                'schedule.route.destinationCity',
                'schedule.bus',
                'agency',
                'passengers',
            ])
                ->where('user_id', $user->id)
                ->orderBy('created_at', 'desc')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $bookings,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'schedule_id' => 'required|exists:schedules,id',
                'seat_numbers' => 'required|array|min:1',
                'seat_numbers.*' => 'required|string',
                'passengers' => 'required|array|min:1',
                'passengers.*.first_name' => 'required|string|max:100',
                'passengers.*.last_name' => 'required|string|max:100',
                'passengers.*.seat_number' => 'required|string',
                'passengers.*.phone' => ['nullable', 'string', 'regex:/^6[0-9]{8}$/'],
                'passengers.*.email' => 'nullable|email|max:255',
                'guest_name' => 'nullable|string|max:255',
                'guest_email' => 'nullable|email|max:255',
                'guest_phone' => ['nullable', 'string', 'regex:/^6[0-9]{8}$/'],
            ]);

            return DB::transaction(function () use ($request, $validated) {
                // Lock the schedule row to prevent race conditions
                $schedule = Schedule::where('id', $validated['schedule_id'])->lockForUpdate()->firstOrFail();

                $requestedSeatsCount = count($validated['seat_numbers']);

                // Check availability
                if ($schedule->available_seats < $requestedSeatsCount) {
                    throw new \Exception('Not enough seats available');
                }

                // Check if specific seats are already booked
                $alreadyBooked = array_intersect($schedule->booked_seats ?? [], $validated['seat_numbers']);
                if (!empty($alreadyBooked)) {
                    throw new \Exception('One or more selected seats are already booked');
                }

                // Calculate pricing
                $subtotal = $schedule->base_price * $requestedSeatsCount;
                $serviceFee = ceil($subtotal * 0.02); // 15 * 0.02 = 0.3 -> ceil(0.3) = 1
                $totalAmount = $subtotal + $serviceFee; // 15 + 1 = 16
                // Create booking
                $booking = Booking::create([
                    'booking_reference' => 'CMB-' . strtoupper(Str::random(6)),
                    'user_id' => $request->user()?->id,
                    'schedule_id' => $schedule->id,
                    'agency_id' => $schedule->agency_id,
                    'guest_name' => $validated['guest_name'] ?? null,
                    'guest_email' => $validated['guest_email'] ?? null,
                    'guest_phone' => $validated['guest_phone'] ?? null,
                    'seat_numbers' => $validated['seat_numbers'], // Cast handles array->json
                    'number_of_seats' => $requestedSeatsCount,
                    'subtotal' => $subtotal,
                    'service_fee' => $serviceFee,
                    'discount' => 0,
                    'total_amount' => $totalAmount,
                    'booking_status' => 'pending',
                    'payment_status' => 'pending',
                    'expires_at' => now()->addMinutes(15),
                ]);

                // Create passengers
                foreach ($validated['passengers'] as $passengerData) {
                    $booking->passengers()->create([
                        'seat_number' => $passengerData['seat_number'],
                        'first_name' => $passengerData['first_name'],
                        'last_name' => $passengerData['last_name'],
                        'phone' => $passengerData['phone'] ?? null,
                        'email' => $passengerData['email'] ?? null,
                        'is_primary' => $passengerData['is_primary'] ?? false,
                    ]);
                }

                // Update schedule booked seats
                $currentBookedSeats = $schedule->booked_seats ?? [];
                $updatedBookedSeats = array_merge($currentBookedSeats, $validated['seat_numbers']);

                $schedule->update([
                    'booked_seats' => $updatedBookedSeats,
                    'available_seats' => $schedule->available_seats - $requestedSeatsCount,
                ]);

                // Reload relationships for response
                $booking->load(['schedule.route.originCity', 'schedule.route.destinationCity', 'passengers', 'agency']);

                return response()->json([
                    'success' => true,
                    'message' => 'Booking created successfully',
                    'data' => [
                        'booking' => $booking,
                        'payment_required' => true,
                        'expires_at' => $booking->expires_at,
                    ],
                ], 201);
            });

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors(),
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Booking failed: ' . $e->getMessage(),
                'trace' => $e->getTraceAsString() // Helpful for debugging, remove in production
            ], 500);
        }
    }

    public function show(Request $request, string $reference): JsonResponse
    {
        try {
            $booking = Booking::with([
                'schedule.route.originCity',
                'schedule.route.destinationCity',
                'schedule.bus',
                'agency',
                'passengers',
                'payments',
                'tickets', // <--- ADD THIS LINE
            ])
                ->where('booking_reference', $reference)
                ->firstOrFail();

            return response()->json([
                'success' => true,
                'data' => $booking,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found',
            ], 404);
        }
    }

    public function cancel(Request $request, string $reference): JsonResponse
    {
        try {
            $booking = Booking::where('booking_reference', $reference)->firstOrFail();

            if ($booking->booking_status === 'cancelled') {
                return response()->json([
                    'success' => false,
                    'message' => 'Booking already cancelled',
                ], 400);
            }

            // Release seats
            $schedule = $booking->schedule;
            $bookedSeats = $schedule->booked_seats ?? [];
            $bookedSeats = array_diff($bookedSeats, $booking->seat_numbers);
            $schedule->update([
                'booked_seats' => array_values($bookedSeats),
                'available_seats' => $schedule->available_seats + $booking->number_of_seats,
            ]);

            $booking->update([
                'booking_status' => 'cancelled',
                'cancelled_at' => now(),
                'cancellation_reason' => $request->reason,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Booking cancelled',
                'data' => $booking,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Cancellation failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function lookup(Request $request): JsonResponse
    {
        $request->validate([
            'booking_reference' => 'required|string',
            'email' => 'required|email',
        ]);

        $booking = Booking::with([
            'schedule.route.originCity',
            'schedule.route.destinationCity',
            'agency',
            'passengers',
        ])
            ->where('booking_reference', $request->booking_reference)
            ->where(function ($q) use ($request) {
                $q->where('guest_email', $request->email)
                    ->orWhereHas('user', fn($q2) => $q2->where('email', $request->email));
            })
            ->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $booking,
        ]);
    }
}
