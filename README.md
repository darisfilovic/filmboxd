# Filmboxd

Single-page web application for tracking, rating and reviewing movies, with custom user lists.
University project for IT 2001 Web Programming.

![Filmboxd home page](docs/screenshots/home.jpg)

## Tech stack
- Frontend: HTML, CSS, JavaScript, jQuery, Bootstrap 5 (SPA)
- Backend: PHP 8.3, FlightPHP (REST API), PDO, JWT authentication (firebase/php-jwt)
- Database: MySQL 8.4
- External API: TMDB

## Database

![ERD](database/erd.png)

Full schema: [`database/schema.sql`](database/schema.sql)

| Entity | Description |
|---|---|
| users | accounts with roles (admin, member) |
| movies | the movie catalog, linked to TMDB through `tmdb_id` |
| genres | movie genres |
| movie_genres | many-to-many link between movies and genres |
| reviews | a user's rating and comment for one movie |
| lists | movie lists created by users |
| list_items | the movies inside a list |
| favourites | up to 4 favourite movies shown on a user's profile (limit enforced in the service layer) |

Soft delete (a `status` column with `active` / `deleted`) is used on `users`, `movies`, `genres`, `reviews`, `lists` and `list_items`, so removing a record keeps the related data intact. The link tables `movie_genres` and `favourites` are deleted permanently.

A user can review a movie only once (rating 1–5) and can add a movie to favourites or to a list only once.

## Roles

| Action | Guest | Member | Admin |
|---|---|---|---|
| Browse movies, genres and a movie's reviews | yes | yes | yes |
| Write reviews, create lists, add favourites | no | yes | yes |
| Edit own reviews and lists | no | yes | yes |
| Delete own reviews and lists | no | yes | yes, also other users' |
| See private lists | no | only own | all |
| Add, edit and delete movies, genres and movie genres; use TMDB | no | no | yes |
| Manage users, restore deleted records | no | no | yes |

New accounts created with registration are always members.

### Test accounts

| Role | Username | Email | Password |
|---|---|---|---|
| admin | admin | admin@filmboxd.com | admin123 |
| member | sakib | sakib@filmboxd.com | member123 |
| member | mehmed | mehmed@filmboxd.com | member123 |

Other members with sample data (password `member123`): amina, lejla, tarik, emina, kenan
(`<name>@filmboxd.com`).

The sample data (`database/seed.sql`) contains 150 movies with posters, backdrops, taglines and
descriptions from TMDB, 16 genres, 73 reviews, 10 lists (one private) and 4 favourites per user.

## Frontend

The frontend is a single-page application (spapp router): every view is an HTML file in
`frontend/views/` with a controller in `frontend/js/views/`, and all AJAX calls go through the
services in `frontend/js/services/` and one REST client (`frontend/js/rest-client.js`), which sends
the JWT with every request.

### Screenshots

