<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Route;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RouteController extends Controller
{
    public function index(): JsonResponse
    {
        try {
            $routes = Route::with(['originCity', 'destinationCity'])
                ->where('is_active', true)
                ->get();

            return response()->json([
                'success' => true,
                'data' => $routes->map(fn($r) => $this->transform($r)),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function popular(): JsonResponse
    {
        try {
            // Get active routes, count their bookings, and order by highest bookings
            $routes = Route::with(['originCity', 'destinationCity'])
                ->where('is_active', true)
                ->withCount('bookings') // Counts the bookings relationship
                ->orderBy('bookings_count', 'desc') // Most demanded first
                ->take(6) // Take top 6 (fits nicely in a 3-column grid)
                ->get();

            // If there are no bookings yet (e.g., brand new app), fallback to routes that have the most schedules
            if ($routes->sum('bookings_count') === 0) {
                $routes = Route::with(['originCity', 'destinationCity'])
                    ->where('is_active', true)
                    ->withCount('schedules')
                    ->orderBy('schedules_count', 'desc')
                    ->take(6)
                    ->get();
            }

            return response()->json([
                'success' => true,
                'data' => $routes->map(fn($r) => $this->transform($r)),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function show(Route $route): JsonResponse
    {
        $route->load(['originCity', 'destinationCity']);

        return response()->json([
            'success' => true,
            'data' => $this->transform($route),
        ]);
    }

    public function check(Request $request): JsonResponse
    {
        $request->validate([
            'origin_city_id' => 'required|exists:cities,id',
            'destination_city_id' => 'required|exists:cities,id',
        ]);

        $route = Route::with(['originCity', 'destinationCity'])
            ->where('origin_city_id', $request->origin_city_id)
            ->where('destination_city_id', $request->destination_city_id)
            ->where('is_active', true)
            ->first();

        if (!$route) {
            return response()->json([
                'success' => false,
                'message' => 'No route found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $this->transform($route),
        ]);
    }

    private function transform(Route $route): array
    {
        return [
            'id' => $route->id,
            'origin' => [
                'id' => $route->originCity->id,
                'name_en' => $route->originCity->name_en,
                'name_fr' => $route->originCity->name_fr,
            ],
            'destination' => [
                'id' => $route->destinationCity->id,
                'name_en' => $route->destinationCity->name_en,
                'name_fr' => $route->destinationCity->name_fr,
            ],
            'origin_city_id' => $route->origin_city_id,
            'destination_city_id' => $route->destination_city_id,
            'distance_km' => $route->distance_km,
            'estimated_duration_minutes' => $route->estimated_duration_minutes,
            'formatted_duration' => $route->formatted_duration,
            'is_active' => $route->is_active,
        ];
    }
}
