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
