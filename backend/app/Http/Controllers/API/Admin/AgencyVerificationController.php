<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\API\BaseController;
use App\Http\Resources\AgencyResource;
use App\Models\Agency;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use App\Mail\AgencyApproved;
use App\Mail\AgencyRejected;


class AgencyVerificationController extends BaseController
{
    /**
     * Get all agencies (with filters)
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $query = Agency::with('user');

            // Search by name or license
            if ($request->has('search')) {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('company_name', 'like', "%{$search}%")
                        ->orWhere('license_number', 'like', "%{$search}%");
                });
            }

            // Filter by verification status if provided
            if ($request->has('verification_status')) {
                $query->where('verification_status', $request->verification_status);
            }

            $agencies = $query->orderBy('created_at', 'desc')->get();

            return response()->json([
                'success' => true,
                'data' => $agencies
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get pending agencies
     */
    public function pending(Request $request): JsonResponse
    {
        $agencies = Agency::with('user')
            ->pendingVerification()
            ->orderBy('created_at', 'asc')
            ->paginate($request->get('per_page', 15));

        return $this->paginated(AgencyResource::collection($agencies));
    }

    /**
     * Show agency details
     */
    public function show(Agency $agency): JsonResponse
    {
        $agency->load(['user', 'buses']);

        return $this->success(new AgencyResource($agency));
    }

    /**
     * Approve agency
     */
    public function approve(Request $request, Agency $agency): JsonResponse
    {
        if ($agency->verification_status === 'approved') {
            return response()->json(['message' => 'Agency is already approved'], 400);
        }

        $agency->approve($request->user());

        // SEND APPROVAL EMAIL
        if ($agency->user) {
            Mail::to($agency->user->email)->send(new AgencyApproved($agency, $agency->user));
        }

        return response()->json([
            'success' => true,
            'message' => 'Agency approved successfully',
            'data' => $agency
        ]);
    }

    public function reject(Request $request, Agency $agency): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        if ($agency->verification_status === 'rejected') {
            return response()->json(['message' => 'Agency is already rejected'], 400);
        }

        $agency->reject($request->user(), $request->reason);

        // SEND REJECTION EMAIL
        if ($agency->user) {
            Mail::to($agency->user->email)->send(new AgencyRejected($agency, $agency->user, $request->reason));
        }

        return response()->json([
            'success' => true,
            'message' => 'Agency rejected',
            'data' => $agency
        ]);
    }

    /**
     * Suspend agency
     */
    public function suspend(Request $request, Agency $agency): JsonResponse
    {
        $request->validate([
            'reason' => 'required|string|max:1000',
        ]);

        $agency->update([
            'status' => 'suspended',
        ]);

        // TODO: Notify agency about suspension

        return $this->success(
            new AgencyResource($agency),
            __('Agency suspended')
        );
    }

    /**
     * Activate agency
     */
    public function activate(Agency $agency): JsonResponse
    {
        if ($agency->verification_status !== 'approved') {
            return $this->error(__('Only approved agencies can be activated'), 400);
        }

        $agency->update([
            'status' => 'active',
        ]);

        return $this->success(
            new AgencyResource($agency),
            __('Agency activated')
        );
    }

    /**
     * Update commission rate
     */
    public function updateCommission(Request $request, Agency $agency): JsonResponse
    {
        $request->validate([
            'commission_rate' => 'required|numeric|min:0|max:50',
        ]);

        $agency->update([
            'commission_rate' => $request->commission_rate,
        ]);

        return $this->success(
            new AgencyResource($agency),
            __('Commission rate updated')
        );
    }
}
