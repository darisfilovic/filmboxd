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