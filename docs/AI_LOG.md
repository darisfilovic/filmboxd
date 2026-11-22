# AI Log

## Milestone 1

### Tools and tasks
- **Claude (chat)**: planning the project (topic, entities, external API choice),
  Docker environment setup (Dockerfile, entrypoint.sh, docker-compose.yml),
  and writing AGENTS.md. I reviewed every file before adding it to the repository.
- **Claude (chat)**: reviewed `database/schema.sql`, which I wrote myself, and
  pointed out syntax errors and a missing unique constraint on `reviews`.
- **Claude (chat)**: static frontend (`index.html`, `style.css`).
  Main prompt (summarized):
  "Build a static index.html that contains every page of the application as a
  separate section, so I can later split them into SPA views. Visual direction:
  Letterboxd-like dark theme with a green accent, top navigation bar, poster grid
  on the home page, and a movie page with a backdrop image, the poster on the left
  and ratings on the right. Use Bootstrap 5 from a CDN and keep custom CSS minimal.
  Avoid decorative effects; the result should look like a clean student project."
  Before writing code, the chat asked me design questions (colors, navigation,
  movie page layout, lists, admin panel) and I chose the options.
  I reviewed the result and changed it: split pages,
  added a hero image and chose the final hero img fade myself.
### Where the AI was wrong
1. **Docker entrypoint failed on the first build.** The entrypoint script it gave me
   runs `composer install` and has `set -e`, so when `backend/composer.json` did not
   exist yet, the script exited and the `web` container stopped immediately.
   I noticed it because `docker ps` showed only two containers; `docker compose ps -a`
   showed the web container as `Exited (1)`, and `docker compose logs web` said
   "Composer could not find a composer.json file". I fixed it by installing FlightPHP
   first, in a temporary Composer container, and then starting the services again.
2. **Hero image had a visible rectangle.** The first version faded the hero image
   with `box-shadow: inset`, which only drew a shadow over the image while its
   hard edges were still visible. I noticed the box around the image in the
   browser. After searching StackOverflow it was replaced with `mask-image`, which fades the image pixels
   themselves; I tried two mask variants and kept the oval one.


## Milestone 2

### Tools and tasks
- **Claude**: used as a tutor for the database and DAO layer.
  For every new concept (singleton PDO connection, prepared statements, column
  allowlist, soft delete, JOINs) it explained the idea first, showed the code snippets and pseudo logic in the chat, and I tried to do conclude and understand logic by myself. After each step I used Claude to write me appropriate test commands, which I ran inside the Docker container and confirmed the results.
  It did not create or edit the project's code files; I wrote them, and it only
  reviewed them and occasionaly suggested a better practices.
- **Claude**: planned the milestone (order of work, edge cases for my
  schema), reviewed `seed.sql`.
- Files: `Database.php`, `BaseDao.php`, and one DAO class per table
  (`MovieDao`, `GenreDao`, `ListDao`, `ReviewDao`, `ListItemDao`, `UserDao`,
  `FavouriteDao`, `MovieGenreDao`), `database/seed.sql`, `config.example.php`.
- Main prompts (summarized because instructions were in a file):
  "Act as a tutor. You are not allowed to write code, only check my work and teach
  me how to check and write it myself. I want to learn not copy and paste."
  "Make a detailed plan for the whole Milestone 2 implementation with all edge
  cases, so you can guide me correctly."

### Where the AI was wrong
1. **MySQL 8.0 in the first Docker setup.** In Milestone 1 the AI gave me
   `mysql:8.0`, a version that has reached end of life. I wondered whether a newer
   version was needed and asked. Claude confirmed 8.0 no longer gets security
   fixes and I changed the image to `mysql:8.4` (LTS) while the database was still
   empty, so no data was lost.
2. **Suggesting changes before creating the branch.** The AI told me to edit
   `docker-compose.yml` while I was still on the already merged `milestone1`
   branch. I noticed that immediately as this would change already submitted branch, so I
   created `milestone2` from an updated `main` first, and only then made the change.
3. **`seed.sql` suggested without checking the project conventions.** The AI first
   told me to put the sample data into `schema.sql`, and after I suggested a separate `seed.sql` AI corrected itself. 
4. **`ListDao` allowlist without `user_id`.** The AI's instruction was "take the
   columns the user may set", so my first `ListDao` allowed only `title`,
   `description` and `is_public`. Tests passed, but no list could be created, because
   `lists.user_id` is `NOT NULL`. I noticed when the insert test returned
   `Invalid column: user_id`. The correct rule is that the allowlist contains every
   column the DAO may write; the service decides where the value comes from.
5. **Boolean `false` broke `insert`.** The AI's first `BaseDao` pseudo logic sent PHP values to
   PDO unchanged. While testing, I noticed that inserting `is_public => false` failed with MySQL error 1366 (`Incorrect integer value: ''`), because `false` becomes an empty string. I
   reproduced it in the container and added a private `normalizeBooleans()` in
   `BaseDao` that converts booleans to 0 or 1 before `insert` and `update`.


## Milestone 3

