<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\API\AuthController;
use App\Http\Controllers\API\CityController;
use App\Http\Controllers\API\RouteController;
use App\Http\Controllers\API\AgencyController;
use App\Http\Controllers\API\ScheduleController;
use App\Http\Controllers\API\BookingController;
use App\Http\Controllers\API\PaymentController;
use App\Http\Controllers\API\TicketController;
use App\Http\Controllers\API\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\API\Admin\AgencyVerificationController as AgencyVerificationController;
use App\Http\Controllers\API\BusController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Test route
Route::get('/test', function () {
    return response()->json([
        'success' => true,
        'message' => 'API is working!',
    ]);
});

// ==================== PUBLIC ROUTES ====================

// Auth routes (no CSRF needed)
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/agency/register', [AgencyController::class, 'register']);
// Add this inside the Public Routes section
Route::get('/email/verify/{id}/{hash}', [AuthController::class, 'verifyEmail'])
    ->name('verification.verify');

// Cities
Route::prefix('cities')->group(function () {
    Route::get('/', [CityController::class, 'index']);
    Route::get('/regions', [CityController::class, 'regions']);
    Route::get('/popular', [CityController::class, 'popular']);
    Route::get('/region/{region}', [CityController::class, 'byRegion']);
    Route::get('/{identifier}', [CityController::class, 'show']);
});

// Routes
Route::prefix('routes')->group(function () {
    Route::get('/', [RouteController::class, 'index']);
    Route::get('/popular', [RouteController::class, 'popular']);
    Route::get('/check', [RouteController::class, 'check']);
    Route::get('/{route}', [RouteController::class, 'show']);
});

// Agencies (public)
Route::prefix('agencies')->group(function () {
    Route::get('/', [AgencyController::class, 'index']);
    Route::get('/{identifier}', [AgencyController::class, 'show']);
});

// Schedules (public)
Route::prefix('schedules')->group(function () {
    Route::get('/search', [ScheduleController::class, 'search']);
    Route::get('/{schedule}', [ScheduleController::class, 'show']);
    Route::get('/{schedule}/seats', [ScheduleController::class, 'seatAvailability']);
});

// Booking lookup (public)
Route::post('/bookings/lookup', [BookingController::class, 'lookup']);

// ==================== AUTHENTICATED ROUTES ====================

Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::get('/auth/user', [AuthController::class, 'user']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::put('/auth/password', [AuthController::class, 'changePassword']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // ==================== AGENCY ROUTES (MISSING!) ====================

    Route::middleware(['role:agency'])->prefix('agency')->name('agency.')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AgencyController::class, 'dashboard']);
        Route::get('/profile', [AgencyController::class, 'profile']);
        Route::put('/profile', [AgencyController::class, 'update']);

        // Routes that require verified agency
        Route::middleware(['agency.verified'])->group(function () {

            // Buses
            Route::prefix('buses')->group(function () {
                Route::get('/', [BusController::class, 'index']);
                Route::post('/', [BusController::class, 'store']);
                Route::get('/available', [BusController::class, 'available']);
                Route::get('/{bus}', [BusController::class, 'show']);
                Route::put('/{bus}', [BusController::class, 'update']);
                Route::delete('/{bus}', [BusController::class, 'destroy']);
                Route::get('/{bus}/seat-layout', [BusController::class, 'seatLayout']);
                Route::put('/{bus}/seat-layout', [BusController::class, 'updateSeatLayout']);
            });

            // Schedules
            Route::prefix('schedules')->group(function () {
                Route::get('/', [ScheduleController::class, 'index']);
                Route::post('/', [ScheduleController::class, 'store']);
                Route::get('/{schedule}', [ScheduleController::class, 'show']);
                Route::put('/{schedule}', [ScheduleController::class, 'update']);
                Route::delete('/{schedule}', [ScheduleController::class, 'destroy']);
                Route::post('/{schedule}/cancel', [ScheduleController::class, 'cancel']);
                Route::get('/{schedule}/bookings', [ScheduleController::class, 'bookings']);
            });

            // Agency's bookings
            Route::get('/bookings', [AgencyController::class, 'bookings']);

            // Terminals
            Route::prefix('terminals')->group(function () {
                Route::get('/', [\App\Http\Controllers\API\TerminalController::class, 'index']);
                Route::post('/', [\App\Http\Controllers\API\TerminalController::class, 'store']);
                Route::delete('/{id}', [\App\Http\Controllers\API\TerminalController::class, 'destroy']);
            });
        });
    });

    // Bookings
    Route::prefix('bookings')->group(function () {
        Route::get('/', [BookingController::class, 'index']);
        Route::post('/', [BookingController::class, 'store']);
        Route::get('/{reference}', [BookingController::class, 'show']);
        Route::get('/{reference}/download-tickets', [TicketController::class, 'downloadBookingTickets']);
        Route::post('/{reference}/cancel', [BookingController::class, 'cancel']);
    });

    // Payments
    Route::prefix('payments')->group(function () {
        Route::post('/initiate', [PaymentController::class, 'initiate']);
        Route::get('/{paymentReference}/status', [PaymentController::class, 'status']);
        Route::post('/{paymentReference}/verify', [PaymentController::class, 'verify']);
        Route::post('/simulate-success', [PaymentController::class, 'simulateSuccess']);
        Route::get('/history', [PaymentController::class, 'history']);
        Route::post('/payments/webhook', [PaymentController::class, 'webhook']);
    });

    // Tickets (public access with ticket number)
    Route::prefix('tickets')->group(function () {
        Route::get('/{ticketNumber}', [TicketController::class, 'show']);
        Route::get('/{ticketNumber}/download', [TicketController::class, 'download']); // <--- THIS ONE
        Route::get('/{ticketNumber}/qr', [TicketController::class, 'qrCode']);
    });

    // ==================== ADMIN ROUTES ====================

    Route::middleware(['role:admin'])->prefix('admin')->name('admin.')->group(function () {

        // Dashboard
        Route::get('/dashboard', [AdminDashboardController::class, 'index']); // <--- CHECK THIS
        Route::get('/revenue', [AdminDashboardController::class, 'revenue']);

        // Agency Verification
        Route::prefix('agencies')->group(function () {
            Route::get('/', [AgencyVerificationController::class, 'index']);
            Route::get('/pending', [AgencyVerificationController::class, 'pending']);
            Route::get('/{agency}', [AgencyVerificationController::class, 'show']);
            Route::post('/{agency}/approve', [AgencyVerificationController::class, 'approve']);
            Route::post('/{agency}/reject', [AgencyVerificationController::class, 'reject']);
            // ...
        });

        // Users Management
        Route::get('/users', [\App\Http\Controllers\API\Admin\UserController::class, 'index']);
        Route::put('/users/{user}/status', [\App\Http\Controllers\API\Admin\UserController::class, 'updateStatus']);
    });

});
