<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Tickets - {{ $booking->booking_reference }}</title>
    <style>
        body { font-family: sans-serif; }
        .page-break { page-break-after: always; }
        .ticket { border: 2px solid #333; padding: 20px; margin: 20px 0; max-width: 700px; margin-left: auto; margin-right: auto; }
        .header { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 10px; margin-bottom: 15px; }
        .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
        .info-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
        .label { font-weight: bold; color: #666; }
        .qr-center { text-align: center; margin-top: 20px; }
        .footer { font-size: 12px; color: #888; text-align: center; margin-top: 20px; }
    </style>
</head>
<body>
@foreach($tickets as $ticket)
    <div class="ticket">
        <div class="header">
            <div class="logo">{{ $booking->agency->company_name }}</div>
            <h3>Ticket #{{ $ticket->ticket_number }}</h3>
            <p>Booking Ref: {{ $booking->booking_reference }}</p>
        </div>

        <table width="100%">
            <tr>
                <td>
                    <span class="label">Passenger:</span><br>
                    {{ $ticket->passenger->first_name }} {{ $ticket->passenger->last_name }}
                </td>
                <td align="right">
                    <span class="label">Seat:</span><br>
                    <span style="font-size: 18px; font-weight: bold;">{{ $ticket->passenger->seat_number }}</span>
                </td>
            </tr>
            <tr>
                <td colspan="2" style="padding-top: 15px;">
                    <span class="label">Route:</span><br>
                    {{ $booking->schedule->route->originCity->name_en }}
                    <span class="arrow" style="color: #2563eb;">→</span>
                    {{ $booking->schedule->route->destinationCity->name_en }}
                </td>
            </tr>
            <tr>
                <td style="padding-top: 15px;">
                    <span class="label">Date:</span><br>
                    {{ $booking->schedule->departure_date->format('D, d M Y') }}
                </td>
                <td align="right" style="padding-top: 15px;">
                    <span class="label">Time:</span><br>
                    {{ $booking->schedule->departure_time }}
                </td>
            </tr>
            <tr>
                <td style="padding-top: 15px;">
                    <span class="label">Bus Type:</span><br>
                    {{ $booking->schedule->bus->bus_type }}
                </td>
                <td align="right" style="padding-top: 15px;">
                    <span class="label">Price:</span><br>
                    {{ number_format($booking->schedule->base_price) }} XAF
                </td>
            </tr>
        </table>

        <div class="qr-center">
            @if($ticket->qr_code)
                <img src="data:image/svg+xml;base64,{{ base64_encode(file_get_contents(storage_path('app/public/' . $ticket->qr_code))) }}" width="150">
            @endif
            <p>Scan to Verify</p>
        </div>

        <div class="footer">
            Thank you for traveling with us. Please arrive 30 mins before departure.
        </div>
    </div>

    @if(!$loop->last)
        <div class="page-break"></div>
    @endif
@endforeach
</body>
</html>
