# ITBook — система бронирования аудиторий ИТ ХАБа

Учебная практика: ПМ.05 (08.12–14.12.2026, бэкенд) + ПМ.08 (15.12–21.12.2026, фронтенд).
Студент: Чистяков Фёдор Геннадьевич, группа 9-ВР401.

## Как запустить (единственная инструкция — здесь)

```bash
cd itbook
cp .env.example .env
docker compose up -d --build
curl http://localhost:3338/api/health   # {"status":"ok"}
```

- Сайт: **http://localhost:3337**
- API снаружи: **http://localhost:3338**
- Внутри Docker-сети сервер остаётся на `3000` — на нём завязаны nginx-прокси
  клиента и тесты-ворота `scripts/check.sh`, поэтому внутренний порт не меняем.
  Снаружи `3000` убран с лица сайта: compose публикует `3337:80` (клиент)
  и `3338:3000` (API), Vite в dev/preview тоже настроен на `3337`.

Без Docker (dev-режим с горячей перезагрузкой):

```bash
docker compose up -d db server        # только БД и API (API снаружи — 3338)
cd client && npm ci && npm run dev    # http://localhost:3337, /api проксируется на 3338
```

Учётные записи (сид): `admin@ithub.local / admin123`, `user@ithub.local / user123`.
На экране входа есть кнопки «Пользователь» / «Администратор» — подставляют учётки.

## Проверка перед сдачей / на защите

```bash
bash scripts/check.sh                                   # ворота ПМ.05: stage1–stage4
cd client && npm run lint && npm run build              # ворота ПМ.08 (проверено: lint чистый, build ок)
```

Демо-сценарий защиты: вход пользователем → бронь на свободный слот (201) →
повторная бронь того же слота (409) → отмена чужой брони обычным пользователем (403) →
отмена администратором (200) → слот снова свободен.

## Структура проекта

```
itbook/
├── docker-compose.yml        # db (PostgreSQL 16) + server (API) + client (nginx/React)
├── .env.example              # образец окружения (скопировать в .env, сам .env не коммитить)
├── README.md                 # эта инструкция
├── INFO.md, server/TASK.md   # материалы/план преподавателя
├── docs/
│   ├── TZ.md                 # техническое задание (ПМ.05, гл. 1)
│   ├── ARCHITECTURE.md       # архитектура, схема БД, контракт API (гл. 2)
│   ├── TESTING.md            # тест-кейсы (гл. 4)
│   └── OPERATION.md          # инструкция по эксплуатации (установка, бэкап, неисправности)
├── scripts/
│   ├── check.sh              # тесты-ворота stage1–stage4 (вывод — в приложение к отчёту ПМ.05)
│   └── provision.sh          # подготовка чистой машины: docker + .env + запуск + healthcheck
├── server/                   # ПМ.05 — заморожен на неделе 2, логика не менялась
│   ├── migrations/           # 001 users, 002 rooms, 003 bookings (+ частичный уникальный индекс)
│   ├── seed/seed.js          # демо-данные: 8 аудиторий, пользователи admin/user
│   ├── tests/                # stage1–stage4 (helpers.js, тесты этапов)
│   └── src/
│       ├── app.js            # сборка Express, роуты, errorHandler последним
│       ├── server.js         # точка входа (порт 3000 внутри контейнера)
│       ├── modules/auth/     # login/register (JWT, bcrypt) — эталон, не трогался
│       ├── modules/rooms/    # каталог, поиск q/capacity/floor, фото (multer)
│       ├── modules/bookings/ # ядро: слоты 8–19, create/cancel/list (409/403/400)
│       └── shared/           # db (pg pool), middleware auth/upload, validate, errors, migrate
└── client/                   # ПМ.08 — скелет преподавателя (Vite+React+Zustand) + мой дизайн
    ├── Dockerfile, nginx.conf, vite.config.js   # отдача сборки, прокси /api, порт 3337
    ├── public/favicon.svg    # собственный фавикон ITBook вместо стокового Vite
    └── src/
        ├── index.css         # дизайн-система: 671 строка, адаптив ≤1024/≤740, без инлайн-стилей
        ├── main.jsx, App.jsx # роуты: /login, /, /rooms/:id, /my-bookings, /admin/*
        ├── store/auth.js     # Zustand-стор авторизации (логика скелета сохранена)
        ├── api/              # клиент API и useResource
        ├── components/       # Layout (сайдбар/шапка), Bookings, RequireAuth, RequireRole
        └── pages/            # Login, Rooms, RoomSlots, MyBookings, AdminRooms, AdminBookings
```

## Что сделано на неделе 1 (ПМ.05, бэкенд)

- Закрыты все `TODO(день N)`: загрузка фото (multer: `image/jpeg|png|webp`, ≤2 МБ,
  имя файла — `randomUUID`), `requireRole` в middleware, модуль бронирования
  `bookings/service.js` целиком (сетка слотов 8–19, окно «сегодня … +14 дней»,
  запрет прошедших слотов, создание с перехватом `23505` → 409, отмена владельцем
  или админом → 403).
- Поиск и фильтры каталога: `q` (ILIKE по названию/описанию), `capacity` (≥),
  `floor` (=) — только параметризованные запросы, только активные аудитории.
- `scripts/provision.sh` — идемпотентная подготовка чистой системы.
- Документация: `docs/TZ.md`, `ARCHITECTURE.md`, `TESTING.md`, `OPERATION.md`.

Контракт bookings API: `GET /api/rooms/:id/slots?date=` — 12 слотов;
`POST /api/bookings` — 201/400/404/409; `GET /api/bookings/my`, `POST /api/bookings/:id/cancel`,
`GET /api/bookings` (админ). Правила: одна активная бронь на (комната, дата, слот) —
гарантирует частичный уникальный индекс в БД; отмена — статус `cancelled`, комнаты
удаляются мягко (`is_active`).
