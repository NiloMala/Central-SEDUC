<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AvisoController;
use App\Http\Controllers\Api\CategoriaController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EventoController;
use App\Http\Controllers\Api\GrupoController;
use App\Http\Controllers\Api\WhatsappEnvioController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', DashboardController::class);

    Route::apiResource('/categorias', CategoriaController::class);
    Route::apiResource('/grupos', GrupoController::class);

    Route::apiResource('/avisos', AvisoController::class);
    Route::post('/avisos/{aviso}/enviar-agora', [AvisoController::class, 'enviarAgora']);
    Route::post('/avisos/{aviso}/confirmar-leitura', [AvisoController::class, 'confirmarLeitura']);

    Route::apiResource('/eventos', EventoController::class);
    Route::post('/eventos/{evento}/cancelar', [EventoController::class, 'cancelar']);

    Route::get('/whatsapp-envios', [WhatsappEnvioController::class, 'index']);
    Route::post('/whatsapp-envios/{whatsappEnvio}/reenviar', [WhatsappEnvioController::class, 'reenviar']);
});
