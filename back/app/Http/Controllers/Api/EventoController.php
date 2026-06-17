<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Evento;
use Illuminate\Http\Request;

class EventoController extends Controller
{
    public function index(Request $request)
    {
        return Evento::with(['categoria', 'grupos', 'anexos'])
            ->when($request->categoria_id, fn ($query, $value) => $query->where('categoria_id', $value))
            ->when($request->grupo_id, fn ($query, $value) => $query->whereHas('grupos', fn ($groups) => $groups->where('grupos.id', $value)))
            ->when($request->data, fn ($query, $value) => $query->whereDate('inicio', $value))
            ->orderBy('inicio')
            ->get();
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);
        $data = $request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'descricao' => ['required', 'string'],
            'local' => ['required', 'string', 'max:255'],
            'data_inicial' => ['required', 'date'],
            'hora_inicial' => ['required'],
            'data_final' => ['required', 'date'],
            'hora_final' => ['required'],
            'responsavel' => ['required', 'string', 'max:255'],
            'categoria_id' => ['required', 'exists:categorias,id'],
            'status' => ['required', 'in:agendado,em_andamento,finalizado,cancelado'],
            'enviar_lembrete_whatsapp' => ['nullable', 'boolean'],
            'lembretes' => ['array'],
            'grupo_ids' => ['array'],
            'grupo_ids.*' => ['exists:grupos,id'],
            'anexo' => ['nullable', 'file', 'mimes:pdf,png,jpg,jpeg,doc,docx', 'max:10240'],
        ]);

        $evento = Evento::create([
            'nome' => $data['nome'],
            'descricao' => $data['descricao'],
            'local' => $data['local'],
            'inicio' => "{$data['data_inicial']} {$data['hora_inicial']}",
            'fim' => "{$data['data_final']} {$data['hora_final']}",
            'responsavel' => $data['responsavel'],
            'categoria_id' => $data['categoria_id'],
            'status' => $data['status'],
            'enviar_lembrete_whatsapp' => $request->boolean('enviar_lembrete_whatsapp'),
            'lembretes' => $request->input('lembretes', []),
            'created_by' => $request->user()->id,
        ]);

        $evento->grupos()->sync($request->input('grupo_ids', []));
        $this->storeAttachment($request, $evento);

        return $evento->load(['categoria', 'grupos', 'anexos']);
    }

    public function update(Request $request, Evento $evento)
    {
        $this->authorizeAdmin($request);
        $evento->update($request->all());
        $evento->grupos()->sync($request->input('grupo_ids', []));
        $this->storeAttachment($request, $evento);
        return $evento->load(['categoria', 'grupos', 'anexos']);
    }

    public function destroy(Request $request, Evento $evento)
    {
        $this->authorizeAdmin($request);
        $evento->delete();
        return response()->noContent();
    }

    public function cancelar(Request $request, Evento $evento)
    {
        $this->authorizeAdmin($request);
        $evento->update(['status' => 'cancelado']);
        return $evento->load(['categoria', 'grupos', 'anexos']);
    }

    private function storeAttachment(Request $request, Evento $evento): void
    {
        if (! $request->hasFile('anexo')) {
            return;
        }

        $file = $request->file('anexo');
        $path = $file->store('anexos/eventos', 'public');

        $evento->anexos()->create([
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
