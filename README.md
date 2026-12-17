# ITBook — система бронирования аудиторий ИТ ХАБа

Учебная практика: ПМ.05 (08.12–14.12.2026, бэкенд) + ПМ.08 (15.12–21.12.2026, фронтенд).
Студент: Чистяков Фёдор Геннадьевич, группа 9-ВР401.

## Как запустить 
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

## Структура проекта

```
itbook/
├── docker-compose.yml        
├── .env.example              
├── README.md                
├── INFO.md, server/TASK.md   
├── docs/
│   ├── TZ.md                 
│   ├── ARCHITECTURE.md      
│   ├── TESTING.md           
│   └── OPERATION.md         
├── scripts/
│   ├── check.sh              
│   └── provision.sh         
├── server/                   
│   ├── migrations/           
│   ├── seed/seed.js          
│   ├── tests/                
│   └── src/
│       ├── app.js           
│       ├── server.js        
│       ├── modules/auth/     
│       ├── modules/rooms/    
│       ├── modules/bookings/ 
│       └── shared/           
└── client/                   
    ├── Dockerfile, nginx.conf, vite.config.js   
    ├── public/favicon.svg    
    └── src/
        ├── index.css         
        ├── main.jsx, App.jsx 
        ├── store/auth.js     
        ├── api/              
        ├── components/       
        └── pages/            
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
