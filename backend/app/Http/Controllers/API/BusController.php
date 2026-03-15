<?php

namespace App\Http\Controllers\API;

use App\Http\Requests\Bus\StoreBusRequest;
use App\Http\Requests\Bus\UpdateBusRequest;
use App\Http\Resources\BusResource;
use App\Models\Bus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class BusController extends BaseController
{
    /**
     * Get all buses for the agency
     */
    public function index(Request $request): JsonResponse
    {
        $agency = $request->user()->agency;

        $query = $agency->buses();

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by bus type
        if ($request->has('bus_type')) {
            $query->where('bus_type', $request->bus_type);
        }

        // Search
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('bus_number', 'like', "%{$search}%")
                    ->orWhere('plate_number', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%");
            });
        }

        $buses = $query->orderBy('created_at', 'desc')->get();

        return $this->success(BusResource::collection($buses));
    }

    /**
     * Store a new bus
     */
    public function store(StoreBusRequest $request): JsonResponse
    {
        $agency = $request->user()->agency;

        $data = $request->validated();
        $data['agency_id'] = $agency->id;

        // Handle images upload
        if ($request->hasFile('images')) {
            $imagePaths = [];
            foreach ($request->file('images') as $image) {
                $imagePaths[] = $image->store('buses', 'public');
            }
            $data['images'] = $imagePaths;
        }

        $bus = Bus::create($data);

        return $this->success(new BusResource($bus), __('Bus created successfully'), 201);
    }

    /**
     * Get a specific bus
     */
    public function show(Request $request, Bus $bus): JsonResponse
    {
        $agency = $request->user()->agency;

        // Ensure bus belongs to agency
        if ($bus->agency_id !== $agency->id) {
            return $this->error(__('Bus not found'), 404);
        }

        return $this->success(new BusResource($bus));
    }

    /**
     * Update a bus
     */
    public function update(UpdateBusRequest $request, Bus $bus): JsonResponse
    {
        $agency = $request->user()->agency;

        // Ensure bus belongs to agency
        if ($bus->agency_id !== $agency->id) {
            return $this->error(__('Bus not found'), 404);
        }

        $data = $request->validated();

        // Handle images upload
        if ($request->hasFile('images')) {
            // Delete old images
            if ($bus->images) {
                foreach ($bus->images as $oldImage) {
                    Storage::disk('public')->delete($oldImage);
                }
            }

            $imagePaths = [];
            foreach ($request->file('images') as $image) {
                $imagePaths[] = $image->store('buses', 'public');
            }
            $data['images'] = $imagePaths;
        }

        $bus->update($data);

        return $this->success(new BusResource($bus), __('Bus updated successfully'));
    }

    /**
     * Delete a bus
     */
    public function destroy(Request $request, Bus $bus): JsonResponse
    {
        $agency = $request->user()->agency;

        // Ensure bus belongs to agency
        if ($bus->agency_id !== $agency->id) {
            return $this->error(__('Bus not found'), 404);
        }

        // Check if bus has upcoming schedules
        $hasUpcomingSchedules = $bus->schedules()
            ->where('departure_date', '>=', now()->toDateString())
            ->where('status', 'scheduled')
            ->exists();

        if ($hasUpcomingSchedules) {
            return $this->error(__('Cannot delete bus with upcoming schedules'), 400);
        }

        // Delete images
        if ($bus->images) {
            foreach ($bus->images as $image) {
                Storage::disk('public')->delete($image);
            }
        }

        $bus->delete();

        return $this->success(null, __('Bus deleted successfully'));
    }

    /**
     * Get bus seat layout
     */
    public function seatLayout(Request $request, Bus $bus): JsonResponse
    {
        return $this->success([
            'bus_id' => $bus->id,
            'total_seats' => $bus->total_seats,
            'seats_per_row' => $bus->seats_per_row,
            'layout' => $bus->seat_layout ?? $bus->getDefaultSeatLayout(),
        ]);
    }

    /**
     * Update bus seat layout
     */
    public function updateSeatLayout(Request $request, Bus $bus): JsonResponse
    {
        $agency = $request->user()->agency;

        if ($bus->agency_id !== $agency->id) {
            return $this->error(__('Bus not found'), 404);
        }

        $request->validate([
            'seat_layout' => 'required|array',
        ]);

        $bus->update(['seat_layout' => $request->seat_layout]);

        return $this->success([
            'layout' => $bus->seat_layout,
        ], __('Seat layout updated successfully'));
    }

    /**
     * Get available buses for a date
     */
    public function available(Request $request): JsonResponse
    {
        $request->validate([
            'date' => 'required|date|after_or_equal:today',
        ]);

        $agency = $request->user()->agency;

        $buses = $agency->buses()
            ->active()
            ->availableOn($request->date)
            ->get();

        return $this->success(BusResource::collection($buses));
    }
}
