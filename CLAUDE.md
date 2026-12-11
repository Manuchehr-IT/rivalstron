# Rivalstron

Магазин красок: backend + два независимых frontend-приложения — админка и публичный сайт магазина (без личного кабинета).

## Бизнес-домен

TBD — ждём ТЗ. Ниже описана только техническая структура проекта; предметная область (товары, категории, заказы и т.п.) будет добавлена отдельно.

## Разделы

| Приложение | Назначение | Аутентификация |
|---|---|---|
| `frontend/admin` | Админка: управление сотрудниками/товарами/заказами | Да (JWT, access+refresh) |
| `frontend/shop` | Публичный сайт магазина, каталог, оформление заказа | Нет (без ЛК) |
| `backend` | Единый API для обоих фронтендов | — |

## Стек

- **Backend**: FastAPI + SQLAlchemy 2.0 async + PostgreSQL, Alembic — миграции, Redis, PyJWT (access + refresh токены), Pydantic v2, Ruff, import-linter (DDD layer contracts)
- **Frontend** (оба приложения): Vite + React 19 + TypeScript + Tailwind v4 + shadcn (`radix-nova`) + TanStack Query + react-router-dom + react-hook-form/zod. `frontend/admin` дополнительно использует TanStack Table для списков/data-table.

## Архитектура backend (DDD, слои)

```
backend/src/
├── core/           # Чистые утилиты без зависимостей (errors, sorting, text, sentinels, config)
├── domain/         # Сущности, VO, исключения, нет зависимостей на внешние слои
├── application/    # Use cases, команды, запросы, DTO — зависит от domain + infrastructure
├── infrastructure/ # SQLAlchemy репозитории, UoW, маперы, JWT, HTTP-клиент, Redis
└── api/            # FastAPI роутеры, schemas, dependencies, mappers
```

### Контракты import-linter
- `domain` — нулевые зависимости на внешние слои
- `core` — нет зависимостей на domain/application/infrastructure/api
- Слои: `api → application → infrastructure → domain`

## Ключевые паттерны

- **UnitOfWork** — `async with self.uow:` автокоммит/роллбек через `__aexit__`
- **Repository** — один на агрегат-рут
- **CQRS-style** — разделение `Command`/`Query` объектов в application слое
- **UNSET sentinel** — для partial update (`src/core/sentinels.py`)
- **Mapper классы** — `to_domain`, `to_model`, `to_dto` без бизнес-логики
- **Exception handlers** — маппинг доменных ошибок в HTTP через `ERROR_STATUS_MAP` + MRO
- **HTTP-клиент** (`src/infrastructure/external/http/`) — обёртка над `httpx.AsyncClient` для будущих внешних интеграций; сейчас не используется ни одним use case, оставлена как готовая инфраструктура

## Что уже реализовано (скелет из шаблона `cashboxes`)

- Аутентификация: `POST /v1/auth/login`, `POST /v1/auth/refresh`
- Пользователи (сотрудники/админы): CRUD + `GET /v1/users/me` — см. `src/api/v1/user/`
- Роль `is_admin` на `User`, без доменной модели прав доступа к сущностям (в cashboxes это был `UserObject` — вырезан вместе с доменом объектов/1С, который специфичен для того проекта)

Всё, что касается каталога товаров, категорий, заказов, корзины и т.п. — TBD, будет проектироваться по отдельному ТЗ поверх этого скелета (домен добавляется как новый bounded context: `domain/<entity>/`, `application/<entity>/`, `infrastructure/database/{models,mappers,repositories}/<entity>.py`, `api/v1/<entity>/`, по аналогии с тем, как был устроен `user`).

## Роутер-архитектура

Правило: **один файл `endpoints.py` = один `APIRouter()` = один уровень доступа**,
объявленный на самом роутере (`dependencies=[Depends(require_...)]`), а не построчно на
каждом эндпоинте и не через `include_router(..., dependencies=...)`. Каждый `endpoints.py`
владеет полным URL-префиксом. `router.py` на любом уровне — чистый агрегатор: без prefix,
без `dependencies=[...]`.

Если внутри модуля есть эндпоинт с ДРУГИМ уровнем доступа — не добавляем второй роутер
или per-endpoint override в тот же файл, а выносим его в отдельный `endpoints.py`-файл
(или подпакет, если у него ещё и свои schemas/mappers/dependencies). Пример — `user/me.py`:
`/me` доступен любому аутентифицированному пользователю, а не только админам, поэтому это
отдельный файл рядом с `user/endpoints.py`, а не эндпоинт внутри него.

```
api/v1/router.py          prefix="/v1", агрегатор
├── auth/endpoints.py     prefix="/auth"   deps=[]                    (публичный)
└── user/router.py        агрегатор
    ├── me.py              prefix="/users"  deps=[require_user]        → GET /me
    │                      (включается первым — иначе /{user_id} перехватит /me)
    └── endpoints.py       prefix="/users"  deps=[require_admin_role]  → CRUD пользователей
```

Если конкретному эндпоинту внутри роутера нужен сам объект пользователя (не только проверка
доступа) — например, `actor_id` для мутирующих операций — он берёт его явным параметром
(`current_user: User = Depends(get_current_user)`), а не заново дублирует
`require_admin_role`; FastAPI кеширует зависимости в рамках запроса.

## Соглашения

- Форматирование: **табы**, строка до 120 символов (Ruff)
- Типы: PEP 585 (`list[X]`), PEP 604 (`X | Y`), PEP 695 не используется (TypeVar экспортируется между модулями)
- StrEnum вместо `class X(str, Enum)` (UP042)
- Комментарии только когда WHY неочевиден
- Bulk INSERT через `session.execute(insert(Model).on_conflict_do_nothing(), [dicts])` (PostgreSQL dialect)
- `SortColumns = dict[str, InstrumentedAttribute[Any] | ColumnElement[Any]]` — для сортировки в репозиториях

## Frontend

Оба приложения (`frontend/admin`, `frontend/shop`) используют одинаковый набор инструментов
(Vite, Tailwind v4, shadcn `radix-nova`, alias `@` → `src`), но это два независимых
Node-проекта со своими `package.json`/`node_modules` — общих npm-пакетов между ними нет.
Если в будущем понадобится шарить UI-кит между админкой и сайтом, стоит вынести общие
shadcn-компоненты в отдельный workspace-пакет — пока не сделано (YAGNI, нет второго
потребителя одинаковых компонентов).

- `frontend/admin` — защищённая роутами админка (`ProtectedRoute`/`PublicRoute`, JWT в `lib/auth.ts`), список сотрудников как единственный готовый раздел, сайдбар/лэйаут/data-table переиспользуемы для будущих сущностей.
- `frontend/shop` — публичный сайт без аутентификации, сейчас только страница-заглушка.

## Инфраструктура / docker-compose

- Сервисы: `postgres`, `redis`, `backend`, `admin`, `shop`
- Traefik-лейблы используют `Host(...)` с переменной `${DOMAIN}` (задаётся в `.env`, сейчас `rivalstron.com`) — сам Traefik живёт вне этого compose-проекта (общий reverse-proxy на хосте)
- `docker-compose.override.yml` — локальная разработка (порты, volumes, hot-reload), в `.gitignore`, у каждого разработчика свой
