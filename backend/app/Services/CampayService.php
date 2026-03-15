<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CampayService
{
    protected $baseUrl;
    protected $username;
    protected $password;
    protected $token;

    public function __construct()
    {
        // Force the trailing slash for safety
        $this->baseUrl = rtrim(env('CAMPAY_BASE_URL', 'https://demo.campay.net/api'), '/');
        $this->username = env('CAMPAY_USERNAME');
        $this->password = env('CAMPAY_PASSWORD');
    }

    public function getToken()
    {
        if ($this->token) {
            return $this->token;
        }

        if (empty($this->username) || empty($this->password)) {
            throw new \Exception('Campay credentials missing in .env file.');
        }

        Log::info('Campay Token Request URL: ' . $this->baseUrl . '/token/');

        $response = Http::withoutVerifying()->post("{$this->baseUrl}/token/", [
            'username' => $this->username,
            'password' => $this->password
        ]);

        if (!$response->successful()) {
            throw new \Exception('Failed to get Campay Token: ' . $response->body());
        }

        $json = $response->json();

        if (!isset($json['token'])) {
            throw new \Exception('Campay returned success but no token: ' . $response->body());
        }

        $this->token = $json['token'];
        return $this->token;
    }

    public function collect(array $data)
    {
        $token = $this->getToken();

        // Campay requires the token in the header as: "Authorization: Token <your_token>"
        // NOTE: Some versions of Campay use 'Token' instead of 'Bearer'.
        // Laravel's withToken() uses 'Bearer' by default. We must construct the header manually!

        $response = Http::withoutVerifying()
            ->withHeaders([
                'Authorization' => 'Token ' . $token, // <-- CRITICAL FIX: Campay uses "Token" not "Bearer"
                'Content-Type' => 'application/json',
            ])
            ->post("{$this->baseUrl}/collect/", $data);

        if (!$response->successful()) {
            throw new \Exception('Campay Collect Error (Status ' . $response->status() . '): ' . $response->body());
        }

        return $response->json();
    }

    public function checkTransaction($reference)
    {
        $token = $this->getToken();

        $response = Http::withoutVerifying()
            ->withHeaders([
                'Authorization' => 'Token ' . $token,
                'Content-Type' => 'application/json',
            ])
            ->get("{$this->baseUrl}/transaction/{$reference}/");

        return $response->json();
    }
}
