<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Custom Email Verification URL pointing to Frontend
        VerifyEmail::createUrlUsing(function ($notifiable) {
            $frontendUrl = env('FRONTEND_URL', 'http://localhost:3000');

            // Generate the signed URL for the API
            $verifyUrl = URL::temporarySignedRoute(
                'verification.verify',
                Carbon::now()->addMinutes(Config::get('auth.verification.expire', 60)),
                [
                    'id' => $notifiable->getKey(),
                    'hash' => sha1($notifiable->getEmailForVerification()),
                ]
            );

            // Parse the query parameters (expires, signature)
            $parsedUrl = parse_url($verifyUrl);
            parse_str($parsedUrl['query'] ?? '', $queryParams);

            // Explicitly add 'id' and 'hash' to the query parameters so Next.js can read them
            $queryParams['id'] = $notifiable->getKey();
            $queryParams['hash'] = sha1($notifiable->getEmailForVerification());

            // Build the final frontend URL
            return $frontendUrl . '/verify-email?' . http_build_query($queryParams);
        });
    }
}
