<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Leitura extends Model
{
    protected $table = 'leituras';

    protected $fillable = ['user_id', 'aviso_id', 'lido_em'];

    protected $casts = ['lido_em' => 'datetime'];
}
