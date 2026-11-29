// Package examples stands in for the two programs outside this repository
// that the site's screens read through the proxy: the counter server
// (kyle-db, which counts who is online and how often each post was read)
// and the chat relay (the gRPC service behind envoy that forwards a message
// to Telegram). script/server starts them on 127.0.0.1 only when it runs the
// example site; nothing in the proxy imports this package
// (docs/decisions/0002).
//
// The counter speaks the counter server's line protocol with the proxy's own
// types (redis.Snapshot, redis.Bucket), so a change to what the proxy reads
// breaks these examples or their test. Nothing here is random: the same seed
// gives the same answers, and live visitors are timed from now.
package examples

import (
	"bufio"
	"encoding/json"
	"fmt"
	"net"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"

	"ingress-reverse-proxy/redis"
)

// SessionTTL is how long a live visitor counts without a refresh, the same
// 30 seconds the counter server applies (kyle-db handler.sessionTTL).
const SessionTTL = 30 * time.Second

// Visitor is one reader as the counter server stores them (the ADDUSER
// payload the proxy sends, redis.TouchVisitor).
type Visitor struct {
	ID      string `json:"id"`
	Country string `json:"country,omitempty"`
	Browser string `json:"browser,omitempty"`
	OS      string `json:"os,omitempty"`
	Path    string `json:"path,omitempty"`
}

// Seed is what the counter knows before anyone opens the site.
type Seed struct {
	// Visitors are counted online for as long as the counter runs.
	Visitors []Visitor
	// Views is the read count of each post, keyed by slug.
	Views map[string]int64
}

// LongPath is a page address longer than the presence card's row, so the
// card's ellipsis shows.
const LongPath = "/blog/example-a-post-title-long-enough-to-run-past-the-edge-of-the-presence-card"

// ExampleVisitors are nine readers spread so the presence card shows every
// part it has: more countries and more pages than its four rows (the
// "+N more" line), one bucket much larger than the others (the bar widths),
// and a page address too long for its row.
func ExampleVisitors() []Visitor {
	type at struct{ country, path string }
	spread := []at{
		{"KR", "/"}, {"KR", "/blog"}, {"KR", "/"},
		{"US", "/blog/example-featured-post"}, {"US", "/"},
		{"JP", "/blog/example-featured-post"},
		{"DE", "/blog"},
		{"SG", "/blog/en/example-english-post"},
		{"GB", LongPath},
	}
	out := make([]Visitor, len(spread))
	for i, s := range spread {
		out[i] = Visitor{
			ID:      fmt.Sprintf("example-visitor-%02d", i+1),
			Country: s.country,
			Browser: "Chrome",
			OS:      "Android",
			Path:    s.path,
		}
	}
	return out
}

type live struct {
	visitor Visitor
	seen    time.Time
}

// Counter answers the counter server's commands from a seed plus whoever
// actually opens the example site.
type Counter struct {
	mu     sync.Mutex
	seed   []Visitor
	live   map[string]live
	views  map[string]int64
	viewed map[string]bool
	now    func() time.Time
}

// NewCounter starts a counter from seed. now is the clock; nil means time.Now.
func NewCounter(seed Seed, now func() time.Time) *Counter {
	if now == nil {
		now = time.Now
	}
	views := make(map[string]int64, len(seed.Views))
	for slug, n := range seed.Views {
		views[slug] = n
	}
	return &Counter{
		seed:   append([]Visitor(nil), seed.Visitors...),
		live:   map[string]live{},
		views:  views,
		viewed: map[string]bool{},
		now:    now,
	}
}

var slugPattern = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Answer runs one command line and returns the reply line, newline included,
// in the counter server's words (kyle-db handler.dispatch).
func (c *Counter) Answer(line string) string {
	command, arg, _ := strings.Cut(strings.TrimSpace(line), " ")
	c.mu.Lock()
	defer c.mu.Unlock()
	now := c.now()

	switch command {
	case "PING":
		return "PONG\n"
	case "ADDUSER":
		var v Visitor
		if err := json.Unmarshal([]byte(arg), &v); err != nil || v.ID == "" {
			return "ERR ADDUSER needs a JSON visitor with an id\n"
		}
		c.live[v.ID] = live{visitor: v, seen: now}
		return "OK\n"
	case "DROPUSER":
		if arg == "" {
			return "ERR DROPUSER needs a session id\n"
		}
		delete(c.live, arg)
		return "OK\n"
	case "REAL-TIME":
		return encode(c.snapshot(now))
	case "VIEW":
		var v struct {
			Slug string `json:"slug"`
			ID   string `json:"id"`
		}
		if err := json.Unmarshal([]byte(arg), &v); err != nil || !slugPattern.MatchString(v.Slug) || v.ID == "" {
			return "ERR VIEW needs a slug and a visitor id\n"
		}
		// One view per visitor per post, as the counter server counts it
		// within a day; the example run is shorter than a day.
		key := v.Slug + "\x00" + v.ID
		if !c.viewed[key] {
			c.viewed[key] = true
			c.views[v.Slug]++
		}
		return encode(struct {
			Slug  string `json:"slug"`
			Views int64  `json:"views"`
		}{v.Slug, c.views[v.Slug]})
	case "VIEWS":
		counts := map[string]int64{}
		for _, slug := range strings.Split(arg, ",") {
			if !slugPattern.MatchString(slug) {
				return fmt.Sprintf("ERR VIEWS slug %q is not a post slug\n", slug)
			}
			counts[slug] = c.views[slug]
		}
		return encode(counts)
	default:
		return "Unknown command. Available commands: ADDUSER, DROPUSER, REAL-TIME, VIEW, VIEWS, PING\n"
	}
}

// snapshot counts the seeded visitors and the live ones seen within the TTL,
// bucketed the way the counter server does (kyle-db realtime.Aggregate).
func (c *Counter) snapshot(now time.Time) redis.Snapshot {
	visitors := append([]Visitor(nil), c.seed...)
	for id, l := range c.live {
		if now.Sub(l.seen) > SessionTTL {
			delete(c.live, id)
			continue
		}
		visitors = append(visitors, l.visitor)
	}
	countries := map[string]int{}
	pages := map[string]int{}
	for _, v := range visitors {
		if v.Country != "" {
			countries[v.Country]++
		}
		if v.Path != "" {
			pages[v.Path]++
		}
	}
	return redis.Snapshot{
		Count:     len(visitors),
		Countries: buckets(countries),
		Pages:     buckets(pages),
	}
}

func buckets(counts map[string]int) []redis.Bucket {
	out := make([]redis.Bucket, 0, len(counts))
	for k, n := range counts {
		out = append(out, redis.Bucket{Key: k, N: n})
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].N != out[j].N {
			return out[i].N > out[j].N
		}
		return out[i].Key < out[j].Key
	})
	return out
}

func encode(v any) string {
	blob, err := json.Marshal(v)
	if err != nil {
		return "ERR " + err.Error() + "\n"
	}
	return string(blob) + "\n"
}

// Serve answers every connection on ln until ln is closed. Like the counter
// server, one connection may carry several commands.
func (c *Counter) Serve(ln net.Listener) error {
	for {
		conn, err := ln.Accept()
		if err != nil {
			return err
		}
		go func(conn net.Conn) {
			defer conn.Close()
			r := bufio.NewReader(conn)
			for {
				line, err := r.ReadString('\n')
				if err != nil {
					return
				}
				if _, err := conn.Write([]byte(c.Answer(line))); err != nil {
					return
				}
			}
		}(conn)
	}
}
