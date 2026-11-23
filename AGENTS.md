# AGENTS.md

## Project
Filmboxd: a single-page web application for tracking, rating and reviewing movies,
where each user can also create their own movie lists.
Roles: admin (manages the movie catalog and users), member (rates, reviews, creates lists).
Entities: users, movies, genres, movie_genres, reviews, lists, list_items, favourites.

## Technology stack
- Frontend: HTML, CSS, JavaScript, jQuery, Bootstrap 5, single-page application (SPA) - https://github.com/amiletti/spapp
- Backend: PHP 8.3 with FlightPHP (REST API), PDO, MySQL 8.4
- Local environment: Docker (web, db, phpmyadmin), not XAMPP
- External API: TMDB, used to fill in movie details when an admin adds a movie

## Folder structure
- frontend/: css/, js/, views/ (one HTML file per view), assets/
- backend/: routes/, services/, dao/, middleware/, config/, logs/, openapi.json and swagger.html (API documentation)
- database/: schema.sql (tables), seed.sql (sample data)
- docs/: AI_LOG.md and other documentation

## Frontend rules
- Each view is in its own file in frontend/views/. Never put all views in one file.
- Common CSS and JS files are included only once, in index.html.
- Use Bootstrap 5 classes; avoid inline styles and custom CSS where Bootstrap has a class.
- Views never call the backend directly; AJAX calls live in frontend/js/services/.

## Backend rules
- Requests go: route -> middleware -> service -> DAO -> database.
- Only services call DAO classes. Routes never call DAO classes directly.
- DAO classes are the only place that contains SQL.
- All SQL uses PDO prepared statements. Never build SQL by concatenating values.
- Column names in insert and update are validated against a per-DAO allowlist.
- Routes return JSON with correct HTTP status codes (200, 201, 400, 401, 403, 404, 500).
- Error messages shown to the user never contain SQL, file paths or stack traces.
- The PDO connection comes from Database::getConnection() (backend/config/Database.php). It is created once and shared by all DAO classes.
- Every DAO extends BaseDao and passes its table name, column allowlist and soft delete flag to the parent constructor.
- The allowlist contains the columns the DAO may write (including foreign keys such as user_id). It never contains id, status or created_at.
- Tables with a status column use soft delete: delete() sets status to 'deleted' and restore() sets it back to 'active'. Tables without status (favourites, movie_genres) use a real DELETE.
- Boolean values are converted to 0 or 1 in BaseDao before saving.
- DAO classes do not validate business rules and do not hash passwords. Validation and password_hash() belong in the service layer.
- UserDao::getAll() and getById() never return password_hash. Only getByEmail() returns it, and it is used only for login.
- movie_genres has no id column, so getById, update, delete and restore are disabled in MovieGenreDao. Use deleteLink(movieId, genreId).

## Service and route rules
- One service per entity in backend/services/ and one routes file per entity in backend/routes/ (for example MovieService.php and MovieRoutes.php). Each routes file registers its service with Flight::register() and is required in backend/index.php.
- Routes are thin: read the request, call one service method, return JSON. They contain no business rules, no SQL and no try/catch.
- Services validate input and enforce business rules. On update they take only the allowed fields from the request (array_intersect_key), never the whole request body.
- Services never use Flight or HTTP. They signal problems with exceptions:
  - InvalidArgumentException: invalid input or a broken business rule -> 400
  - RuntimeException with code 404: record not found -> 404
  - RuntimeException with code 503: external API unavailable -> 503
  - anything else (PDOException, bugs) -> 500 with the generic message "Internal server error"
- One global error handler (Flight::map('error', ...) in backend/index.php) turns these exceptions into JSON. It must end with Flight::jsonHalt(), because Flight::json() does not send the response when it runs inside the error handler.
- PDOException extends RuntimeException, so check the exception code strictly (=== 404) and never rely on the class alone.
- Database constraint errors are translated in the service with translateDbError(): MySQL error 1062 (duplicate) and 1452 (missing foreign key) become InvalidArgumentException with a friendly message. Other database errors are rethrown.
- Response conventions: GET returns 200 with the record or a list; POST returns 201 with the created record; PUT returns 200 with the updated record; DELETE and restore return 200 with {"message": "..."}. Restore is PATCH /{resource}/{id}/restore. Route id parameters use the regex :[0-9]+.
- Link tables without their own data (list_items, favourites) have no PUT endpoint. The limit of 4 favourites per user is checked in FavouriteService.
- New users always get the member role. UserService hashes the password with password_hash() and no response ever contains password_hash.
- Until Milestone 4 adds JWT, user_id is sent in the request body; in Milestone 4 services must take it from the token instead.
- External API: only TmdbService calls TMDB. The read access token comes from backend/config/config.php (key tmdb.read_token) and is sent in the Authorization header. Every call has a timeout (3 s connect, 5 s total); on failure the service writes the reason to the error log and throws a 503 with a friendly message, so the rest of the application keeps working.
- Every new or changed endpoint must also be added to backend/openapi.json. The Swagger UI page is backend/swagger.html (http://localhost:8080/backend/swagger.html).

## Conventions
- PHP classes: PascalCase (UserService, UserDao). Files are named after the class.
- JavaScript and PHP variables: camelCase. Database tables and columns: snake_case.
- Database tables are plural (users, movies), DAO and service classes singular.
- Braces: class and method opening braces go on a new line; control structures (if, foreach) keep the brace on the same line.

## Rules for AI assistants
- Course requirements and deadlines are in project-requirements.md (not committed).
- Do not add new libraries or frameworks without asking me first.
- Do not change the database schema without asking me first.
- Never put passwords, keys or secrets in code. They belong in backend/config/config.php,
  which is not committed. Update backend/config/config.example.php instead.
- Do not edit files in backend/logs/ or backend/vendor/.
- Do not run git commands that change the repository (add, commit, push, branch). I do that myself.
- I write the application code myself; explain it first and show it in the chat. 
- Make small changes. After each change, list the files you changed and explain
  what each change does, so I can review it.
- Explain new concepts before writing code.