<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Evento extends Model
{
    protected $table = 'eventos';

    protected $fillable = [
        'nome',
        'descricao',
        'local',
        'inicio',
        'fim',
        'responsavel',
        'categoria_id',
        'status',
        'enviar_lembrete_whatsapp',
        'lembretes',
        'created_by',
    ];

    protected $casts = [
        'inicio' => 'datetime',
        'fim' => 'datetime',
        'enviar_lembrete_whatsapp' => 'boolean',
        'lembretes' => 'array',
    ];

    public function categoria()
    {
        return $this->belongsTo(Categoria::class);
    }

    public function grupos()
    {
        return $this->belongsToMany(Grupo::class, 'evento_grupos');
    }

    public function anexos()
    {
        return $this->morphMany(Anexo::class, 'anexavel');
    }
}
