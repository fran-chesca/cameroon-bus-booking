<!DOCTYPE html>
<html>
<head>
    <title>Application Received</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
<div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
    <h2 style="color: #2563eb;">Hello {{ $user->name }},</h2>

    <p>Thank you for registering <strong>{{ $agency->company_name }}</strong> with B&E Travel.</p>

    <p>Your application has been received successfully. Our administrative team will review your details (License: {{ $agency->license_number }}).</p>

    <p>Once your account is verified and activated, you will receive another email with access to your agency dashboard.</p>

    <div style="background-color: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <strong>Status:</strong> Pending Verification
    </div>

    <p>If you have any questions, please reply to this email.</p>

    <p>Best regards,<br>The B&E Travel Team</p>
</div>
</body>
</html>
