# Filmboxd

Single-page web application for tracking, rating and reviewing movies, with custom user lists.
University project for IT 2001 Web Programming.

## Tech stack
- Frontend: HTML, CSS, JavaScript, Bootstrap 5 (SPA)
- Backend: PHP, FlightPHP (REST API), PDO
- Database: MySQL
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

All entity tables use soft delete through a `status` column, so removing a record
keeps the related data intact.

## Roles
- **admin**: manages the movie catalog and users
- **member**: rates and reviews movies, creates personal lists

## Running locally

Requires Docker.

1. Copy the environment template and fill in the passwords:
```bash
   cp .env.example .env
```
2. Start the containers:
```bash
   docker compose up -d
```
3. Open the application:
   - Frontend: http://localhost:8080/frontend/
   - Backend API: http://localhost:8080/backend/
   - phpMyAdmin: http://localhost:8081

The database schema is loaded automatically on first start. If you change `.env`
or `schema.sql`, reset the volume (this deletes all data):

```bash
docker compose down -v
docker compose up -d
```

## API documentation
TBD (Swagger, Milestone 3)

## Live demo
TBD (Milestone 5)