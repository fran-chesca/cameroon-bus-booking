<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Bus Ticket - {{ $ticket->ticket_number }}</title>
    <style>
        body {
            font-family: 'DejaVu Sans', sans-serif;
            margin: 0;
            padding: 20px;
            font-size: 12px;
        }
        .ticket {
            border: 2px solid #333;
            padding: 20px;
            max-width: 600px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 15px;
            margin-bottom: 15px;
        }
        .logo {
            font-size: 24px;
            font-weight: bold;
            color: #2563eb;
        }
        .ticket-number {
            font-size: 14px;
            color: #666;
            margin-top: 5px;
        }
        .route-info {
            text-align: center;
            margin: 20px 0;
        }
        .route-cities {
            font-size: 20px;
            font-weight: bold;
        }
        .arrow {
            color: #2563eb;
            margin: 0 10px;
        }
        .details-grid {
            display: table;
            width: 100%;
            margin: 20px 0;
        }
        .detail-row {
            display: table-row;
        }
        .detail-label {
            display: table-cell;
            padding: 8px;
            font-weight: bold;
            background: #f3f4f6;
            width: 40%;
        }
        .detail-value {
            display: table-cell;
            padding: 8px;
        }
        .qr-section {
            text-align: center;
            margin: 20px 0;
        }
        .qr-code {
            width: 150px;
            height: 150px;
        }
        .passenger-info {
            background: #f3f4f6;
            padding: 15px;
            margin: 15px 0;
        }
        .footer {
            text-align: center;
            margin-top: 20px;
            font-size: 10px;
            color: #666;
        }
        .important {
            background: #fef3c7;
            border: 1px solid #f59e0b;
            padding: 10px;
            margin: 15px 0;
            font-size: 11px;
        }
    </style>
</head>
<body>
<div class="ticket">
    <div class="header">
        <div class="logo">{{ $agency->company_name }}</div>
        <div class="ticket-number">Ticket #{{ $ticket->ticket_number }}</div>
        <div>Booking: {{ $booking->booking_reference }}</div>
    </div>

    <div class="route-info">
        <div class="route-cities">
            {{ $schedule->route->originCity->name_en }}
            <span class="arrow">→</span>
            {{ $schedule->route->destinationCity->name_en }}
        </div>
    </div>

    <div class="details-grid">
        <div class="detail-row">
            <div class="detail-label">Date</div>
            <div class="detail-value">{{ $schedule->departure_date->format('l, F j, Y') }}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Departure Time</div>
            <div class="detail-value">{{ $schedule->formatted_departure_time }}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Arrival Time</div>
            <div class="detail-value">{{ $schedule->formatted_arrival_time }}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Bus Type</div>
            <div class="detail-value">{{ $schedule->bus->bus_type }}</div>
        </div>
        <div class="detail-row">
            <div class="detail-label">Seat Number</div>
            <div class="detail-value" style="font-size: 18px; font-weight: bold;">{{ $passenger->seat_number }}</div>
        </div>
    </div>

    <div class="passenger-info">
        <strong>Passenger:</strong> {{ $passenger->full_name }}<br>
        @if($passenger->id_type)
            <strong>ID:</strong> {{ strtoupper($passenger->id_type) }} - {{ $passenger->id_number }}
        @endif
    </div>

    <div class="qr-section">
        @if($ticket->qr_code)
            {{-- Update this line to handle SVG --}}
            <img src="data:image/svg+xml;base64,{{ base64_encode(file_get_contents(storage_path('app/public/' . $ticket->qr_code))) }}" class="qr-code" alt="QR Code">
        @endif
        <div style="margin-top: 5px; font-size: 10px;">Scan for verification</div>
    </div>

    <div class="important">
        <strong>Important:</strong><br>
        • Please arrive at least 30 minutes before departure<br>
        • Bring a valid ID matching the name on this ticket<br>
        • This ticket is non-transferable
    </div>

    <div class="footer">
        <p>{{ $agency->company_name }} | {{ $agency->phone }} | {{ $agency->email }}</p>
        <p>Generated on {{ now()->format('F j, Y H:i') }}</p>
    </div>
</div>
</body>
</html>
