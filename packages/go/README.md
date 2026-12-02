<img src="https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/assets/logo.svg" alt="AI Bots DB logo" width="64" height="64">

# AI Bots DB for Go

Every AI bot on the web, in one open list. Detect and verify AI crawlers (GPTBot, ClaudeBot, PerplexityBot…) by user-agent and official IP ranges.

The Go package for [AI Bots DB](https://aibotsdb.com) ([GitHub](https://github.com/ai-bots-db/ai-bots-db)). The data is embedded; standard library only.

```sh
go get github.com/ai-bots-db/ai-bots-db/packages/go
```

## Usage

```go
import aibotsdb "github.com/ai-bots-db/ai-bots-db/packages/go"

aibotsdb.IsAIBot(r.UserAgent()) // true

bot, ok := aibotsdb.MatchUserAgent(r.UserAgent())
// bot.Name == "GPTBot", bot.Purpose == aibotsdb.PurposeTraining

verified, known := aibotsdb.VerifyIP("20.171.207.1", "gptbot")

res := aibotsdb.Check(r.UserAgent(), clientIP)
// res.Bot, res.IsAIBot, res.Verifiable, res.Verified, res.Spoofed
```

### net/http middleware

```go
func BlockAITraining(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		host, _, _ := net.SplitHostPort(r.RemoteAddr)
		res := aibotsdb.Check(r.UserAgent(), host)
		if res.Spoofed || (res.Bot != nil && res.Bot.Purpose == aibotsdb.PurposeTraining) {
			http.Error(w, "Forbidden", http.StatusForbidden)
			return
		}
		next.ServeHTTP(w, r)
	})
}
```

## License

Code: MIT. Data: CC0 1.0. See the [main repository](https://github.com/ai-bots-db/ai-bots-db).
