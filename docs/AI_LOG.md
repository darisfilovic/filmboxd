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


## Milestone 4

### Tools and tasks
- **Claude Code** was used for the whole milestone. The working mode
  changed twice, because the deadline was close:
  1. **Authentication and authorization (tutor mode).** Like in Milestone 3, Claude
     explained each concept first (JWT, middleware, 401 vs 403, ownership, IDOR), showed
     the snippets in the chat, and I coded it into the project myself and ran the
     `curl` tests it gave me.
     Files: `AuthService.php`, `AuthRoutes.php`, `AuthMiddleware.php`,
     `RoleMiddleware.php`, the `.htaccess` fix, all `*Routes.php` files, the ownership
     checks in `ReviewService`, `ListService`, `ListItemService` and `FavouriteService`,
     and 403 in the error handler.
  2. **Security audit and fixes (AI writes, I review).** Before starting the frontend I
     wanted the backend checked for vulnerabilities. I used the Cloudflare `security-audit-skill`.
     The audit ran on Claude Opus, read-only,
     and found 11 issues (0 critical or high, 5 medium, 6 low). I gave Claude one-time
     write permission to fix them while I watched; I read every diff and committed each
     fix separately (see "Where the AI was wrong" and the fix commits on the branch).
     Login rate limiting was found too, but I decided to postpone it until the project
     is finished, because it needs a new table.
  3. **Logging and documentation.** Claude helped me to write
     `LogService.php`, `RequestLogMiddleware.php`, the log calls in `AuthService` and
     `TmdbService`, the changes to `openapi.json` and the documentation changes in this file, `AGENTS.md`
     and `README.md`. I reviewed each change, tested it and committed it myself.
  4. **Connected frontend (12 steps, plan in `notes.md`).** For steps 1–7 (constants, REST
     client, login, register, navbar by role, films, movie page, lists) Claude explained each
     step and gave me the code; I wrote it into the project, tested it and committed every step
     separately. From step 8 (list page) the deadline was close, so I gave Claude write permission per step: it wrote list, profile, admin, home and
     navbar search, the final error tests and the sample data, and I reviewed the diffs and
     committed. Claude tested every step itself in headless Chrome (a small script that drives
     Chrome over the DevTools protocol, no new library) and checked the database and logs,
     and removed the test data afterwards.
  5. **Sample data and design (AI writes, I review).** After the frontend was connected I
     asked Claude to fill the database and to make the design closer to a real film diary
     site. Claude built `seed.sql` with 150 films through our own `/tmdb` endpoints (every
     column filled), 8 users, 73 reviews and 10 lists, and rebuilt the database after a
     backup. Then, round by round with my feedback: a wide heavy logo font and Instrument Sans
     for the site (both stored in the project), user avatars, poster hover, a rating
     histogram, the footer with the TMDB notice, a favourite toggle, "Welcome back" and recent
     reviews on the home page, styled toast messages, Bootstrap dialogs instead of `confirm()`
     and `prompt()`, and a phone check (390 px) with fixes. I checked every change in the
     browser and committed it myself.
- Claude did not run any git commands that change the repository. It asked before
  adding anything new: the new libraries are `firebase/php-jwt` and `toastr` (frontend
  messages), which I approved. The two fonts are files under the SIL Open Font License, not
  libraries.
- Main prompts (summarized, I wrote them in Bosnian):
  - "See project-requirements.md and make a plan for Milestone 4: order of work,
    edge cases, and what is graded."
  - "Explain JWT and middleware before we write anything. One step at a time and give
    me a test command after each step."
  - "Before I start the frontend, search for good code review and security audit skills
    and tell me what to try." / "Install the Cloudflare skill and run it on everything."
  - "I want Opus to fix it itself, but I want to see what it fixes. I will commit every
    group of fixes separately."
  - "Don't do rate limiting now, write it down for later. Fix the registration message so
    an attacker cannot tell whether an email exists."
  - "Do the documentation, I will check it."
  - "Make a plan for the connected frontend, then explain it step by step
    and I write the code."
  - "Write step 8 yourself, I give you write privileges. Test everything in the browser."
  - "Clean the database and load all films with synopses, posters and backdrops, and make a
    few lists with descriptions, so every column is full."

### Design decisions I made or approved
- JWT (HS256, `firebase/php-jwt`) with the secret and lifetime in `config.php`. The
  token is sent as `Authorization: Bearer <token>`.
- Routes are protected by default: each routes file wraps its routes in a
  `Flight::group` with `AuthMiddleware`, and only a short list of read-only routes
  (movies, genres, reviews of a movie) is public. Admin routes add
  `RoleMiddleware('admin')`.
- `user_id` always comes from the token. Ownership rules: only the author edits a
  review and only the owner edits a list; the author or an admin may delete it.
- A private list of another user returns 404, not 403, so nobody can find out that it
  exists.
- `decodeToken()` loads the user from the database on every request, so a deleted user
  or a changed role works immediately, without waiting for the token to expire.
- Login and registration use one message for every failure, so the API does not reveal
  which emails or usernames exist.
- Logs: `info.log` for every request (method, path, status, user, role, duration),
  logins, registrations and TMDB calls; `error.log` for 401, 403, 500 and TMDB
  failures. Passwords, tokens and request bodies are never logged, and line breaks are
  removed from log messages.
- Server hardening from the audit: `.htaccess` denies direct access to `config/`,
  `services/`, `vendor/`, `logs/` and the other backend folders, PHP uses
  `php.ini-production` (no error details in responses), MySQL and phpMyAdmin are bound
  to `127.0.0.1`, and the CDN files in `index.html` have Subresource Integrity hashes.
