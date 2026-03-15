<!DOCTYPE html>
<html>
<head><title>Agency Approved</title></head>
<body style="font-family: Arial, sans-serif; color: #333;">
<div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
    <h2 style="color: #16a34a;">Congratulations! Your Agency is Approved</h2>

    <p>Hello {{ $user->name }},</p>

    <p>We are pleased to inform you that your agency, <strong>{{ $agency->company_name }}</strong>, has been verified and approved.</p>

    <p>You can now log in to your dashboard to start managing buses and schedules.</p>

    <div style="text-align: center; margin: 30px 0;">
        <a href="{{ env('FRONTEND_URL') }}/login" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Login to Dashboard</a>
    </div>

    <p>Welcome aboard!</p>
    <p>The B&E Travel Team</p>
</div>
</body>
</html>
