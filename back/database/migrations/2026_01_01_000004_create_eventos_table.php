<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('eventos', function (Blueprint $table) {
            $table->id();
            $table->string('nome');
            $table->text('descricao');
            $table->string('local');
            $table->dateTime('inicio');
            $table->dateTime('fim');
            $table->string('responsavel');
            $table->foreignId('categoria_id')->nullable()->constrained('categorias')->nullOnDelete();
            $table->enum('status', ['agendado', 'em_andamento', 'finalizado', 'cancelado'])->default('agendado');
            $table->boolean('enviar_lembrete_whatsapp')->default(false);
            $table->json('lembretes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('evento_grupos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('evento_id')->constrained('eventos')->cascadeOnDelete();
            $table->foreignId('grupo_id')->constrained('grupos')->cascadeOnDelete();
            $table->unique(['evento_id', 'grupo_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('evento_grupos');
        Schema::dropIfExists('eventos');
    }
};
