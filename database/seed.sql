-- sample data
-- passwords: admin123 (admin), member123 (sakib, mehmed)
insert into users (email, user_name, password_hash, role) values 
('admin@filmboxd.com', 'admin', '$2y$10$tXOBZWYg2vmVj//zyYkblu8WkcPd78igaMOhafQqVTRaCs1bea7c.', 'admin'),
('sakib@filmboxd.com', 'sakib', '$2y$10$sLYpwVmvVOEu9gRXNn.erOjdlJHmabTMEdoODr2K86q8R2FGlyLG.', 'member'),
('mehmed@filmboxd.com', 'mehmed', '$2y$10$sLYpwVmvVOEu9gRXNn.erOjdlJHmabTMEdoODr2K86q8R2FGlyLG.', 'member');

insert into genres (name) values
('Drama'), ('Crime'), ('Thriller'), ('Sci-Fi'), ('Comedy');

insert into movies (title, release_year, director, tmdb_id) values
('The Shawshank Redemption', 1994, 'Frank Darabont', 278),
('The Godfather', 1972, 'Francis Ford Coppola', 238),
('Pulp Fiction', 1994, 'Quentin Tarantino', 680),
('Fight Club', 1999, 'David Fincher', 550),
('Inception', 2010, 'Christopher Nolan', 27205),
('Parasite', 2019, 'Bong Joon-ho', 496243);

insert into movie_genres (movie_id, genre_id) values
(1, 1), (1, 2), (2, 1), (2, 2), (3, 2), (3, 3),
(4, 1), (4, 3), (5, 4), (5, 3), (6, 1), (6, 3), (6, 5);

insert into reviews (user_id, movie_id, rating, comment) values
(2, 1, 5, 'Hope is a good thing.'),
(2, 3, 4, 'Great dialogue.'),
(2, 6, 5, NULL),
(3, 1, 4, 'Classic.'),
(3, 5, 5, 'Still thinking about the ending.'),
(3, 4, 3, NULL);

insert into lists(user_id, title, description, is_public) values
(2, 'Best crime movies', 'My favourite crime films', TRUE),
(3, 'Watch later', NULL, FALSE);

insert into list_items (list_id, movie_id) values
(1, 2), (1, 3), (1, 1), (2, 5), (2, 6);

insert into favourites (user_id, movie_id) values
(2, 1), (2, 6), (3, 5);