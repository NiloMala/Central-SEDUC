<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Anexo extends Model
{
    protected $table = 'anexos';

    protected $fillable = ['nome_original', 'caminho', 'tipo', 'tamanho', 'anexavel_type', 'anexavel_id'];

    protected $appends = ['url'];

    public function anexavel()
    {
        return $this->morphTo();
    }

    public function getUrlAttribute()
    {
        return asset('storage/' . $this->caminho);
    }
}
