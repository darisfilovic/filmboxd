<?php
require __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/services/LogService.php';
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';

RequestLogMiddleware::start();

Flight::map('error', function (Throwable $e) {
    if ($e instanceof InvalidArgumentException) {
        $status = 400;
        $message = $e->getMessage();
    } elseif ($e instanceof RuntimeException && in_array($e->getCode(), [401, 403, 404, 503], true)) {
        $status = $e->getCode();
        $message = $e->getMessage();
        if ($status === 401 || $status === 403) {
            LogService::error(RequestLogMiddleware::describe($status) . " $message");
        }
    } else {
        $status = 500;
        $message = 'Internal server error';
        // The details go only to the log: the client gets the generic message.
        LogService::error(RequestLogMiddleware::describe($status) . ' ' . get_class($e) . ': '
            . $e->getMessage() . ' (' . basename($e->getFile()) . ':' . $e->getLine() . ')');
    }
    Flight::jsonHalt(['error' => $message], $status);
});
Flight::route('GET /', function () {
    Flight::json(['status' => 'ok']);
});
require_once __DIR__ . '/routes/MovieRoutes.php';
require_once __DIR__ . '/routes/GenreRoutes.php';
require_once __DIR__ . '/routes/ReviewRoutes.php';
require_once __DIR__ . '/routes/ListRoutes.php';
require_once __DIR__ . '/routes/ListItemRoutes.php';
require_once __DIR__ . '/routes/FavouriteRoutes.php';
require_once __DIR__ . '/routes/MovieGenreRoutes.php';
require_once __DIR__ . '/routes/UserRoutes.php';
require_once __DIR__ . '/routes/TmdbRoutes.php';
require_once __DIR__ . '/routes/AuthRoutes.php';
Flight::start();