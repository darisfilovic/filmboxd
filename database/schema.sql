-- users: each user has a role (admin manages the catalog, member rates and creates lists) and status is used for soft delete.
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  user_name VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  role ENUM('admin', 'member') DEFAULT 'member',
  status ENUM('active', 'deleted') DEFAULT 'active'
);
-- movies: tmdb_id is the id of the film on TMDB, this is used to avoid adding the same movie twice. it is nullable because an admin can also add a movie manually.
CREATE TABLE movies (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(256) NOT NULL,
    release_year YEAR,
    poster_url TEXT,
    backdrop_url TEXT,
    tagline VARCHAR(255),
    director VARCHAR(255),
    description TEXT,
    status ENUM('active', 'deleted') DEFAULT 'active',
    tmdb_id INT UNSIGNED UNIQUE
);
-- genres: list of genres (Drama, Comedy etc), names are unique.
CREATE TABLE genres (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(128) NOT NULL UNIQUE,
    status ENUM('active', 'deleted') DEFAULT 'active'
);

-- movie_genres: junction table for the many-to-many relation between movies and genres. prevents assigning the same genre to a movie twice. does not use soft delete.
CREATE TABLE movie_genres (
    movie_id INT UNSIGNED NOT NULL,
    genre_id INT UNSIGNED NOT NULL,
    FOREIGN KEY (movie_id) REFERENCES movies(id),
    FOREIGN KEY (genre_id) REFERENCES genres(id),
    PRIMARY KEY (movie_id, genre_id)
);
-- reviews: one-to-many relation, one user can review a movie only once
CREATE TABLE reviews (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    movie_id INT UNSIGNED NOT NULL,
    rating TINYINT NOT NULL,
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'deleted') DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (movie_id) REFERENCES movies(id),
    CHECK (rating BETWEEN 1 AND 5),
    UNIQUE (user_id, movie_id)
);
-- lists: a movie list created by the user e.g. "Best comedy movies". is_public column is used to decide whether other users can see the list.
CREATE TABLE lists (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    title VARCHAR(64) NOT NULL,
    description VARCHAR(256),
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'deleted') DEFAULT 'active',
    FOREIGN KEY (user_id) REFERENCES users(id)
);
-- list_items: the movies inside the list. the pair (list_id, movie_id) is unique because the same movie cannot be added to the same list twice.
CREATE TABLE list_items(
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    list_id INT UNSIGNED NOT NULL,
    movie_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'deleted') DEFAULT 'active',
    FOREIGN KEY (list_id) REFERENCES lists(id),
    FOREIGN KEY (movie_id) REFERENCES movies(id),
    UNIQUE (list_id, movie_id)
);
-- favourites: top 4 movies on a user profile (i am going to check limit on service layer). no soft delete
CREATE TABLE favourites(
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    movie_id INT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (movie_id) REFERENCES movies(id),
    UNIQUE(user_id, movie_id)
);