### Tools and tasks
- **Claude**: guided me through the service layer, the
  FlightPHP routes, the TMDB integration and the API documentation. Unlike
  Milestone 2, the deadline was close, so the working mode changed: for every
  entity Claude first explained the concept (what a service does, how exceptions become HTTP status codes), then showed me code snippetes and pseude-code in the chat and explained it function by function. I typed the code into the project files myself, ran `php -l` and the `curl` tests that Claude gave me, and committed everything myself. Claude did not run any git commands that change the repository.
- **Claude** read my files after I wrote them, ran its own `curl` tests against my
  running API to check them, and pointed out problems (see below).
- **Claude wrote these files directly into the repository** (I reviewed them
  before committing): `backend/openapi.json` (generated with a small throwaway
  Python script that is not in the repository), `backend/swagger.html`, and the
  documentation changes in this file, `AGENTS.md` and `README.md`.
- **Skill evaluation:** I asked Claude to check the "vibe-wise" learning skill. I
  decided not to install it, because its default flow is "AI writes the code after
  I approve a design", and because setting it up would cost time I did not have.
- Files: `backend/services/` (`MovieService`, `GenreService`, `ReviewService`,
  `ListService`, `ListItemService`, `FavouriteService`, `MovieGenreService`,
  `UserService`, `TmdbService`), `backend/routes/` (one `*Routes.php` per
  entity plus `TmdbRoutes.php`), the global error handler in `backend/index.php`,
  new DAO helper methods (`ReviewDao::getByMovieId`, `ListItemDao::getByListId`,
  `FavouriteDao::getByUserId`), `backend/openapi.json`, `backend/swagger.html`,
  `config.example.php` (placeholder for the TMDB token).
- Main prompts (summarized, I wrote them in bosnian):
  - "See project-requirements.md and guide me in my coding journey. Create me a plan for 
  finishing milestone3. I will write service then route for each entity. Explain concepts
  and edge cases that I should be aware of."
  - "Act as a tutor. You are not allowed to write code, only check my work and teach
  me how to check and write it myself. I want to learn not copy and paste."
  - "Help me create concept for private function for validation MovieService class."
  - "Can I call Swagger UI with CDN and links?"
  - "Create openapi.json file based on every endopoint in my project."
  - "Could you clean up my README.md using conventions that you know of?"
  - etc...


### Design decisions I made or approved
- Services throw exceptions and know nothing about HTTP. A single error handler in
  `index.php` turns them into status codes (`InvalidArgumentException` is 400,
  `RuntimeException` with code 404 or 503 is 404 or 503, everything else is a
  generic 500 without details). Routes therefore contain no `try/catch`.
- Database constraint errors (MySQL 1062 duplicate, 1452 missing foreign key) are
  translated to friendly 400 messages in the service (`translateDbError`).
- New users always get the `member` role, even if the request sends `admin`.
  Passwords are hashed in `UserService`; `password_hash` is never returned.
- `list_items` and `favourites` have no update endpoint: a row is only a link, so
  it is deleted and added again. The limit of 4 favourites is checked in
  `FavouriteService`.
- API documentation is a hand-readable OpenAPI 3 file plus a Swagger UI page that
  loads from a CDN, so no new Composer library was needed.
- The TMDB token is stored only in `backend/config/config.php`. Requests use a
  3 s connect and 5 s total timeout; failures are written to `error_log` and the
  user gets a 503 with a friendly message.

### Where the AI was wrong
1. **Error handler used `Flight::json()`.** The first version of the global error
   handler ended with `Flight::json(...)`. Requesting a movie that does not exist
   returned `200 OK` with an empty body instead of `404`. I noticed that something
   was wrong; Claude reproduced it with `curl` and read `Engine.php` in the
   FlightPHP vendor folder: in FlightPHP 3 `json()` only writes to the response
   buffer, and the buffer is not sent when an exception stops the route. The fix
   is `Flight::jsonHalt()`, which sends the response immediately.
2. **`insertMovie()` could end without returning an `int`.** The AI's helper
   `handleDuplicate()` always threw, but PHP cannot see that, so the `catch` branch
   of a method declared `: int` had no `return`. I spotted it and asked. The fix
   was to make the helper `translateDbError()` return the exception, and to
   write `throw $this->translateDbError($e)` directly in the `catch` block.
3. **Wrong id in the test instructions.** The AI told me to test `PUT` and `DELETE`
   with movie id `7`, but my new movie had id `9`, because MySQL also uses up
   auto-increment numbers on failed inserts (the duplicate `tmdb_id` test). The
   request returned `404` and I thought the code was broken. The correct way is to
   check the real id with `GET /movies` first.
4. **Broken test scripts.** Two of the AI's test scripts gave false failures: one
   used a user id that does not exist in my seed data, and another used `${IDS[0]}`
   and a variable named `GID`, which do not work in zsh (arrays start at 1 and
   `GID` is read-only). The results looked like bugs in my code. I noticed that the
   status codes did not match what the code does, and Claude re-ran the checks
   with real ids and fixed the scripts.
5. **Test left rows in my database.** During its own checks Claude created a test
   movie and some temporary genres, and once added a movie-genre link by mistake.
   It removed them again (soft delete / `DELETE`), but the deleted rows still exist
   with `status = 'deleted'`.
