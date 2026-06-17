<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;

class EvolutionApiService
{
    public function sendGroupMessage(string $groupId, string $message): array
    {
        $baseUrl = rtrim(config('services.evolution.url'), '/');
        $instance = config('services.evolution.instance');

        $response = Http::withHeaders([
            'apikey' => config('services.evolution.key'),
        ])->post("{$baseUrl}/message/sendText/{$instance}", [
            'number' => $groupId,
            'text' => $message,
        ]);

        return [
            'ok' => $response->successful(),
            'status' => $response->status(),
            'body' => $response->json(),
        ];
    }
}
