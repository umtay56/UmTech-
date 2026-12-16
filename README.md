# UmTech – Samsung Spare Parts & Accessories Shop

UmTech is an e-commerce web application for Samsung Galaxy spare parts (screens, batteries,
back covers, frames) and accessories (chargers, cables, cases, screen protectors, SmartTags …).
The customer picks a Galaxy model first and then sees only the parts and accessories made for it.

Course project for **Web Design and Programming** (individual project).

## Features

| Course requirement | Where to find it |
|---|---|
| Layered back end (Controller, Service, Repository, Entity, DTO, Security, Exception handling) | `SourceCode/backend/src/main/java/com/umtech/` – one package per layer |
| User and admin security with Firebase | Firebase Authentication (e-mail/password) in the front end; the back end verifies the Firebase ID token and reads the role (`CUSTOMER` / `ADMIN`) from the `users` table |
| Transaction history page | **My orders** (`/orders`): every order with date, status, progress steps, items and total |
| Questions about products, answered by the admin | **Questions** section on each product page, **My questions** page, admin **Messages** tab |
| Admin page | `/admin`: **Overview**, **Add product**, **Products & stock** (change stock, edit, hide, photo), **Messages** (answer questions), **Orders** (change status) |
| UI/UX | Material UI theme in the logo colors, responsive layout (two-column product grid on phones), model finder, filters and sorting, product drawings, favorites, recently viewed, help pages |

Other features:

- **Choose your model:** menu by series and model; a model page lists only compatible products.
- **Listings with options:** one card per product, colors or device models are chosen on the product page.
- **Catalog filters:** category, device, original Samsung or compatible part, price range, in stock only; sorting.
- **Stock safety:** order lines lock the product rows (`SELECT … FOR UPDATE`), prices are always taken from the
  database, and every stock change is written to `stock_movements`. Cancelling an order puts the stock back.
- **Favorites** saved per account, **product photos** uploaded by the admin and stored in PostgreSQL.
- **Payment is simulated:** no card data is asked for or stored.

## Technologies

| Part | Technologies |
|---|---|
| Front end | React 19, Material UI 9, React Router 7, JavaScript, Vite 8, Firebase Web SDK |
| Back end | Java 21, Spring Boot 4.1 (Web, Data JPA, Security, Validation), Firebase Admin SDK, Maven Wrapper |
| Database | PostgreSQL (dump made with PostgreSQL 19) |

## Folder structure

```
UmTech/
├── README.md
├── <report>.pdf
└── SourceCode/
    ├── frontend/    React application (npm install, npm run dev)
    ├── backend/     Spring Boot application (application.properties in src/main/resources)
    └── database/
        ├── ecommdb_backup.dump   pg_dump of the ecommdb database (custom format)
        ├── schema.sql            the 12 tables
        ├── seed_data.sql         categories, 207 Galaxy models, 2,568 products, admin user
        └── start-db.ps1          starts the local PostgreSQL server used during development
```

## Running the project

### 1. Database

Create an empty database and restore the dump (use `pg_restore` 19 or newer):

```
createdb -U postgres ecommdb
pg_restore -U postgres -d ecommdb --no-owner SourceCode/database/ecommdb_backup.dump
```

Alternatively, build it from the SQL files:

```
psql -U postgres -d ecommdb -f SourceCode/database/schema.sql
psql -U postgres -d ecommdb -f SourceCode/database/seed_data.sql
```

Expected content: 14 categories, 207 devices, 2,568 products, 871 listings.

### 2. Back end (port 8080)

```
cd SourceCode/backend
./mvnw spring-boot:run          (Windows: .\mvnw.cmd spring-boot:run)
```

Settings can be changed with environment variables (defaults in `application.properties`):

| Variable | Default |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/ecommdb` |
| `DB_USERNAME` / `DB_PASSWORD` | `postgres` / empty |
| `FIREBASE_CREDENTIALS` | path of the Firebase service account key (JSON) |
| `CORS_ORIGINS` | `http://localhost:5173` |

The Firebase service account key is secret, so it is **not** part of this repository. Without it the
back end still starts and the shop can be browsed, but signing in is disabled.

### 3. Front end (port 5173)

```
cd SourceCode/frontend
npm install
npm run dev
```

Open http://localhost:5173. The back end address can be changed with `VITE_API_URL`.

### Accounts

New accounts created with **Create account** get the `CUSTOMER` role. The admin account is linked to
its Firebase user by `firebase_uid` in the `users` table; its password exists only in Firebase.

### Tests

```
cd SourceCode/backend
./mvnw test
```

20 integration tests run against the `ecommdb` database with Spring Security switched on; every
test is rolled back, so the data does not change.

## Main API endpoints

| Area | Endpoints |
|---|---|
| Catalog (public) | `GET /api/catalog`, `/api/products/{id}`, `/api/products/{id}/image`, `/api/categories`, `/api/devices`, `/api/devices/series` |
| Account | `POST /api/auth/sync`, `GET /api/auth/me` |
| Orders | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/{id}` |
| Questions | `GET/POST /api/products/{id}/questions`, `GET /api/questions/mine` |
| Favorites | `GET /api/favorites`, `GET /api/favorites/ids`, `PUT/DELETE /api/favorites/{productId}` |
| Admin | `/api/admin/summary`, `/api/admin/products` (add, edit, stock, hide, photo, stock movements), `/api/admin/questions` (answer), `/api/admin/orders` (status) |

## Notes

Samsung and Galaxy are trademarks of Samsung Electronics Co., Ltd. UmTech is a student project and is
not affiliated with or endorsed by Samsung.
