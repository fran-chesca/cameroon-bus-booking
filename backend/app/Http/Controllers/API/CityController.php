<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\City;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = City::query()->where('is_active', true);

            if ($request->has('region')) {
                $query->where('region', $request->region);
            }

            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('name_en', 'like', "%{$search}%")
                        ->orWhere('name_fr', 'like', "%{$search}%");
                });
            }

            $cities = $query->orderBy('name_en')->get();

            return response()->json([
                'success' => true,
                'data' => $cities,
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
            $city = City::where('id', $identifier)
                ->orWhere('slug', $identifier)
                ->first();

            if (!$city) {
                return response()->json([
                    'success' => false,
                    'message' => 'City not found',
                ], 404);
            }

            return response()->json([
                'success' => true,
                'data' => $city,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function regions(): JsonResponse
    {
        $regions = [
            ['value' => 'Adamawa', 'label_en' => 'Adamawa', 'label_fr' => 'Adamaoua'],
            ['value' => 'Centre', 'label_en' => 'Centre', 'label_fr' => 'Centre'],
            ['value' => 'East', 'label_en' => 'East', 'label_fr' => 'Est'],
            ['value' => 'Far North', 'label_en' => 'Far North', 'label_fr' => 'Extrême-Nord'],
            ['value' => 'Littoral', 'label_en' => 'Littoral', 'label_fr' => 'Littoral'],
            ['value' => 'North', 'label_en' => 'North', 'label_fr' => 'Nord'],
            ['value' => 'Northwest', 'label_en' => 'Northwest', 'label_fr' => 'Nord-Ouest'],
            ['value' => 'South', 'label_en' => 'South', 'label_fr' => 'Sud'],
            ['value' => 'Southwest', 'label_en' => 'Southwest', 'label_fr' => 'Sud-Ouest'],
            ['value' => 'West', 'label_en' => 'West', 'label_fr' => 'Ouest'],
        ];

        return response()->json([
            'success' => true,
            'data' => $regions,
        ]);
    }

    public function popular(): JsonResponse
    {
        try {
            $cities = City::where('is_active', true)
                ->take(10)
                ->orderBy('name_en')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $cities,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function byRegion(string $region): JsonResponse
    {
        try {
            $cities = City::where('is_active', true)
                ->where('region', $region)
                ->orderBy('name_en')
                ->get();

            return response()->json([
                'success' => true,
                'data' => $cities,
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage(),
            ], 500);
        }
    }
}
