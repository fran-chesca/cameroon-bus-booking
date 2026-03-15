<!DOCTYPE html>
<html>
<head><title>Application Update</title></head>
<body style="font-family: Arial, sans-serif; color: #333;">
<div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
    <h2 style="color: #dc2626;">Application Update</h2>

    <p>Hello {{ $user->name }},</p>

    <p>We regret to inform you that your application for <strong>{{ $agency->company_name }}</strong> has been rejected.</p>

    <div style="background-color: #fee2e2; border: 1px solid #fca5a5; color: #991b1b; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <strong>Reason:</strong><br>
        {{ $reason }}
    </div>

    <p>If you believe this is an error or if you have corrected the issues, please contact our support team or register again.</p>

    <p>Best regards,<br>The B&E Travel Team</p>
</div>
</body>
</html>