| | |
|---|---|
| ![Home page for a member: recently added films, popular lists and recent reviews](docs/screenshots/home-member.jpg) | ![Movie page with backdrop, poster, rating histogram, favourite and list buttons](docs/screenshots/movie.jpg) |
| **Home (member):** recently added films, popular lists, recent reviews | **Movie:** details, ratings histogram, favourites, add to a list |
| ![Lists page with the member's lists and public lists of others](docs/screenshots/lists.jpg) | ![Profile with avatar, favourite films, lists and reviews](docs/screenshots/profile.jpg) |
| **Lists:** own lists and public lists of other members | **Profile:** favourite films, lists and reviews |
| ![Admin panel with the films table](docs/screenshots/admin.jpg) | ![Admin adding a film with TMDB search results](docs/screenshots/admin-tmdb.jpg) |
| **Admin:** manage films, genres, users and reviews | **Admin + TMDB:** search TMDB and fill in a new film |

### Views

| View | Who | What it does |
|---|---|---|
| Home | everyone | the 6 newest movies, new releases and classics; guests also see a sign-up box; members see "Welcome back", popular lists and the newest reviews |
| Films | everyone | all movies, search by title, filter by genre (also from the navbar search) |
| Movie | everyone | details, genres, reviews, average rating and rating histogram; members write, edit and delete their review, add or remove the movie from favourites and add it to one of their lists |
| Sign in / Create account | guests | login and registration |
| Lists | members | own lists and public lists of others, create and delete lists |
| List | members | movies in a list; the owner renames it, changes visibility and removes movies |
| Profile | members | favourite movies (remove), own lists, own reviews, number of reviews and lists |
| Admin | admin | movies (add with TMDB search that shows posters and marks films already in the catalog, edit, genres, delete, restore), genres, users (role, delete, restore), reviews (delete, restore) |

The layout is responsive (Bootstrap grid, collapsing navbar) and was checked at phone width
(390 px); on small screens the admin tables hide the less important columns.

Errors: `401` logs the user out and opens the login view, `403` shows "You do not have permission",
`400` shows the message from the API, and an unreachable server shows "Cannot reach the server".

## Running locally

Requires Docker.

1. Copy the environment template and fill in the passwords:
```bash
   cp .env.example .env
```
2. Copy the backend configuration template and use the same database password as in `.env`:
```bash
   cp backend/config/config.example.php backend/config/config.php
```
   In the same file set `jwt.secret` to a long random string, for example the output of:
```bash
   openssl rand -base64 48
```
   Login does not work without it. `jwt.expires_in` is the token lifetime in seconds (default 3600).

   Also set `tmdb.read_token` to your TMDB API Read Access Token (free account at
   https://www.themoviedb.org, Settings, API). Without it the application works, but the TMDB
   endpoints answer with a 503 message.
3. Start the containers:
```bash
   docker compose up -d
```
4. Open the application:
   - Frontend: http://localhost:8080/frontend/
   - Backend API: http://localhost:8080/backend/
   - phpMyAdmin: http://localhost:8081

The database schema and sample data are loaded automatically on first start. If you change `.env`,
`schema.sql` or `seed.sql`, reset the volume (this deletes all data):

```bash
docker compose down -v
docker compose up -d
```

## API documentation

Swagger UI: http://localhost:8080/backend/swagger.html (needs an internet connection, the Swagger
UI files are loaded from a CDN). The API is described in [`backend/openapi.json`](backend/openapi.json)
(OpenAPI 3) and covers all endpoints.

The API has CRUD endpoints for every entity: `/movies`, `/genres`, `/reviews`, `/lists`,
`/list-items`, `/favourites`, `/users` and `/movie-genres`, plus `/tmdb/search` and `/tmdb/movies/{id}`.
Deleted records are restored with `PATCH /{resource}/{id}/restore`.

## Authentication

1. Log in with `POST /auth/login` (new members register with `POST /auth/register`):
```bash
curl -X POST http://localhost:8080/backend/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sakib@filmboxd.com","password":"member123"}'
```
   The response contains a `token` (JWT) and the `user`.
2. Send the token with every request:
```bash
curl http://localhost:8080/backend/reviews -H "Authorization: Bearer <token>"
```
   In Swagger UI, click **Authorize** and paste the token.

Status codes: `401` when the token is missing, invalid or expired (log in again), `403` when the
user's role or ownership does not allow the action. The user is loaded from the database on every
request, so a deleted user or a changed role takes effect immediately.

## Logging

Logs are written to `backend/logs/` (not committed):
- `info.log`: every request, plus logins, registrations and TMDB calls
- `error.log`: 401 and 403 responses with the reason, server errors (500) with details, and TMDB failures

```
[2026-12-20 01:37:12] INFO GET /reviews 200 user=2 role=member 18ms
[2026-12-20 01:37:15] ERROR GET /users 403 user=2 role=member Forbidden
```

Passwords, tokens and request bodies are never logged. The client never sees error details; a
server error returns only `{"error": "Internal server error"}`.

## External API (TMDB)

[The Movie Database (TMDB)](https://www.themoviedb.org) is used to fill in movie details, so an admin
does not have to type them by hand.

- `GET /tmdb/search?q=inception` returns up to 10 matching movies (title, year, poster, description).
- `GET /tmdb/movies/{tmdbId}` returns the details of one movie (director, tagline, poster, backdrop,
  description) in the same shape as the `movies` table, ready to be saved with `POST /movies`.
  `tmdb_id` is unique, so the same movie cannot be added twice.

Calls have a timeout (3 s connect, 5 s total). If TMDB is unavailable, the API answers `503` with
a friendly message and the rest of the application keeps working. The access token is stored in
`backend/config/config.php`, which is not committed.

## Live demo
TBD (Milestone 5)