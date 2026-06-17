# Central SEDUC API

Base Laravel API para avisos, eventos internos, grupos, categorias, leituras e envios via Evolution API.

## Como usar

1. Crie um projeto Laravel API.
2. Copie os arquivos desta pasta para os caminhos equivalentes do projeto Laravel.
3. Configure `.env` com MariaDB e Evolution API.
4. Rode `php artisan migrate --seed`.
5. Aponte o frontend para `VITE_API_BASE_URL=http://127.0.0.1:8000/api`.

## Variaveis

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=central_seduc
DB_USERNAME=root
DB_PASSWORD=

EVOLUTION_API_URL=http://127.0.0.1:8080
EVOLUTION_API_KEY=
EVOLUTION_INSTANCE=central-seduc
```

Use Laravel Sanctum para autenticar as rotas protegidas por `auth:sanctum`.
O model `User` precisa permitir o campo `role` com valores `admin` ou `internal`.
