<?php

require_once __DIR__ . '/../services/LogService.php';

class RequestLogMiddleware
{
    private static float $startTime = 0.0;

    // Called once at the top of index.php. Flight's jsonHalt() ends the script with exit(),
    // so the line is written in a shutdown function, which PHP runs after every request,
    // also after exit() and after an error.
    public static function start(): void
    {
        self::$startTime = microtime(true);
        register_shutdown_function([self::class, 'logRequest']);
    }

    public static function logRequest(): void
    {
        $ms = (int) round((microtime(true) - self::$startTime) * 1000);
        LogService::info(self::describe(http_response_code()) . " {$ms}ms");
    }

    // "GET /movies 200 user=2 role=member": the request part of a log line.
    public static function describe(int $status): string
    {
        $request = Flight::request();
        $path = parse_url($request->url, PHP_URL_PATH) ?: '/';
        $user = Flight::get('user');
        $userId = $user['id'] ?? '-';
        $role = $user['role'] ?? 'guest';

        return "{$request->method} {$path} {$status} user={$userId} role={$role}";
    }
}
