<?php

class LogService
{
    private const LOG_DIR = __DIR__ . '/../logs';
    private const TIMEZONE = 'Europe/Sarajevo';

    public static function info(string $message): void
    {
        self::write('info.log', 'INFO', $message);
    }

    public static function error(string $message): void
    {
        self::write('error.log', 'ERROR', $message);
    }

    private static function write(string $file, string $level, string $message): void
    {
        $time = (new DateTimeImmutable('now', new DateTimeZone(self::TIMEZONE)))->format('Y-m-d H:i:s');
        // A line break inside a value (for example in a URL or an exception message)
        // would let one entry look like two: keep every entry on one line.
        $message = str_replace(["\r", "\n"], ' ', $message);
        // A failed write must never break the request itself, so the result is ignored.
        @file_put_contents(self::LOG_DIR . '/' . $file, "[$time] $level $message" . PHP_EOL, FILE_APPEND | LOCK_EX);
    }
}
