<?php

namespace App\Http\Controllers\API\Admin;

use App\Http\Controllers\API\BaseController;
use App\Models\Agency;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Schedule;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends BaseController
{
    /**
     * Get admin dashboard statistics
     */
    public function index(Request $request): JsonResponse
    {
        // Overall statistics
        $stats = [
            'total_users' => User::count(),
            'total_passengers' => User::passengers()->count(),
            'total_agencies' => Agency::count(),
            'verified_agencies' => Agency::verified()->count(),
            'pending_agencies' => Agency::pendingVerification()->count(),
            'total_bookings' => Booking::count(),
            'confirmed_bookings' => Booking::confirmed()->count(),
            'total_revenue' => Payment::successful()->sum('amount'),
            'today_bookings' => Booking::whereDate('created_at', today())->count(),
            'today_revenue' => Payment::successful()->whereDate('created_at', today())->sum('amount'),
        ];

        // Recent bookings
        $recentBookings = Booking::with([
            'user',
            'agency',
            'schedule.route.originCity',
            'schedule.route.destinationCity',
        ])
            ->latest()
            ->take(10)
            ->get();

        // Pending agency verifications
        $pendingAgencies = Agency::with('user')
            ->pendingVerification()
            ->latest()
            ->take(5)
            ->get();

        // Today's schedules
        $todaySchedules = Schedule::with([
            'agency',
            'bus',
            'route.originCity',
            'route.destinationCity',
        ])
            ->whereDate('departure_date', today())
            ->orderBy('departure_time')
            ->take(10)
            ->get();

        return $this->success([
            'statistics' => $stats,
            'recent_bookings' => \App\Http\Resources\BookingResource::collection($recentBookings),
            'pending_agencies' => \App\Http\Resources\AgencyResource::collection($pendingAgencies),
            'today_schedules' => \App\Http\Resources\ScheduleResource::collection($todaySchedules),
        ]);
    }

    /**
     * Get revenue analytics
     */
    public function revenue(Request $request): JsonResponse
    {
        $request->validate([
            'period' => 'nullable|in:week,month,year',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after:start_date',
        ]);

        $period = $request->get('period', 'month');

        $startDate = $request->start_date ?? match($period) {
            'week' => now()->subWeek(),
            'month' => now()->subMonth(),
            'year' => now()->subYear(),
        };

        $endDate = $request->end_date ?? now();

        $revenue = Payment::successful()
            ->whereBetween('created_at', [$startDate, $endDate])
            ->selectRaw('DATE(created_at) as date, SUM(amount) as total, COUNT(*) as count')
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $totalRevenue = Payment::successful()
            ->whereBetween('created_at', [$startDate, $endDate])
            ->sum('amount');

        return $this->success([
            'period' => $period,
            'start_date' => $startDate->toDateString(),
            'end_date' => $endDate->toDateString(),
            'total_revenue' => $totalRevenue,
            'formatted_revenue' => number_format($totalRevenue, 0, '.', ' ') . ' XAF',
            'daily_revenue' => $revenue,
        ]);
    }
}
