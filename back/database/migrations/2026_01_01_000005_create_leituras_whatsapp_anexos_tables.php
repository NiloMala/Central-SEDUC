<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('leituras', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('aviso_id')->constrained('avisos')->cascadeOnDelete();
            $table->dateTime('lido_em');
            $table->timestamps();
            $table->unique(['user_id', 'aviso_id']);
        });

        Schema::create('whatsapp_envios', function (Blueprint $table) {
            $table->id();
            $table->text('mensagem');
            $table->foreignId('grupo_id')->nullable()->constrained('grupos')->nullOnDelete();
            $table->dateTime('data_hora')->nullable();
            $table->enum('status', ['pendente', 'enviado', 'erro'])->default('pendente');
            $table->json('resposta_api')->nullable();
            $table->morphs('enviavel');
            $table->timestamps();
        });

        Schema::create('anexos', function (Blueprint $table) {
            $table->id();
            $table->string('nome_original');
            $table->string('caminho');
            $table->string('tipo');
            $table->unsignedBigInteger('tamanho')->default(0);
            $table->morphs('anexavel');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('anexos');
        Schema::dropIfExists('whatsapp_envios');
        Schema::dropIfExists('leituras');
    }
};
