<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\WhatsappEnvio;
use App\Services\EvolutionApiService;
use Illuminate\Http\Request;

class WhatsappEnvioController extends Controller
{
    public function index()
    {
        return WhatsappEnvio::with('grupo')->latest()->get();
    }

    public function reenviar(Request $request, WhatsappEnvio $whatsappEnvio, EvolutionApiService $evolution)
    {
        abort_unless($request->user()->role === 'admin', 403);

        $grupo = $whatsappEnvio->grupo;
        $resposta = $grupo?->whatsapp_id
            ? $evolution->sendGroupMessage($grupo->whatsapp_id, $whatsappEnvio->mensagem)
            : ['ok' => false, 'body' => ['message' => 'Grupo sem whatsapp_id']];

        $whatsappEnvio->update([
            'data_hora' => now(),
            'status' => $resposta['ok'] ? 'enviado' : 'erro',
            'resposta_api' => $resposta,
        ]);

        return $whatsappEnvio->load('grupo');
    }
}
