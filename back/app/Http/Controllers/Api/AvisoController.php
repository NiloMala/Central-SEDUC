<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Aviso;
use App\Models\Leitura;
use App\Models\WhatsappEnvio;
use App\Services\EvolutionApiService;
use Illuminate\Http\Request;

class AvisoController extends Controller
{
    public function index(Request $request)
    {
        return Aviso::with(['categoria', 'grupos', 'anexos'])
            ->when($request->busca, fn ($query, $value) => $query->where('titulo', 'like', "%{$value}%"))
            ->when($request->categoria_id, fn ($query, $value) => $query->where('categoria_id', $value))
            ->when($request->prioridade, fn ($query, $value) => $query->where('prioridade', $value))
            ->when($request->data, fn ($query, $value) => $query->whereDate('data_publicacao', $value))
            ->latest()
            ->get();
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);
        $data = $request->validate([
            'titulo' => ['required', 'string', 'max:255'],
            'descricao' => ['required', 'string'],
            'categoria_id' => ['required', 'exists:categorias,id'],
            'data_publicacao' => ['required', 'date'],
            'data_expiracao' => ['nullable', 'date', 'after_or_equal:data_publicacao'],
            'prioridade' => ['required', 'in:baixa,normal,alta,urgente'],
            'status' => ['required', 'in:rascunho,publicado,expirado,agendado'],
            'leitura_obrigatoria' => ['nullable', 'boolean'],
            'enviar_whatsapp' => ['nullable', 'boolean'],
            'agendar_envio' => ['nullable', 'boolean'],
            'data_hora_envio' => ['nullable', 'date'],
            'grupo_ids' => ['array'],
            'grupo_ids.*' => ['exists:grupos,id'],
            'anexo' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg,doc,docx', 'max:10240'],
        ]);

        $aviso = Aviso::create([
            ...$data,
            'created_by' => $request->user()->id,
            'leitura_obrigatoria' => $request->boolean('leitura_obrigatoria'),
            'enviar_whatsapp' => $request->boolean('enviar_whatsapp'),
            'agendar_envio' => $request->boolean('agendar_envio'),
        ]);

        $aviso->grupos()->sync($request->input('grupo_ids', []));
        $this->storeAttachment($request, $aviso);

        return $aviso->load(['categoria', 'grupos', 'anexos']);
    }

    public function update(Request $request, Aviso $aviso)
    {
        $this->authorizeAdmin($request);
        $aviso->update($request->all());
        $aviso->grupos()->sync($request->input('grupo_ids', []));
        $this->storeAttachment($request, $aviso);
        return $aviso->load(['categoria', 'grupos', 'anexos']);
    }

    public function destroy(Request $request, Aviso $aviso)
    {
        $this->authorizeAdmin($request);
        $aviso->delete();
        return response()->noContent();
    }

    public function confirmarLeitura(Request $request, Aviso $aviso)
    {
        Leitura::updateOrCreate(
            ['user_id' => $request->user()->id, 'aviso_id' => $aviso->id],
            ['lido_em' => now()]
        );

        return response()->noContent();
    }

    public function enviarAgora(Request $request, Aviso $aviso, EvolutionApiService $evolution)
    {
        $this->authorizeAdmin($request);
        $envios = collect();

        foreach ($aviso->grupos as $grupo) {
            $envio = WhatsappEnvio::create([
                'mensagem' => "{$aviso->titulo}\n\n{$aviso->descricao}",
                'grupo_id' => $grupo->id,
                'data_hora' => now(),
                'status' => 'pendente',
                'enviavel_type' => Aviso::class,
                'enviavel_id' => $aviso->id,
            ]);

            $resposta = $grupo->whatsapp_id
                ? $evolution->sendGroupMessage($grupo->whatsapp_id, $envio->mensagem)
                : ['ok' => false, 'body' => ['message' => 'Grupo sem whatsapp_id']];

            $envio->update([
                'status' => $resposta['ok'] ? 'enviado' : 'erro',
                'resposta_api' => $resposta,
            ]);

            $envios->push($envio->load('grupo'));
        }

        return $envios;
    }

    private function storeAttachment(Request $request, Aviso $aviso): void
    {
        if (! $request->hasFile('anexo')) {
            return;
        }

        $file = $request->file('anexo');
        $path = $file->store('anexos/avisos', 'public');

        $aviso->anexos()->create([
            'nome_original' => $file->getClientOriginalName(),
            'caminho' => $path,
            'tipo' => $file->getClientMimeType(),
            'tamanho' => $file->getSize(),
        ]);
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_unless($request->user()->role === 'admin', 403);
    }
}
