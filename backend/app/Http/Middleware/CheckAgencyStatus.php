<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckAgencyStatus
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth()->user();

        if (!$user || $user->role !== 'agency') {
            return response()->json([
                'success' => false,
                'message' => 'Agency account required.',
            ], 403);
        }

        $agency = $user->agency;

        if (!$agency) {
            return response()->json([
                'success' => false,
                'message' => 'Agency profile not found. Please complete your agency registration.',
            ], 404);
        }

        if ($agency->verification_status === 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Your agency is pending verification. Please wait for admin approval.',
                'verification_status' => 'pending',
            ], 403);
        }

        if ($agency->verification_status === 'rejected') {
            return response()->json([
                'success' => false,
                'message' => 'Your agency verification was rejected.',
                'verification_status' => 'rejected',
                'rejection_reason' => $agency->rejection_reason,
            ], 403);
        }

        if ($agency->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'Your agency account is not active.',
            ], 403);
        }

        // Add agency to request for easy access
        $request->merge(['agency' => $agency]);

        return $next($request);
    }
}
