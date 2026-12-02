<?php

declare(strict_types=1);

namespace AIBotsDB;

/**
 * Detect and verify AI crawlers, fetchers and agents using the AI Bots DB data set.
 *
 * @see https://aibotsdb.com
 * @see https://github.com/ai-bots-db/ai-bots-db
 */
final class AIBotsDB
{
    public const PURPOSES = ['training', 'search', 'user-fetch', 'agent', 'data-provider', 'unknown'];

    /** @var list<array<string, mixed>>|null */
    private static ?array $bots = null;

    /** @var array<string, array{source: string, updatedAt: string, prefixes: list<string>}>|null */
    private static ?array $ipRanges = null;

    /** @var list<array{0: string, 1: int}> lowercase needle => index into $bots, longest first */
    private static array $uaIndex = [];

    /** @var array<string, list<array{0: string, 1: int}>> parsed CIDRs per bot id */
    private static array $cidrs = [];

    private static function dataDir(): string
    {
        return dirname(__DIR__, 3) . '/dist';
    }

    private static function load(): void
    {
        if (self::$bots !== null) {
            return;
        }
        $db = json_decode((string) file_get_contents(self::dataDir() . '/bots.json'), true, 512, JSON_THROW_ON_ERROR);
        self::$bots = $db['bots'];
        self::$ipRanges = json_decode((string) file_get_contents(self::dataDir() . '/ip-ranges.json'), true, 512, JSON_THROW_ON_ERROR);

        foreach (self::$bots as $i => $bot) {
            if (!empty($bot['userAgent'])) {
                self::$uaIndex[] = [strtolower($bot['userAgent']['pattern']), $i];
            }
        }
        usort(self::$uaIndex, static fn (array $a, array $b): int => strlen($b[0]) <=> strlen($a[0]));
    }

    /** @return list<array<string, mixed>> every bot in the database */
    public static function bots(): array
    {
        self::load();
        return self::$bots;
    }

    /** @return array<string, array{source: string, updatedAt: string, prefixes: list<string>}> */
    public static function ipRanges(): array
    {
        self::load();
        return self::$ipRanges;
    }

    /** Look up a bot by id ("gptbot") or name ("GPTBot"). */
    public static function getBot(string $idOrName): ?array
    {
        self::load();
        $key = strtolower($idOrName);
        foreach (self::$bots as $bot) {
            if ($bot['id'] === $key || strtolower($bot['name']) === $key) {
                return $bot;
            }
        }
        return null;
    }

    /** Identify the AI bot behind a User-Agent header. */
    public static function matchUserAgent(?string $userAgent): ?array
    {
        if ($userAgent === null || $userAgent === '') {
            return null;
        }
        self::load();
        $ua = strtolower($userAgent);
        foreach (self::$uaIndex as [$needle, $i]) {
            if (str_contains($ua, $needle)) {
                return self::$bots[$i];
            }
        }
        return null;
    }

    public static function isAIBot(?string $userAgent): bool
    {
        return self::matchUserAgent($userAgent) !== null;
    }

    /**
     * Check an IP against a bot's official ranges.
     * Returns null when the operator publishes no IP ranges for the bot.
     *
     * @param string|array<string, mixed> $bot id, name or bot entry
     */
    public static function verifyIP(string $ip, string|array $bot): ?bool
    {
        $entry = is_array($bot) ? $bot : self::getBot($bot);
        if ($entry === null) {
            return null;
        }
        $cidrs = self::cidrsFor($entry['id']);
        if ($cidrs === []) {
            return null;
        }
        $addr = self::packIP($ip);
        return $addr !== null && self::inCidrs($addr, $cidrs);
    }

    /** @return list<array<string, mixed>> bots whose official ranges contain the IP */
    public static function findBotsByIP(string $ip): array
    {
        self::load();
        $addr = self::packIP($ip);
        if ($addr === null) {
            return [];
        }
        $out = [];
        foreach (array_keys(self::$ipRanges) as $id) {
            if (self::inCidrs($addr, self::cidrsFor($id)) && ($bot = self::getBot($id)) !== null) {
                $out[] = $bot;
            }
        }
        return $out;
    }

    /**
     * Identify and verify a request in one call.
     *
     * @return array{bot: ?array, isAIBot: bool, verified: ?bool, spoofed: bool}
     */
    public static function check(?string $userAgent, ?string $ip = null): array
    {
        $bot = self::matchUserAgent($userAgent);
        $verified = ($bot !== null && $ip !== null && $ip !== '') ? self::verifyIP($ip, $bot) : null;
        return ['bot' => $bot, 'isAIBot' => $bot !== null, 'verified' => $verified, 'spoofed' => $verified === false];
    }

    /**
     * @param string|list<string>|null $purpose
     * @return list<array<string, mixed>>
     */
    public static function filterBots(string|array|null $purpose = null, ?string $operator = null, ?string $status = null): array
    {
        $purposes = $purpose === null ? null : (array) $purpose;
        return array_values(array_filter(self::bots(), static fn (array $b): bool =>
            ($purposes === null || in_array($b['purpose'], $purposes, true))
            && ($operator === null || strcasecmp($b['operator']['name'], $operator) === 0)
            && ($status === null || $b['status'] === $status)));
    }

    /** Binary address; IPv4-mapped IPv6 addresses are returned as 4-byte IPv4. */
    private static function packIP(string $ip): ?string
    {
        $ip = trim($ip, " \t\n\r\0\x0B[]");
        $ip = explode('%', $ip)[0];
        $bin = @inet_pton($ip);
        if ($bin === false) {
            return null;
        }
        if (strlen($bin) === 16 && str_starts_with($bin, str_repeat("\0", 10) . "\xff\xff")) {
            return substr($bin, 12);
        }
        return $bin;
    }

    /** @return list<array{0: string, 1: int}> */
    private static function cidrsFor(string $id): array
    {
        self::load();
        if (!isset(self::$cidrs[$id])) {
            self::$cidrs[$id] = [];
            foreach (self::$ipRanges[$id]['prefixes'] ?? [] as $cidr) {
                [$net, $len] = array_pad(explode('/', $cidr, 2), 2, null);
                $bin = self::packIP($net);
                if ($bin !== null) {
                    self::$cidrs[$id][] = [$bin, $len === null ? strlen($bin) * 8 : (int) $len];
                }
            }
        }
        return self::$cidrs[$id];
    }

    /** @param list<array{0: string, 1: int}> $cidrs */
    private static function inCidrs(string $addr, array $cidrs): bool
    {
        foreach ($cidrs as [$net, $len]) {
            if (strlen($net) !== strlen($addr)) {
                continue;
            }
            $bytes = intdiv($len, 8);
            $bits = $len % 8;
            if (strncmp($addr, $net, $bytes) !== 0) {
                continue;
            }
            if ($bits === 0) {
                return true;
            }
            $mask = (0xff << (8 - $bits)) & 0xff;
            if ((ord($addr[$bytes]) & $mask) === (ord($net[$bytes]) & $mask)) {
                return true;
            }
        }
        return false;
    }
}
