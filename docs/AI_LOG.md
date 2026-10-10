# AI Log

## Milestone 1

### Tools and tasks
- **Claude (chat)**: planning the project (topic, entities, external API choice),
  Docker environment setup (Dockerfile, entrypoint.sh, docker-compose.yml),
  and writing AGENTS.md. I reviewed every file before adding it to the repository.
- **Claude (chat)**: reviewed `database/schema.sql`, which I wrote myself, and
  pointed out syntax errors and a missing unique constraint on `reviews`.

### Where the AI was wrong
1. **Docker entrypoint failed on the first build.** The entrypoint script it gave me
   runs `composer install` and has `set -e`, so when `backend/composer.json` did not
   exist yet, the script exited and the `web` container stopped immediately.
   I noticed it because `docker ps` showed only two containers; `docker compose ps -a`
   showed the web container as `Exited (1)`, and `docker compose logs web` said
   "Composer could not find a composer.json file". I fixed it by installing FlightPHP
   first, in a temporary Composer container, and then starting the services again.
