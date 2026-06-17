<?php

namespace Database\Seeders;

use App\Models\Categoria;
use App\Models\Grupo;
use Illuminate\Database\Seeder;

class CentralSeducSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['Diretores', 'Vice-diretores', 'Coordenadores', 'Secretarios escolares', 'Supervisores', 'Alimentacao escolar', 'Transporte', 'Manutencao', 'Equipe interna da secretaria'] as $nome) {
            Grupo::firstOrCreate(['nome' => $nome]);
        }

        foreach (['Administrativo', 'Pedagogico', 'Urgente', 'Formacao', 'Infraestrutura'] as $nome) {
            Categoria::firstOrCreate(['nome' => $nome], ['tipo' => 'ambos']);
        }
    }
}
