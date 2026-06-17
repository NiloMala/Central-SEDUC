<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('avisos', function (Blueprint $table) {
            $table->id();
            $table->string('titulo');
            $table->text('descricao');
            $table->foreignId('categoria_id')->nullable()->constrained('categorias')->nullOnDelete();
            $table->date('data_publicacao');
            $table->date('data_expiracao')->nullable();
            $table->enum('prioridade', ['baixa', 'normal', 'alta', 'urgente'])->default('normal');
            $table->enum('status', ['rascunho', 'publicado', 'expirado', 'agendado'])->default('rascunho');
            $table->boolean('leitura_obrigatoria')->default(false);
            $table->boolean('enviar_whatsapp')->default(false);
            $table->boolean('agendar_envio')->default(false);
            $table->dateTime('data_hora_envio')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('aviso_grupos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('aviso_id')->constrained('avisos')->cascadeOnDelete();
            $table->foreignId('grupo_id')->constrained('grupos')->cascadeOnDelete();
            $table->unique(['aviso_id', 'grupo_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aviso_grupos');
        Schema::dropIfExists('avisos');
    }
};
