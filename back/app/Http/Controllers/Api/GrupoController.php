<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Grupo;
use Illuminate\Http\Request;

class GrupoController extends Controller
{
    public function index()
    {
        return Grupo::orderBy('nome')->get();
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);
        return Grupo::create($request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'descricao' => ['nullable', 'string'],
            'whatsapp_id' => ['nullable', 'string', 'max:255'],
        ]));
    }

    public function update(Request $request, Grupo $grupo)
    {
        $this->authorizeAdmin($request);
        $grupo->update($request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'descricao' => ['nullable', 'string'],
            'whatsapp_id' => ['nullable', 'string', 'max:255'],
        ]));
        return $grupo;
    }

    public function destroy(Request $request, Grupo $grupo)
    {
        $this->authorizeAdmin($request);
        $grupo->delete();
        return response()->noContent();
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_unless($request->user()->role === 'admin', 403);
    }
}
