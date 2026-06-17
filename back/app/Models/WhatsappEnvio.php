<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WhatsappEnvio extends Model
{
    protected $table = 'whatsapp_envios';

    protected $fillable = [
        'mensagem',
        'grupo_id',
        'data_hora',
        'status',
        'resposta_api',
        'enviavel_type',
        'enviavel_id',
    ];

    protected $casts = [
        'data_hora' => 'datetime',
        'resposta_api' => 'array',
    ];

    public function grupo()
    {
        return $this->belongsTo(Grupo::class);
    }

    public function enviavel()
    {
        return $this->morphTo();
    }
}
