<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aviso;
use App\Models\Evento;
use App\Models\WhatsappEnvio;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function __invoke()
    {
        return [
            'avisos_publicados' => Aviso::where('status', 'publicado')->count(),
            'eventos_agendados' => Evento::where('status', 'agendado')->count(),
            'avisos_urgentes_ativos' => Aviso::where('prioridade', 'urgente')
                ->where('status', 'publicado')
                ->where(fn ($query) => $query->whereNull('data_expiracao')->orWhere('data_expiracao', '>=', today()))
                ->count(),
            'proximos_eventos' => Evento::with(['categoria', 'grupos'])
                ->where('inicio', '>=', Carbon::now())
                ->orderBy('inicio')
                ->limit(5)
                ->get(),
            'ultimos_comunicados' => Aviso::with(['categoria', 'grupos'])
                ->where('status', 'publicado')
                ->latest()
                ->limit(5)
                ->get(),
            'whatsapp' => [
                'pendente' => WhatsappEnvio::where('status', 'pendente')->count(),
                'enviado' => WhatsappEnvio::where('status', 'enviado')->count(),
                'erro' => WhatsappEnvio::where('status', 'erro')->count(),
            ],
        ];
    }
}
