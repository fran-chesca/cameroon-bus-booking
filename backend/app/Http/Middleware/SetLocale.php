<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        // Check header first, then query param, then user preference
        $locale = $request->header('Accept-Language')
            ?? $request->query('lang')
            ?? (auth()->user()?->preferred_language ?? 'en');

        // Only allow 'en' or 'fr'
        if (!in_array($locale, ['en', 'fr'])) {
            $locale = 'en';
        }

        app()->setLocale($locale);

        $response = $next($request);

        // Add current locale to response headers
        $response->headers->set('Content-Language', $locale);

        return $response;
    }
}
