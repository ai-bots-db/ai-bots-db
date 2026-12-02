package aibotsdb

import (
	"net/netip"
	"strings"
	"testing"
)

func firstIPv4(t *testing.T, id string) string {
	t.Helper()
	for _, p := range IPRanges()[id].Prefixes {
		if !strings.Contains(p, ":") {
			return netip.MustParsePrefix(p).Addr().String()
		}
	}
	t.Fatalf("no IPv4 range for %s", id)
	return ""
}

func TestLoaded(t *testing.T) {
	if n := len(Bots()); n < 100 {
		t.Fatalf("expected at least 100 bots, got %d", n)
	}
}

func TestExamplesMatchOwnBot(t *testing.T) {
	for _, b := range Bots() {
		if b.UserAgent == nil {
			continue
		}
		for _, ua := range b.UserAgent.Examples {
			got, ok := MatchUserAgent(ua)
			if !ok || got.ID != b.ID {
				t.Errorf("example of %s matched %q", b.ID, got.ID)
			}
		}
	}
}

func TestPatternsNotShadowed(t *testing.T) {
	for _, b := range Bots() {
		if b.UserAgent == nil {
			continue
		}
		got, ok := MatchUserAgent("Mozilla/5.0 (compatible; " + b.UserAgent.Pattern + "/1.0)")
		if !ok || got.ID != b.ID {
			t.Errorf("pattern of %s matched %q", b.ID, got.ID)
		}
	}
}

func TestBrowserIsNotBot(t *testing.T) {
	if IsAIBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36") {
		t.Fatal("browser detected as AI bot")
	}
	if IsAIBot("") {
		t.Fatal("empty user-agent detected as AI bot")
	}
}

func TestGetBot(t *testing.T) {
	if b, ok := GetBot("ClaudeBot"); !ok || b.ID != "claudebot" {
		t.Fatal("GetBot by name failed")
	}
	if _, ok := GetBot("does-not-exist"); ok {
		t.Fatal("GetBot found a missing bot")
	}
}

func TestVerifyIP(t *testing.T) {
	ip := firstIPv4(t, "gptbot")
	if v, known := VerifyIP(ip, "gptbot"); !v || !known {
		t.Fatalf("expected %s to verify as GPTBot", ip)
	}
	if v, known := VerifyIP("::ffff:"+ip, "gptbot"); !v || !known {
		t.Fatal("IPv4-mapped IPv6 address did not verify")
	}
	if v, known := VerifyIP("192.0.2.1", "gptbot"); v || !known {
		t.Fatal("documentation IP should not verify as GPTBot")
	}
	if _, known := VerifyIP("192.0.2.1", "bytespider"); known {
		t.Fatal("bytespider publishes no ranges, known must be false")
	}
}

func TestCheckSpoofed(t *testing.T) {
	b, _ := GetBot("gptbot")
	ua := b.UserAgent.Examples[0]
	if r := Check(ua, firstIPv4(t, "gptbot")); !r.IsAIBot || !r.Verified || r.Spoofed {
		t.Fatalf("real GPTBot misjudged: %+v", r)
	}
	if r := Check(ua, "198.51.100.7"); !r.Spoofed {
		t.Fatalf("fake GPTBot not flagged: %+v", r)
	}
	if r := Check("curl/8.0", ""); r.IsAIBot || r.Bot != nil {
		t.Fatal("curl detected as AI bot")
	}
}

func TestFindBotsByIP(t *testing.T) {
	found := map[string]bool{}
	for _, b := range FindBotsByIP(firstIPv4(t, "claudebot")) {
		found[b.ID] = true
	}
	if !found["claudebot"] || !found["claude-user"] {
		t.Fatalf("expected Anthropic bots, got %v", found)
	}
	if len(FindBotsByIP("not-an-ip")) != 0 {
		t.Fatal("invalid IP returned bots")
	}
}

func TestFilterBots(t *testing.T) {
	list := FilterBots(PurposeTraining)
	if len(list) == 0 {
		t.Fatal("no training bots")
	}
	for _, b := range list {
		if b.Purpose != PurposeTraining {
			t.Fatalf("%s has purpose %s", b.ID, b.Purpose)
		}
	}
}
