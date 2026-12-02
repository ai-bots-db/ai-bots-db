# Using AI Bots DB from any language

There are ready-made packages for [JavaScript](../packages/js), [Python](../packages/python), [Go](../packages/go) and [PHP](../packages/php). For every other language the database is plain JSON. The algorithm:

1. **Identify:** lowercase the User-Agent header and check whether it contains a bot's `userAgent.pattern` (also lowercased). Check longer patterns first.
2. **Verify (optional):** if the bot has entries in `ip-ranges.json`, check whether the client IP is inside one of the CIDR prefixes. If it's not, the user-agent is probably spoofed.

Data URLs:

```
https://cdn.jsdelivr.net/npm/ai-bots-db/data/bots.json        # array of bots, latest release
https://cdn.jsdelivr.net/npm/ai-bots-db/data/ip-ranges.json   # { botId: { prefixes: [...] } }
https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist/bots.json   # { version, updatedAt, count, bots }
```

Cache the files and refresh them daily rather than fetching on every request.

## Go (without the package)

```go
package aibots

import (
	"encoding/json"
	"net"
	"net/http"
	"sort"
	"strings"
)

type Bot struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Purpose   string `json:"purpose"`
	UserAgent *struct {
		Pattern string `json:"pattern"`
	} `json:"userAgent"`
}

type DB struct {
	Bots   []Bot
	ranges map[string][]*net.IPNet
}

func Load() (*DB, error) {
	var payload struct{ Bots []Bot `json:"bots"` }
	if err := getJSON("https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist/bots.json", &payload); err != nil {
		return nil, err
	}
	var raw map[string]struct{ Prefixes []string `json:"prefixes"` }
	if err := getJSON("https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist/ip-ranges.json", &raw); err != nil {
		return nil, err
	}
	db := &DB{Bots: payload.Bots, ranges: map[string][]*net.IPNet{}}
	for id, r := range raw {
		for _, p := range r.Prefixes {
			if _, n, err := net.ParseCIDR(p); err == nil {
				db.ranges[id] = append(db.ranges[id], n)
			}
		}
	}
	sort.Slice(db.Bots, func(i, j int) bool { return patternLen(db.Bots[i]) > patternLen(db.Bots[j]) })
	return db, nil
}

func (db *DB) Match(ua string) *Bot {
	ua = strings.ToLower(ua)
	for i, b := range db.Bots {
		if b.UserAgent != nil && strings.Contains(ua, strings.ToLower(b.UserAgent.Pattern)) {
			return &db.Bots[i]
		}
	}
	return nil
}

// Verify returns (true, true) if verified, (false, true) if spoofed, (_, false) if it cannot be verified.
func (db *DB) Verify(ip string, b *Bot) (ok bool, known bool) {
	nets := db.ranges[b.ID]
	if len(nets) == 0 {
		return false, false
	}
	addr := net.ParseIP(ip)
	for _, n := range nets {
		if addr != nil && n.Contains(addr) {
			return true, true
		}
	}
	return false, true
}

func patternLen(b Bot) int {
	if b.UserAgent == nil {
		return 0
	}
	return len(b.UserAgent.Pattern)
}

func getJSON(url string, v any) error {
	res, err := http.Get(url)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	return json.NewDecoder(res.Body).Decode(v)
}
```

## PHP (without the package)

```php
<?php
$db = json_decode(file_get_contents(__DIR__ . '/bots.json'), true)['bots'];
usort($db, fn($a, $b) => strlen($b['userAgent']['pattern'] ?? '') <=> strlen($a['userAgent']['pattern'] ?? ''));

function match_ai_bot(string $ua, array $db): ?array {
    foreach ($db as $bot) {
        if (!empty($bot['userAgent']) && stripos($ua, $bot['userAgent']['pattern']) !== false) {
            return $bot;
        }
    }
    return null;
}

$bot = match_ai_bot($_SERVER['HTTP_USER_AGENT'] ?? '', $db);
if ($bot && in_array($bot['purpose'], ['training', 'data-provider'], true)) {
    http_response_code(403);
    exit;
}
```

## Shell / jq

```sh
# All training bots
jq -r '.bots[] | select(.purpose=="training") | .name' dist/bots.json

# robots.txt block for every bot that has a token
jq -r '.bots[] | select(.robotsTxt) | "User-agent: \(.robotsTxt.token)"' dist/bots.json; echo "Disallow: /"

# Firewall: all official IP ranges of GPTBot
jq -r '.gptbot.prefixes[]' dist/ip-ranges.json
```

## Firewalls

[`dist/ip-ranges.csv`](../dist/ip-ranges.csv) has one `cidr,bot_id,operator` row per range, which is easy to import into
ipset, nftables, pf, or cloud firewall rules.
