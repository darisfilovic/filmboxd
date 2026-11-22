# Filmboxd

Single-page web application for tracking, rating and reviewing movies, with custom user lists.
University project for IT 2001 Web Programming.

## Tech stack
- Frontend: HTML, CSS, JavaScript, Bootstrap 5 (SPA)
- Backend: PHP, FlightPHP (REST API), PDO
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

The database schema and sample data are loaded automatically on first start

Soft delete (a `status` column with `active` / `deleted`) is used on `users`, `movies`, `genres`, `reviews`, `lists` and `list_items`, so removing a record keeps the related data intact. The link tables `movie_genres` and `favourites` are deleted permanently.

A user can review a movie only once (rating 1–5) and can add a movie to favourites or to a list only once.
## Roles
- **admin**: manages the movie catalog and users
- **member**: rates and reviews movies, creates personal lists

### Test accounts

| Role | Username | Email | Password |
|---|---|---|---|
| admin | admin | admin@filmboxd.com | admin123 |
| member | sakib | sakib@filmboxd.com | member123 |
| member | mehmed | mehmed@filmboxd.com | member123 |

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
   In the same file set `tmdb.read_token` to your TMDB API Read Access Token (free account at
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
Deleted records are restored with `PATCH /{resource}/{id}/restore`. Authentication (JWT) and
role checks are added in Milestone 4.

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