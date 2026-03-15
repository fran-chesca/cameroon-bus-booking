<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Agency;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use App\Mail\AgencyRegistrationReceived;

class AgencyController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $agencies = Agency::where('status', 'active')
                ->where('verification_status', 'approved')
                ->orderBy('company_name')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $agencies->map(fn($a) => $this->transform($a)),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(string $identifier): JsonResponse
    {
        try {
            // Added 'terminals.city' and 'buses' to eager load them
            $agency = Agency::with(['terminals.city', 'buses' => function ($q) {
                $q->where('status', 'active');
            }])
                ->where('status', 'active')
                ->where('verification_status', 'approved')
                ->where(function ($q) use ($identifier) {
                    $q->where('id', $identifier)
                        ->orWhere('slug', $identifier);
                })
                ->first();

            if (!$agency) {
                return response()->json([
                    'success' => false,
                    'message' => 'Agency not found',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $this->transform($agency),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    private function transform(Agency $agency): array
    {
        // Format terminals if they exist
        $terminals = [];
        if ($agency->relationLoaded('terminals') && $agency->terminals) {
            $terminals = $agency->terminals->map(function ($terminal) {
                return [
                    'id' => $terminal->id,
                    'name' => $terminal->name,
                    'address' => $terminal->address,
                    'phone' => $terminal->phone,
                    'is_main_branch' => $terminal->is_main_branch,
                    'city' => $terminal->city ? [
                        'id' => $terminal->city->id,
                        'name_en' => $terminal->city->name_en,
                        'name_fr' => $terminal->city->name_fr,
                        'region' => $terminal->city->region,
                    ] : null,
                ];
            });
        }

        return [
            'id' => $agency->id,
            'company_name' => $agency->company_name,
            'slug' => $agency->slug,
            'logo' => $agency->logo ? asset('storage/' . $agency->logo) : null,
            'description' => $agency->description_en, // Fallback
            'description_en' => $agency->description_en,
            'description_fr' => $agency->description_fr,
            'address' => $agency->address,
            'city' => $agency->city,
            'phone' => $agency->phone,
            'email' => $agency->email,
            'website' => $agency->website,
            'seat_selection_type' => $agency->seat_selection_type,
            'is_verified' => $agency->verification_status === 'approved',
            'buses_count' => $agency->relationLoaded('buses') ? $agency->buses->count() : 0,

            // Added terminals to the response
            'terminals' => $terminals,
        ];
    }

    public function register(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'company_name' => 'required|string|max:255',
                'email' => 'required|email|unique:users',
                'password' => 'required|string|min:8|confirmed',
                'phone' => 'required|string|max:20',
                'license_number' => 'required|string|unique:agencies',
                'address' => 'required|string|max:500',
                'city' => 'required|string|max:100',
                'description_en' => 'nullable|string',
                'description_fr' => 'nullable|string',
            ]);

            return DB::transaction(function () use ($validated) {
                $user = User::create([
                    'name' => $validated['company_name'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'phone' => $validated['phone'],
                    'role' => 'agency',
                    'status' => 'active',
                ]);

                $agency = Agency::create([
                    'user_id' => $user->id,
                    'company_name' => $validated['company_name'],
                    'license_number' => $validated['license_number'],
                    'address' => $validated['address'],
                    'city' => $validated['city'],
                    'phone' => $validated['phone'],
                    'email' => $validated['email'],
                    'description_en' => $validated['description_en'] ?? null,
                    'description_fr' => $validated['description_fr'] ?? null,
                    'verification_status' => 'pending',
                    'status' => 'inactive',
                    'seat_selection_type' => 'visual',
                ]);

                // SEND EMAIL HERE
                Mail::to($user->email)->send(new AgencyRegistrationReceived($agency, $user));

                $token = $user->createToken('auth_token')->plainTextToken;

                return response()->json([
                    'success' => true,
                    'message' => 'Agency registered. Awaiting verification.',
                    'data' => [
                        'user' => $user,
                        'agency' => $agency,
                        'token' => $token,
                    ],
                ], 201);
            });

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Registration failed: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function dashboard(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $agency = $user->agency;

            if (!$agency) {
                return response()->json(['message' => 'Agency profile not found'], 404);
            }

            // Calculate stats
            $stats = [
                'total_buses' => $agency->buses()->count(),
                'active_buses' => $agency->buses()->where('status', 'active')->count(),
                'total_schedules' => $agency->schedules()->count(),
                'upcoming_schedules' => $agency->schedules()->where('departure_date', '>=', now()->toDateString())->count(),
                'total_bookings' => $agency->bookings()->count(),
                'confirmed_bookings' => $agency->bookings()->where('booking_status', 'confirmed')->count(),
                'total_revenue' => 0,
            ];

            // Get Upcoming Schedules (Next 5 trips including today)
            $upcomingSchedules = $agency->schedules()
                ->with(['bus', 'route.originCity', 'route.destinationCity'])
                ->where('departure_date', '>=', now()->toDateString())
                ->orderBy('departure_date')
                ->orderBy('departure_time')
                ->take(5)
                ->get();

            // Transform schedules (Ensure Accessors run)
            $transformedSchedules = $upcomingSchedules->map(function ($schedule) {
                return $schedule;
            });

            return response()->json([
                'success' => true,
                'data' => [
                    'statistics' => $stats,
                    'today_schedules' => $transformedSchedules, // Renamed for frontend compat, but contains upcoming
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

}
