<?php

declare(strict_types=1);

// Dependency-free test runner: php packages/php/tests/run.php
require __DIR__ . '/../src/AIBotsDB.php';

use AIBotsDB\AIBotsDB;

$failures = 0;
$count = 0;
function check_that(bool $cond, string $msg): void
{
    global $failures, $count;
    $count++;
    if (!$cond) {
        $failures++;
        fwrite(STDERR, "FAIL: $msg\n");
    }
}

function first_ipv4(string $id): string
{
    foreach (AIBotsDB::ipRanges()[$id]['prefixes'] as $p) {
        if (!str_contains($p, ':')) {
            return explode('/', $p)[0];
        }
    }
    throw new RuntimeException("no IPv4 range for $id");
}

$bots = AIBotsDB::bots();
check_that(count($bots) >= 100, 'database loaded');

foreach ($bots as $bot) {
    if (empty($bot['userAgent'])) {
        continue;
    }
    foreach ($bot['userAgent']['examples'] as $ua) {
        check_that(AIBotsDB::matchUserAgent($ua)['id'] === $bot['id'], "example of {$bot['id']} matches itself");
    }
    $synthetic = "Mozilla/5.0 (compatible; {$bot['userAgent']['pattern']}/1.0)";
    check_that(AIBotsDB::matchUserAgent($synthetic)['id'] === $bot['id'], "pattern of {$bot['id']} is not shadowed");
}

check_that(!AIBotsDB::isAIBot('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'), 'browser is not a bot');
check_that(!AIBotsDB::isAIBot(''), 'empty UA is not a bot');
check_that(AIBotsDB::getBot('ClaudeBot')['id'] === 'claudebot', 'getBot by name');

$ip = first_ipv4('gptbot');
check_that(AIBotsDB::verifyIP($ip, 'gptbot') === true, 'GPTBot IP verifies');
check_that(AIBotsDB::verifyIP("::ffff:$ip", 'gptbot') === true, 'IPv4-mapped IPv6 verifies');
check_that(AIBotsDB::verifyIP('192.0.2.1', 'gptbot') === false, 'documentation IP does not verify');
check_that(AIBotsDB::verifyIP('192.0.2.1', 'bytespider') === null, 'no published ranges -> null');
check_that(AIBotsDB::verifyIP('not-an-ip', 'gptbot') === false, 'invalid IP is false');

$ua = AIBotsDB::getBot('gptbot')['userAgent']['examples'][0];
check_that(AIBotsDB::check($ua, $ip)['spoofed'] === false, 'real GPTBot not spoofed');
check_that(AIBotsDB::check($ua, '198.51.100.7')['spoofed'] === true, 'fake GPTBot spoofed');
check_that(AIBotsDB::check('curl/8.0')['isAIBot'] === false, 'curl is not a bot');

$ids = array_column(AIBotsDB::findBotsByIP(first_ipv4('claudebot')), 'id');
check_that(in_array('claudebot', $ids, true) && in_array('claude-user', $ids, true), 'findBotsByIP returns Anthropic bots');

$v6 = null;
foreach (AIBotsDB::ipRanges() as $id => $set) {
    foreach ($set['prefixes'] as $p) {
        if (str_contains($p, ':')) {
            $v6 = [$id, explode('/', $p)[0]];
            break 2;
        }
    }
}
if ($v6 !== null) {
    check_that(AIBotsDB::verifyIP($v6[1], $v6[0]) === true, "IPv6 range of {$v6[0]} verifies");
}

foreach (AIBotsDB::filterBots('training') as $b) {
    check_that($b['purpose'] === 'training', 'filterBots by purpose');
}

echo "$count checks, $failures failed\n";
exit($failures === 0 ? 0 : 1);
