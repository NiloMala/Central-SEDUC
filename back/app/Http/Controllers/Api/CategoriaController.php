<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Categoria;
use Illuminate\Http\Request;

class CategoriaController extends Controller
{
    public function index()
    {
        return Categoria::orderBy('nome')->get();
    }

    public function store(Request $request)
    {
        $this->authorizeAdmin($request);
        return Categoria::create($request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'cor' => ['nullable', 'string', 'max:30'],
            'tipo' => ['nullable', 'in:aviso,evento,ambos'],
        ]));
    }

    public function update(Request $request, Categoria $categoria)
    {
        $this->authorizeAdmin($request);
        $categoria->update($request->validate([
            'nome' => ['required', 'string', 'max:255'],
            'cor' => ['nullable', 'string', 'max:30'],
            'tipo' => ['nullable', 'in:aviso,evento,ambos'],
        ]));
        return $categoria;
    }

    public function destroy(Request $request, Categoria $categoria)
    {
        $this->authorizeAdmin($request);
        $categoria->delete();
        return response()->noContent();
    }

    private function authorizeAdmin(Request $request): void
    {
        abort_unless($request->user()->role === 'admin', 403);
    }
}
