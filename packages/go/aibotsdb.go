// Package aibotsdb detects and verifies AI crawlers, fetchers and agents
// using the AI Bots DB data set (https://github.com/ai-bots-db/ai-bots-db).
//
// The data is embedded in the package, so there is nothing to download at runtime.
// It uses only the standard library.
package aibotsdb

import (
	_ "embed"
	"encoding/json"
	"net/netip"
	"sort"
	"strings"
)

//go:embed data/bots.json
var botsJSON []byte

//go:embed data/ip-ranges.json
var ipRangesJSON []byte

// Purposes describe why a bot visits websites.
const (
	PurposeTraining     = "training"      // collects content to train AI models
	PurposeSearch       = "search"        // indexes content for AI search and answers
	PurposeUserFetch    = "user-fetch"    // fetches a page live because a user asked
	PurposeAgent        = "agent"         // browses and takes actions for a user
	PurposeDataProvider = "data-provider" // crawls and resells data, including for AI training
	PurposeUnknown      = "unknown"       // undocumented
)

// Operator is the company or organization that runs a bot.
type Operator struct {
	Name string  `json:"name"`
	URL  *string `json:"url"`
}

// UserAgent describes how to recognize a bot in the User-Agent header.
type UserAgent struct {
	Pattern  string   `json:"pattern"`
	Examples []string `json:"examples"`
}

// RobotsTxt describes how to address a bot in robots.txt.
type RobotsTxt struct {
	Token    string `json:"token"`
	Respects string `json:"respects"`
}

// Verification lists ways to confirm a request really comes from a bot.
type Verification struct {
	IPRangesURL *string  `json:"ipRangesUrl"`
	ReverseDNS  []string `json:"reverseDns"`
	WebBotAuth  bool     `json:"webBotAuth"`
}

// Bot is one entry of the database. See schema/bot.schema.json in the repository.
type Bot struct {
	ID             string       `json:"id"`
	Name           string       `json:"name"`
	Operator       Operator     `json:"operator"`
	Purpose        string       `json:"purpose"`
	Description    string       `json:"description"`
	UserAgent      *UserAgent   `json:"userAgent"`
	RobotsTxt      *RobotsTxt   `json:"robotsTxt"`
	Verification   Verification `json:"verification"`
	DocsURL        *string      `json:"docsUrl"`
	Sources        []string     `json:"sources"`
	Status         string       `json:"status"`
	Notes          *string      `json:"notes"`
	Contributors   []string     `json:"contributors"`
	AddedAt        string       `json:"addedAt"`
	LastVerifiedAt string       `json:"lastVerifiedAt"`
}

// IPRangeSet is the list of official IP ranges published for a bot.
type IPRangeSet struct {
	Source    string   `json:"source"`
	UpdatedAt string   `json:"updatedAt"`
	Prefixes  []string `json:"prefixes"`
}

// CheckResult is the outcome of Check.
type CheckResult struct {
	// Bot is the matched bot, or nil when the user-agent is not a known AI bot.
	Bot *Bot
	// IsAIBot is true when the user-agent matches a known AI bot.
	IsAIBot bool
	// Verifiable is true when an IP was given and the operator publishes IP ranges for the bot.
	Verifiable bool
	// Verified is true when the IP is inside the bot's official ranges.
	Verified bool
	// Spoofed is true when the IP is verifiable but outside the official ranges.
	Spoofed bool
}

type uaEntry struct {
	needle string
	bot    *Bot
}

var (
	bots     []Bot
	byID     map[string]*Bot
	ipRanges map[string]IPRangeSet
	prefixes map[string][]netip.Prefix
	ipOrder  []string
	uaIndex  []uaEntry
)

func init() {
	if err := json.Unmarshal(botsJSON, &bots); err != nil {
		panic("aibotsdb: invalid embedded bots.json: " + err.Error())
	}
	if err := json.Unmarshal(ipRangesJSON, &ipRanges); err != nil {
		panic("aibotsdb: invalid embedded ip-ranges.json: " + err.Error())
	}

	byID = make(map[string]*Bot, len(bots))
	for i := range bots {
		b := &bots[i]
		byID[b.ID] = b
		if b.UserAgent != nil {
			uaIndex = append(uaIndex, uaEntry{needle: strings.ToLower(b.UserAgent.Pattern), bot: b})
		}
	}
	// Longest pattern first, so specific names win over shorter overlapping ones.
	sort.SliceStable(uaIndex, func(i, j int) bool { return len(uaIndex[i].needle) > len(uaIndex[j].needle) })

	prefixes = make(map[string][]netip.Prefix, len(ipRanges))
	for id, set := range ipRanges {
		for _, p := range set.Prefixes {
			if pfx, err := netip.ParsePrefix(p); err == nil {
				prefixes[id] = append(prefixes[id], pfx.Masked())
			}
		}
		ipOrder = append(ipOrder, id)
	}
	sort.Strings(ipOrder)
}

