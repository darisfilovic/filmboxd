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
- All AJAX calls go through one REST client (frontend/js/rest-client.js). It adds the header
  Authorization: Bearer <token> to every request and handles errors in one place:
  401 -> remove the token and go to the login view, 403 -> "no permission" message,
  400 -> show the backend's error message.
- The token and the logged-in user are kept in localStorage and removed on logout.
- The UI shows only what the user's role may do (admin links and buttons are hidden for members
  and guests). This is only for convenience: the backend always checks the role again.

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
  - RuntimeException with code 401: missing, invalid or expired token, or wrong login -> 401
  - RuntimeException with code 403: wrong role or not the owner of the record -> 403
  - RuntimeException with code 404: record not found -> 404
  - RuntimeException with code 503: external API unavailable -> 503
  - anything else (PDOException, bugs) -> 500 with the generic message "Internal server error"
- One global error handler (Flight::map('error', ...) in backend/index.php) turns these exceptions into JSON. It must end with Flight::jsonHalt(), because Flight::json() does not send the response when it runs inside the error handler.
- PDOException extends RuntimeException, so check the exception code strictly (=== 404) and never rely on the class alone.
- Database constraint errors are translated in the service with translateDbError(): MySQL error 1062 (duplicate) and 1452 (missing foreign key) become InvalidArgumentException with a friendly message. Other database errors are rethrown.
- Response conventions: GET returns 200 with the record or a list; POST returns 201 with the created record; PUT returns 200 with the updated record; DELETE and restore return 200 with {"message": "..."}. Restore is PATCH /{resource}/{id}/restore. Route id parameters use the regex :[0-9]+.
- Link tables without their own data (list_items, favourites) have no PUT endpoint. The limit of 4 favourites per user is checked in FavouriteService.
- New users always get the member role. UserService hashes the password with password_hash() and no response ever contains password_hash.
- External API: only TmdbService calls TMDB. The read access token comes from backend/config/config.php (key tmdb.read_token) and is sent in the Authorization header. Every call has a timeout (3 s connect, 5 s total); on failure the service writes the reason to error.log (LogService::error) and throws a 503 with a friendly message, so the rest of the application keeps working.
- Every new or changed endpoint must also be added to backend/openapi.json. The Swagger UI page is backend/swagger.html (http://localhost:8080/backend/swagger.html).

## Authentication and authorization
- Login (POST /auth/login) returns a JWT signed with HS256 (firebase/php-jwt). The secret and the
  lifetime come from backend/config/config.php (jwt.secret, jwt.expires_in).
  Registration (POST /auth/register) always creates a member.
- AuthMiddleware reads the header Authorization: Bearer <token>, checks it with
  AuthService::decodeToken() and stores the user with Flight::set('user', ...).
- decodeToken() loads the user from the database on every request, so a deleted user is rejected
  at once and a role change applies at once. The role in the token itself is never trusted.
- RoleMiddleware('admin') runs after AuthMiddleware on admin-only routes and returns 403 for others.
- Public routes (no token): GET /movies, /movies/{id}, /genres, /genres/{id},
  /movies/{id}/reviews, /movies/{id}/genres, /genres/{id}/movies, and /auth/login, /auth/register.
  Admin only: writing movies, genres and movie_genres, all of /users and /tmdb, and every restore.
  Everything else needs a logged-in user.
- Routes pass Flight::get('user') to the service. Services take user_id from this user, never from
  the request body.
- Ownership (403 otherwise): only the author edits a review; only the owner edits a list, adds or
  removes its items, or removes a favourite. The author or an admin may delete a review or a list.
- Private lists (is_public = 0) are visible only to the owner and admins. For anyone else they
  and their items return 404, so nobody can learn that the list exists.
- Login errors use one message ("Invalid email or password") and registration uses one message
  for a duplicate email or username, so nobody can find out which accounts exist.

## Logging
- LogService (backend/services/LogService.php) writes to backend/logs/info.log and error.log.
  Line format: [Y-m-d H:i:s] LEVEL message (time zone Europe/Sarajevo). Line breaks are removed
  from messages, so nobody can insert fake log lines.
- RequestLogMiddleware::start() (called first in backend/index.php) logs every request after the
  response is sent: method, path without the query string, status, user id, role and duration in ms.
- The global error handler logs 401 and 403 with the reason, and every 500 with the exception
  class, message, file name and line. The client still gets only "Internal server error".
- Info is logged for login, registration and every TMDB call (status and duration).
- Never log passwords, tokens, the Authorization header or request bodies.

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