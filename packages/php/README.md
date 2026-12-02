<img src="https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/assets/logo.svg" alt="AI Bots DB logo" width="64" height="64">

# AI Bots DB for PHP

Every AI bot on the web, in one open list. Detect and verify AI crawlers (GPTBot, ClaudeBot, PerplexityBot…) by user-agent and official IP ranges.

The PHP package for [AI Bots DB](https://aibotsdb.com) ([GitHub](https://github.com/ai-bots-db/ai-bots-db)). PHP 8.1+, no dependencies.

```sh
composer require ai-bots-db/ai-bots-db
```

## Usage

```php
use AIBotsDB\AIBotsDB;

AIBotsDB::isAIBot($_SERVER['HTTP_USER_AGENT'] ?? '');   // true / false

$bot = AIBotsDB::matchUserAgent($_SERVER['HTTP_USER_AGENT'] ?? '');
// ['id' => 'gptbot', 'name' => 'GPTBot', 'purpose' => 'training', ...]

AIBotsDB::verifyIP('20.171.207.1', 'gptbot');   // true / false / null (no published ranges)

$r = AIBotsDB::check($_SERVER['HTTP_USER_AGENT'] ?? '', $_SERVER['REMOTE_ADDR'] ?? null);
// ['bot' => ..., 'isAIBot' => true, 'verified' => false, 'spoofed' => true]
```

### Plain PHP

```php
$r = AIBotsDB::check($_SERVER['HTTP_USER_AGENT'] ?? '', $_SERVER['REMOTE_ADDR'] ?? null);
if ($r['spoofed'] || in_array($r['bot']['purpose'] ?? null, ['training', 'data-provider'], true)) {
    http_response_code(403);
    exit;
}
```

### Laravel middleware

```php
namespace App\Http\Middleware;

use AIBotsDB\AIBotsDB;
use Closure;
use Illuminate\Http\Request;

class BlockAITraining
{
    public function handle(Request $request, Closure $next)
    {
        $r = AIBotsDB::check($request->userAgent(), $request->ip());
        if ($r['spoofed'] || ($r['bot']['purpose'] ?? null) === 'training') {
            abort(403);
        }
        return $next($request);
    }
}
```

## License

Code: MIT. Data: CC0 1.0. See the [main repository](https://github.com/ai-bots-db/ai-bots-db).
