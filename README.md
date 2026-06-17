# Central SEDUC

Sistema web responsivo para comunicados internos da Secretaria de Educacao, focado em avisos e eventos.

## Frontend

Stack: React, TypeScript e Vite.

```bash
npm install
npm run dev
npm run build
```

URL local padrao:

```text
http://127.0.0.1:5173
```

Configure a API com:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

## Backend

A pasta `back` contem a base para um projeto Laravel API com:

- migrations MariaDB
- models
- controllers
- rotas API
- seed de grupos e categorias
- servico Evolution API

Copie os arquivos para um projeto Laravel com Sanctum instalado e rode:

```bash
php artisan migrate --seed
```

## Observacao

O frontend nao usa lista fixa de avisos ou eventos. Ele consome a API Laravel e mostra estados de carregamento, erro e vazio quando ainda nao houver dados.
