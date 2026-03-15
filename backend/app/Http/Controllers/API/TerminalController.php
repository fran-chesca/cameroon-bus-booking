<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\Terminal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TerminalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $agency = $request->user()->agency;

        $terminals = $agency->terminals()->with('city')->get();

        return response()->json([
            'success' => true,
            'data' => $terminals
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $agency = $request->user()->agency;

        $validated = $request->validate([
            'city_id' => 'required|exists:cities,id',
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:500',
            'phone' => 'nullable|string|max:20',
            'is_main_branch' => 'boolean',
        ]);

        $terminal = $agency->terminals()->create($validated);
        $terminal->load('city');

        return response()->json([
            'success' => true,
            'message' => 'Terminal added successfully',
            'data' => $terminal
        ], 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $agency = $request->user()->agency;

        $terminal = $agency->terminals()->where('id', $id)->firstOrFail();
        $terminal->delete();

        return response()->json([
            'success' => true,
            'message' => 'Terminal deleted successfully'
        ]);
    }
}
