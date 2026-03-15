<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Schedule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScheduleController extends Controller
{
    /**
     * Get all schedules (Agency Only)
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            // If user is an agency, return their schedules
            if ($user && $user->role === 'agency' && $user->agency) {
                $query = $user->agency->schedules()
                    ->with(['bus', 'route.originCity', 'route.destinationCity']);

                if ($request->boolean('upcoming')) {
                    $query->where('departure_date', '>=', now()->toDateString());
                }

                $schedules = $query->orderBy('departure_date')->get();

                return response()->json([
                    'success' => true,
                    'data' => $schedules
                ]);
            }

            return response()->json([
                'success' => false,
                'message' => 'Unauthorized or invalid context'
            ], 403);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Create a new schedule (Agency Only)
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $user = $request->user();

            if (!$user || $user->role !== 'agency' || !$user->agency) {
                return response()->json(['message' => 'Unauthorized'], 403);
            }

            $validated = $request->validate([
                'bus_id' => 'required|exists:buses,id',
                'route_id' => 'required|exists:routes,id',
                'departure_date' => 'required|date|after_or_equal:today',
                'departure_time' => 'required', // Format handled by frontend input usually
                'arrival_time' => 'required',
                'base_price' => 'required|numeric|min:10',
                'vip_price' => 'nullable|numeric|min:10',
            ]);

            $bus = \App\Models\Bus::findOrFail($validated['bus_id']);
            if ($bus->agency_id !== $user->agency->id) {
                return response()->json(['message' => 'Bus not found or unauthorized'], 404);
            }

            $schedule = \App\Models\Schedule::create([
                'agency_id' => $user->agency->id,
                'bus_id' => $validated['bus_id'],
                'route_id' => $validated['route_id'],
                'departure_date' => $validated['departure_date'],
                'departure_time' => $validated['departure_time'],
                'arrival_time' => $validated['arrival_time'],
                'base_price' => $validated['base_price'],
                'vip_price' => $validated['vip_price'],
                'total_seats' => $bus->total_seats,
                'available_seats' => $bus->total_seats,
                'status' => 'scheduled',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Schedule created successfully',
                'data' => $schedule
            ], 201);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'message' => 'Validation failed', 'errors' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Search Schedules (Public)
     */
    /**
     * Search Schedules (Public)
     */
    public function search(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'origin_city_id' => 'nullable|exists:cities,id',
                'destination_city_id' => 'nullable|exists:cities,id',
                'departure_date' => 'nullable|date',
                'passengers' => 'nullable|integer|min:1|max:10',
                'bus_type' => 'nullable|string|in:Classic,VIP,all',
                'agency_id' => 'nullable|exists:agencies,id',
            ]);

            $passengers = $validated['passengers'] ?? 1;

            $query = Schedule::with([
                'agency',
                'bus',
                'route.originCity',
                'route.destinationCity',
            ])
                ->where('available_seats', '>=', $passengers)
                ->where('status', 'scheduled')
                ->whereHas('agency', function ($q) {
                    $q->where('status', 'active')
                        ->where('verification_status', 'approved');
                });

            // 1. Filter by Route (Only if BOTH origin and destination are provided)
            if ($request->filled('origin_city_id') && $request->filled('destination_city_id')) {
                $query->whereHas('route', function ($q) use ($validated) {
                    $q->where('origin_city_id', $validated['origin_city_id'])
                        ->where('destination_city_id', $validated['destination_city_id']);
                });
            }

            // 2. Filter by Date (Only future dates)
            if ($request->filled('departure_date')) {
                $query->where('departure_date', $validated['departure_date']);
            } else {
                // If no date is provided (e.g. clicking from agency profile),
                // just show all upcoming trips.
                $query->where('departure_date', '>=', now()->toDateString());
            }

            // 3. Filter by Agency (Crucial for the "View trips for this agency" button)
            if ($request->filled('agency_id')) {
                $query->where('agency_id', $validated['agency_id']);
            }

            // 4. Filter by Bus Type
            if ($request->filled('bus_type') && $request->bus_type !== 'all') {
                $query->whereHas('bus', function ($q) use ($request) {
                    $q->where('bus_type', $request->bus_type);
                });
            }

            // Sorting
            if ($request->sort_by === 'price') {
                $query->orderBy('base_price', $request->sort_order ?? 'asc');
            } else {
                $query->orderBy('departure_date', 'asc')->orderBy('departure_time', 'asc');
            }

            $schedules = $query->get();

            $results = $schedules->map(function ($schedule) {
                return [
                    'id' => $schedule->id,
                    'agency' => [
                        'id' => $schedule->agency->id,
                        'name' => $schedule->agency->company_name,
                        'slug' => $schedule->agency->slug,
                        'logo' => $schedule->agency->logo ? asset('storage/' . $schedule->agency->logo) : null,
                        'seat_selection_type' => $schedule->agency->seat_selection_type,
                    ],
                    'origin' => [
                        'id' => $schedule->route->originCity->id,
                        'name_en' => $schedule->route->originCity->name_en,
                        'name_fr' => $schedule->route->originCity->name_fr,
                    ],
                    'destination' => [
                        'id' => $schedule->route->destinationCity->id,
                        'name_en' => $schedule->route->destinationCity->name_en,
                        'name_fr' => $schedule->route->destinationCity->name_fr,
                    ],
                    'bus_type' => $schedule->bus->bus_type,
                    'amenities' => $this->getAmenities($schedule->bus),
                    'departure_date' => $schedule->departure_date->format('Y-m-d'),
                    'departure_time' => $schedule->departure_time,
                    'arrival_time' => $schedule->arrival_time,
                    'duration' => $schedule->route->formatted_duration,
                    'price' => (float) $schedule->base_price,
                    'formatted_price' => number_format($schedule->base_price, 0, '.', ' ') . ' XAF',
                    'available_seats' => $schedule->available_seats,
                    'total_seats' => $schedule->total_seats,
                    'is_bookable' => $schedule->available_seats > 0,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'schedules' => $results,
                    'total_results' => $results->count(),
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Search failed: ' . $e->getMessage()], 500);
        }
    }

    public function show(int $schedule): JsonResponse
    {
        try {
            $schedule = Schedule::with([
                'agency',
                'bus',
                'route.originCity',
                'route.destinationCity',
            ])->findOrFail($schedule);

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $schedule->id,
                    'agency' => [
                        'id' => $schedule->agency->id,
                        'company_name' => $schedule->agency->company_name,
                        'slug' => $schedule->agency->slug,
                        'logo' => $schedule->agency->logo ? asset('storage/' . $schedule->agency->logo) : null,
                        'seat_selection_type' => $schedule->agency->seat_selection_type,
                    ],
                    'bus' => [
                        'id' => $schedule->bus->id,
                        'bus_number' => $schedule->bus->bus_number,
                        'bus_type' => $schedule->bus->bus_type,
                        'total_seats' => $schedule->bus->total_seats,
                        'amenities' => $this->getAmenities($schedule->bus),
                    ],
                    'route' => [
                        'id' => $schedule->route->id,
                        'origin' => [
                            'id' => $schedule->route->originCity->id,
                            'name_en' => $schedule->route->originCity->name_en,
                            'name_fr' => $schedule->route->originCity->name_fr,
                        ],
                        'destination' => [
                            'id' => $schedule->route->destinationCity->id,
                            'name_en' => $schedule->route->destinationCity->name_en,
                            'name_fr' => $schedule->route->destinationCity->name_fr,
                        ],
                        'formatted_duration' => $schedule->route->formatted_duration,
                    ],
                    'departure_date' => $schedule->departure_date->format('Y-m-d'),
                    'departure_time' => $schedule->departure_time,
                    'arrival_time' => $schedule->arrival_time,
                    'base_price' => (float) $schedule->base_price,
                    'total_seats' => $schedule->total_seats,
                    'available_seats' => $schedule->available_seats,
                    'booked_seats' => $schedule->booked_seats ?? [],
                    'status' => $schedule->status,
                    'is_bookable' => $schedule->available_seats > 0,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Schedule not found'], 404);
        }
    }

    public function seatAvailability(int $schedule): JsonResponse
    {
        try {
            $schedule = Schedule::with(['bus', 'agency'])->findOrFail($schedule);
            $bus = $schedule->bus;

            $layout = [];
            $seatNumber = 1;
            $rows = ceil($bus->total_seats / $bus->seats_per_row);
            $bookedSeats = $schedule->booked_seats ?? [];

            for ($row = 1; $row <= $rows; $row++) {
                $rowSeats = [];
                for ($seat = 1; $seat <= $bus->seats_per_row; $seat++) {
                    if ($seatNumber <= $bus->total_seats) {
                        $rowSeats[] = [
                            'number' => (string) $seatNumber,
                            'type' => 'regular',
                            'available' => !in_array((string) $seatNumber, $bookedSeats),
                        ];
                        $seatNumber++;
                    }
                }
                $layout[] = $rowSeats;
            }

            return response()->json([
                'success' => true,
                'data' => [
                    'schedule_id' => $schedule->id,
                    'bus_type' => $bus->bus_type,
                    'total_seats' => $schedule->total_seats,
                    'available_seats' => $schedule->available_seats,
                    'booked_seats' => $bookedSeats,
                    'seats_per_row' => $bus->seats_per_row,
                    'seat_layout' => $layout,
                    'seat_selection_type' => $schedule->agency->seat_selection_type,
                    'base_price' => (float) $schedule->base_price,
                    'vip_price' => $schedule->vip_price ? (float) $schedule->vip_price : null,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed: ' . $e->getMessage()], 500);
        }
    }

    private function getAmenities($bus): array
    {
        $amenities = [];
        if ($bus->has_ac) $amenities[] = ['key' => 'ac', 'name_en' => 'Air Conditioning', 'name_fr' => 'Climatisation'];
        if ($bus->has_wifi) $amenities[] = ['key' => 'wifi', 'name_en' => 'WiFi', 'name_fr' => 'WiFi'];
        if ($bus->has_tv) $amenities[] = ['key' => 'tv', 'name_en' => 'TV', 'name_fr' => 'Télévision'];
        if ($bus->has_usb_charging) $amenities[] = ['key' => 'usb', 'name_en' => 'USB Charging', 'name_fr' => 'Chargeur USB'];
        if ($bus->has_refreshments) $amenities[] = ['key' => 'refreshments', 'name_en' => 'Refreshments', 'name_fr' => 'Rafraîchissements'];
        return $amenities;
    }
}
