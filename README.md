# Журнал работ

Веб-приложение для учёта выполненных работ на строительном объекте: прораб фиксирует дату, вид работ, объём, единицу измерения и исполнителя.

**Функциональность:** список записей, фильтрация и сортировка по дате, CRUD, справочник видов работ (выбор в форме).

## Структура проекта

```
malevin/
├── frontend/          # клиент: React + TypeScript + Vite
├── backend/           # API и БД: Express + Prisma
├── docker-compose.yml # PostgreSQL
└── README.md
```

## Стек

- **Frontend:** React, TypeScript, Vite, TanStack Query, react-hook-form, zod, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript, Prisma, zod
- **БД:** PostgreSQL (docker-compose)

## Требования

- Node.js 20+
- Docker (для PostgreSQL)

## Быстрый старт

### 1. Запустить базу данных

```bash
docker compose up -d
```

PostgreSQL будет доступен на `localhost:5433` (логин/пароль/БД: `journal` / `journal` / `journal`).

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

API: http://localhost:3001

### 3. Frontend

В отдельном терминале:

```bash
cd frontend
npm install
npm run dev
```

Приложение: http://localhost:5173

Запросы к `/api` проксируются на backend (см. `frontend/vite.config.ts`).

## Переменные окружения

Файл `backend/.env.example`:

| Переменная     | Описание                      |
| -------------- | ----------------------------- |
| `DATABASE_URL` | Строка подключения PostgreSQL |
| `PORT`         | Порт API (по умолчанию 3001)  |

## Миграции и seed

Миграции Prisma коммитятся в репозиторий — без них схема БД не воспроизводится.

```bash
cd backend
npx prisma migrate dev    # применить миграции
npm run db:seed           # заполнить справочник видов работ
```

## Модель данных

### WorkType — справочник видов работ

| Поле           | Тип                      |
| -------------- | ------------------------ |
| id             | UUID, PK                 |
| name           | string, required, unique |
| default_unit   | string                   |

### JournalEntry — запись журнала

| Поле           | Тип                       |
| -------------- | ------------------------- |
| id             | UUID, PK                  |
| work_date      | date, required            |
| work_type_id   | FK → work_types, required |
| volume         | decimal > 0               |
| unit           | string, required          |
| executor_name  | string, required          |
| created_at     | timestamp                 |
| updated_at     | timestamp                 |

На таблице `journal_entries` есть индекс по колонке `work_date` (в Prisma: `@@index([workDate])`) — ускоряет фильтрацию и сортировку по дате.

Данные хранятся в PostgreSQL и не теряются при перезапуске приложения.

## API

Базовый URL: `http://localhost:3001/api`

Дата в запросах и ответах — **ISO 8601** (`YYYY-MM-DD`).

### Записи журнала

| Метод  | Путь                   | Описание                           |
| ------ | ---------------------- | ---------------------------------- |
| GET    | `/journal-entries`     | Список с фильтрацией и сортировкой |
| GET    | `/journal-entries/:id` | Одна запись                        |
| POST   | `/journal-entries`     | Создание                           |
| PATCH  | `/journal-entries/:id` | Частичное обновление               |
| DELETE | `/journal-entries/:id` | Удаление (физическое)              |

**Query для списка:**

- `dateFrom` — начало диапазона (`YYYY-MM-DD`)
- `dateTo` — конец диапазона (`YYYY-MM-DD`)
- `sort` — `work_date:asc` или `work_date:desc`

_(При необходимости список может быть расширен пагинацией.)_

**Тело POST/PATCH (пример):**

```json
{
  "work_date": "2026-05-20",
  "work_type_id": "uuid",
  "volume": 24,
  "unit": "м³",
  "executor_name": "Иванов И.И."
}
```

**Валидация:** `work_date`, `work_type_id` (существующий), `volume` > 0, `unit`, `executor_name` (min 2 символа).

**Ошибка валидации (400):**

```json
{
  "errors": [{ "field": "volume", "message": "Volume must be greater than 0" }]
}
```

### Справочник

| Метод | Путь          | Описание           |
| ----- | ------------- | ------------------ |
| GET   | `/work-types` | Список видов работ |
