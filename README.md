# GarliqueDemo

Garlique Demo — production-friendly демо-сайт бренда ферментированного черного чеснока. Проект собран как Vite/React SPA с локальными ассетами, готовой Docker-сборкой и конфигурацией reverse proxy для публикации на `demo.spotoris.ru`.

## Overview

Сайт включает:

- главную витрину с hero-блоком на основе локального изображения `чеснок.png`
- каталог продуктов
- клиентский кабинет
- демо admin/dashboard интерфейсы

Проект не использует backend и работает как фронтенд-демо на mock-данных.

## Stack

- React 19
- TypeScript
- Vite 6
- Framer Motion
- Lucide React
- Docker
- Nginx

## Архитектура

- `components/` — UI и экранные блоки
- `context/` — state layer и mock domain data
- `deploy/` — server/container deployment configs
- `dist/` — production build, генерируется на этапе сборки

Документация по слоям:

- [components/README.md](</Users/nikita/Desktop/garlique (3)/components/README.md>)
- [context/README.md](</Users/nikita/Desktop/garlique (3)/context/README.md>)
- [deploy/README.md](</Users/nikita/Desktop/garlique (3)/deploy/README.md>)

## Локальный запуск

Требования:

- Node.js 20+
- npm 10+

Команды:

```bash
npm install
npm run dev
```

Локальный dev server по умолчанию поднимается на `http://localhost:3000`.

## Production build

```bash
npm run build
```

## Проверки

```bash
npm run lint
npm run build
```

## Запуск через Docker

```bash
docker compose up -d --build
```

После старта контейнер слушает только `127.0.0.1:8080` на хосте. Внешний трафик должен идти через nginx.

## Nginx proxy

Готовый конфиг для хостового nginx:

- [deploy/nginx/demo.spotoris.ru.conf](</Users/nikita/Desktop/garlique (3)/deploy/nginx/demo.spotoris.ru.conf>)

Он проксирует `https://demo.spotoris.ru` на локальный контейнер `127.0.0.1:8080` и рассчитан на сервер, где уже есть wildcard TLS-сертификат для `*.spotoris.ru`.

## Env variables

Секреты для демо не требуются. Переменная `GEMINI_API_KEY` больше не нужна для текущего runtime-сценария.

## Статус готовности

Готово для демо-развертывания на сервере с установленными Docker, nginx и wildcard TLS для `*.spotoris.ru`.

## Известные ограничения

- state хранится только в памяти браузера
- нет backend API, базы данных и реальной авторизации
- TLS и CI/CD не настроены в этом репозитории

## Roadmap

- перевести mock state на backend API
- добавить HTTPS-конфигурацию и выпуск сертификатов
- вынести deployment в CI/CD pipeline
