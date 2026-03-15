<?php

namespace App\Http\Controllers\API;

use App\Http\Resources\TicketResource;
use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use SimpleSoftwareIO\QrCode\Facades\QrCode;
use Illuminate\Support\Facades\Storage;

class TicketController extends BaseController
{
    /**
     * Get ticket by number
     */
    public function show(string $ticketNumber): JsonResponse
    {
        $ticket = Ticket::with([
            'passenger',
            'booking.schedule.route.originCity',
            'booking.schedule.route.destinationCity',
            'booking.schedule.bus',
            'booking.agency',
        ])
            ->where('ticket_number', $ticketNumber)
            ->firstOrFail();

        return $this->success(new TicketResource($ticket));
    }

    /**
     * Download ticket PDF
     */
    public function download(string $ticketNumber)
    {
        $ticket = Ticket::with([
            'passenger',
            'booking.schedule.route.originCity',
            'booking.schedule.route.destinationCity',
            'booking.schedule.bus',
            'booking.agency',
        ])
            ->where('ticket_number', $ticketNumber)
            ->firstOrFail();

        // Generate QR code if not exists
        if (!$ticket->qr_code) {
            $this->generateQrCode($ticket);
        }

        // Generate PDF
        $pdf = Pdf::loadView('tickets.pdf', [
            'ticket' => $ticket,
            'passenger' => $ticket->passenger,
            'booking' => $ticket->booking,
            'schedule' => $ticket->booking->schedule,
            'agency' => $ticket->booking->agency,
        ]);

        // Record download
        $ticket->recordDownload();

        return $pdf->download("ticket-{$ticket->ticket_number}.pdf");
    }

    /**
     * Download ALL tickets for a booking
     */
    public function downloadBookingTickets(string $bookingReference)
    {
        try {
            $booking = \App\Models\Booking::with([
                'tickets.passenger',
                'schedule.bus',
                'schedule.route.originCity',
                'schedule.route.destinationCity',
                'agency'
            ])
                ->where('booking_reference', $bookingReference)
                ->firstOrFail();

            // Ensure QR codes exist for all tickets
            foreach ($booking->tickets as $ticket) {
                if (!$ticket->qr_code) {
                    $this->generateQrCode($ticket);
                }
            }

            // You need a new view for multiple tickets
            // Or loop through and combine them, but DomPDF handles loops well.
            // Let's create a new view: tickets.booking_pdf
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('tickets.booking_pdf', [
                'booking' => $booking,
                'tickets' => $booking->tickets,
            ]);

            return $pdf->download("tickets-{$booking->booking_reference}.pdf");

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Error generating tickets: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get ticket QR code
     */
    public function qrCode(string $ticketNumber)
    {
        $ticket = Ticket::where('ticket_number', $ticketNumber)->firstOrFail();

        // Generate QR code
        $qrCode = QrCode::format('png')
            ->size(300)
            ->margin(1)
            ->generate($ticket->qr_code_data);

        return response($qrCode)
            ->header('Content-Type', 'image/png');
    }

    /**
     * Validate ticket (for agency staff)
     */
    public function validate(Request $request): JsonResponse
    {
        $request->validate([
            'qr_code_data' => 'required|string',
        ]);

        $ticket = Ticket::where('qr_code_data', $request->qr_code_data)
            ->orWhere('ticket_number', $request->qr_code_data)
            ->first();

        if (!$ticket) {
            return $this->error(__('Invalid ticket'), 404);
        }

        $ticket->load([
            'passenger',
            'booking.schedule.route.originCity',
            'booking.schedule.route.destinationCity',
        ]);

        // Check ticket status
        if ($ticket->status === 'cancelled') {
            return $this->error(__('This ticket has been cancelled'), 400);
        }

        if ($ticket->status === 'used') {
            return $this->error(__('This ticket has already been used'), 400);
        }

        if ($ticket->status === 'expired') {
            return $this->error(__('This ticket has expired'), 400);
        }

        // Validate the ticket
        $user = $request->user();
        if (!$ticket->validate($user)) {
            return $this->error(__('Could not validate ticket'), 400);
        }

        return $this->success([
            'ticket' => new TicketResource($ticket->fresh()),
            'message' => __('Ticket validated successfully'),
            'passenger' => [
                'name' => $ticket->passenger->full_name,
                'seat' => $ticket->passenger->seat_number,
            ],
        ]);
    }

    /**
     * Generate QR code for ticket
     */
    /**
     * Generate QR code for ticket
     */
    private function generateQrCode(Ticket $ticket): void
    {
        // Use SVG format (Does NOT require ImageMagick or GD)
        $qrCode = QrCode::format('svg')
            ->size(300)
            ->margin(1)
            ->generate($ticket->qr_code_data);

        // Save as .svg
        $path = 'tickets/qrcodes/' . $ticket->ticket_number . '.svg';
        Storage::disk('public')->put($path, $qrCode);

        $ticket->update(['qr_code' => $path]);
    }
}