// Bots returns every bot in the database.
func Bots() []Bot {
	out := make([]Bot, len(bots))
	copy(out, bots)
	return out
}

// IPRanges returns the official IP ranges keyed by bot id.
func IPRanges() map[string]IPRangeSet {
	out := make(map[string]IPRangeSet, len(ipRanges))
	for k, v := range ipRanges {
		out[k] = v
	}
	return out
}

// GetBot looks up a bot by id ("gptbot") or name ("GPTBot"), case-insensitively.
func GetBot(idOrName string) (Bot, bool) {
	key := strings.ToLower(idOrName)
	if b, ok := byID[key]; ok {
		return *b, true
	}
	for _, b := range bots {
		if strings.ToLower(b.Name) == key {
			return b, true
		}
	}
	return Bot{}, false
}

// MatchUserAgent identifies the AI bot behind a User-Agent header.
func MatchUserAgent(userAgent string) (Bot, bool) {
	if userAgent == "" {
		return Bot{}, false
	}
	ua := strings.ToLower(userAgent)
	for _, e := range uaIndex {
		if strings.Contains(ua, e.needle) {
			return *e.bot, true
		}
	}
	return Bot{}, false
}

// IsAIBot reports whether the User-Agent belongs to a known AI bot.
func IsAIBot(userAgent string) bool {
	_, ok := MatchUserAgent(userAgent)
	return ok
}

func parseAddr(ip string) (netip.Addr, bool) {
	s := strings.TrimSuffix(strings.TrimPrefix(strings.TrimSpace(ip), "["), "]")
	a, err := netip.ParseAddr(s)
	if err != nil {
		return netip.Addr{}, false
	}
	return a.Unmap().WithZone(""), true
}

func inRanges(id string, a netip.Addr) bool {
	for _, p := range prefixes[id] {
		if p.Contains(a) {
			return true
		}
	}
	return false
}

// VerifyIP checks an IP address against the official ranges of a bot (id or name).
// known is false when the operator publishes no IP ranges for that bot, in which case
// verified is meaningless.
func VerifyIP(ip, bot string) (verified, known bool) {
	b, ok := GetBot(bot)
	if !ok || len(prefixes[b.ID]) == 0 {
		return false, false
	}
	a, ok := parseAddr(ip)
	if !ok {
		return false, true
	}
	return inRanges(b.ID, a), true
}

// FindBotsByIP returns the bots whose official ranges contain the IP address.
// Several bots can match when an operator publishes one list for all its bots.
func FindBotsByIP(ip string) []Bot {
	a, ok := parseAddr(ip)
	if !ok {
		return nil
	}
	var out []Bot
	for _, id := range ipOrder {
		if b, ok := byID[id]; ok && inRanges(id, a) {
			out = append(out, *b)
		}
	}
	return out
}

// Check identifies a request by user-agent and, when an IP is given, verifies it.
func Check(userAgent, ip string) CheckResult {
	b, ok := MatchUserAgent(userAgent)
	if !ok {
		return CheckResult{}
	}
	r := CheckResult{Bot: &b, IsAIBot: true}
	if ip != "" {
		r.Verified, r.Verifiable = VerifyIP(ip, b.ID)
		r.Spoofed = r.Verifiable && !r.Verified
	}
	return r
}

// FilterBots returns the bots with any of the given purposes (all bots when none are given).
func FilterBots(purposes ...string) []Bot {
	if len(purposes) == 0 {
		return Bots()
	}
	want := make(map[string]bool, len(purposes))
	for _, p := range purposes {
		want[p] = true
	}
	var out []Bot
	for _, b := range bots {
		if want[b.Purpose] {
			out = append(out, b)
		}
	}
	return out
}
