<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Aviso extends Model
{
    protected $table = 'avisos';

    protected $fillable = [
        'titulo',
        'descricao',
        'categoria_id',
        'data_publicacao',
        'data_expiracao',
        'prioridade',
        'status',
        'leitura_obrigatoria',
        'enviar_whatsapp',
        'agendar_envio',
        'data_hora_envio',
        'created_by',
    ];

    protected $casts = [
        'data_publicacao' => 'date',
        'data_expiracao' => 'date',
        'data_hora_envio' => 'datetime',
        'leitura_obrigatoria' => 'boolean',
        'enviar_whatsapp' => 'boolean',
        'agendar_envio' => 'boolean',
    ];

    public function categoria()
    {
        return $this->belongsTo(Categoria::class);
    }

    public function grupos()
    {
        return $this->belongsToMany(Grupo::class, 'aviso_grupos');
    }

    public function anexos()
    {
        return $this->morphMany(Anexo::class, 'anexavel');
    }
}