- Frontend: one service per entity and one controller per view, all requests through one
  `RestClient` with callbacks; ids between views in `sessionStorage`; navbar items shown by role
  with `guest-only`, `auth-only` and `admin-only` classes; all API data written with `.text()`.
- The admin restores a deleted record with a Restore button that appears in the row right after
  the delete. The API does not list deleted records, so restore is possible only until the
  page is reloaded.
- Soft delete and UNIQUE keys: instead of changing the schema, a new review or list item for a
  pair that was deleted before restores the old row.
- Design: our own brand (no logos of other sites), fonts stored in `frontend/assets/fonts`
  instead of loaded from Google, avatars made from the first letter and a colour computed from
  the user name instead of an outside avatar service (I asked about `blobatar`; it is an npm/ESM
  package and its no-install option sends user names to an outside server).
- `GET /reviews` now also returns the author's `user_name`, so the home page can show who wrote
  a review without the admin-only `GET /users`.
- On phones the less important table columns (year, director, email, status, review text) are
  hidden with Bootstrap classes, so the Edit and Delete buttons are always visible.

### Where the AI was wrong
1. **Return type added too early.** While I was writing `login()` step by step, Claude
   told me to declare it as `login(array $data): array` before the method had any
   `return`. A valid login would then end with a `TypeError` (a 500), because the
   method returns nothing. 
2. **The token was trusted without checking the database.** The first `decodeToken()`
   that Claude helped me come up with returned the user straight from the token. The security audit
   found that a user who was deleted (or changed from admin to member) kept full access
   until the token expired. I confirmed it with a test: a soft-deleted member could
   still call protected routes. The fix loads the current user from the database on
   every request; after it, the same test returns 401.
3. **Private lists were readable by everyone.** In the ownership step the AI's plan only
   protected changing and deleting lists. It mentioned that private lists could still be
   read, but called it a "smaller gap, fix if time allows". The audit rated it medium:
   any logged-in member could read another user's private list and its items with
   `GET /lists/{id}`, `GET /lists/{id}/items` and `GET /list-items`, which breaks the
   whole point of `is_public`. The fix (`canView()` in `ListService`
   and visibility checks in `ListItemService`) returns 404 for private lists of other
   users.
4. **The `Authorization` header did not reach PHP.** Claude's first test of
   `AuthMiddleware` passed, but on the next day every protected route returned 401 even
   with a valid token. Claude checked inside the container: Apache received the header,
   but did not pass it to PHP in `$_SERVER['HTTP_AUTHORIZATION']`, which is what
   FlightPHP reads. The fix was one line in `backend/.htaccess`. The AI had warned that
   this could happen, but its first test did not catch it.
5. **Wrong access rule in the generated `openapi.json`.** The throwaway script marked
   every path that starts with `/users` as "Admin only", so
   `GET /users/{id}/favourites` was documented as admin only, although it is in
   `FavouriteRoutes.php` and works for every logged-in user. Claude found it when it
   compared the generated list with the routes, fixed it, and tested the real behaviour
   with `curl` (member: 200 on this route, 403 on `GET /users`).
6. **Wrong parameter in a TMDB test.** Claude tested TMDB search with `?query=`, got
   400, and first thought something was broken. The route reads `?q=`; with the right
   parameter the test returned 200.
9. **A browser test that was wrong itself.** A Console test Claude gave me read
   `Auth.getUser().id` without logging in first, so it failed with a `TypeError` on `null`,
   although my code was correct. The test had to log in first.
10. **The tests passed but the pages looked empty.** Claude's browser tests checked that the
    movie page rendered, but not the data: the sample movies had no poster, backdrop,
    tagline or description, so the movie page had a big empty area. I saw it and asked for
    complete sample data. Claude loaded 44 movies through our own TMDB endpoints into a new
    `seed.sql`, rebuilt the database (after a backup) and checked that no column is empty.
11. **Three error messages instead of one.** The profile page sends three requests at once.
    With an expired token all three returned 401 and the user saw the same message three
    times. Claude found it in the final error tests and turned on
    `toastr.options.preventDuplicates`.
12. **Toast icons that did not go away.** To restyle toastr, Claude first set
    `background-image: none` on `#toast-container > div`. The old icons stayed. Toastr sets
    the icons on `#toast-container > .toast-success` (and the other types) with `!important`, a
    more specific selector, so Claude's rule lost. It was visible only in the screenshot, not in
    any test. The fix uses the same selectors as toastr.
13. **The browser showed old views.** Three times I saw an old version of a page (the static
    movie page, the old admin page with placeholder posters).
    spapp loads views with an AJAX GET that the browser caches. Claude only told me to reload
    with the cache disabled; the real fix came late: `$.ajaxSetup({ cache: false })` in `app.js`.
14. **Admin buttons cut off on phones.** Claude's desktop tests passed, but the phone check
    (Chrome device emulation, 390 px) showed that the Actions column with Edit and Delete was
    outside the screen in all admin tables. The less important columns are now hidden on small
    screens.
15. **Problems found by GitHub Copilot in the PR review.** After I opened the PR, Copilot's
    review found five problems in code:
    - any member could read every user's favourites (`GET /favourites`, `/favourites/{id}`,
      `/users/{id}/favourites`). I had noted it as a "smaller gap" in Milestone 4 and never
      fixed it;
    - the limit of 4 favourites was a count followed by a separate insert. Claude first showed
      that the race is real: 12 parallel requests saved 10, 6 and 7 favourites. After the fix
      (transaction + `SELECT ... FOR UPDATE` on the user's row) the same test saved exactly 4
      in five rounds;
    - the admin dialog said "Film added" even when a genre link failed. Now it stays open in
      edit mode and shows a warning, so a second Save does not create the film twice;
    - two places showed an empty box instead of the title for a film without a poster.
    Claude fixed all five and tested them, including the edge cases, before the deadline.
