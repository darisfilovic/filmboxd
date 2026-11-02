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
- backend/: routes/, services/, dao/, middleware/, config/, logs/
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
- Make small changes. After each change, list the files you changed and explain
  what each change does, so I can review it.
- Explain new concepts before writing code.