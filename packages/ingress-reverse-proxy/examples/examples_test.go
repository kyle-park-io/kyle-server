package examples

import (
	"bufio"
	"encoding/base64"
	"encoding/json"
	"net"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"ingress-reverse-proxy/redis"
)

// cardRows is how many rows the presence card shows per breakdown before
// folding the rest into "+N more" (site-shell/src/presence-card.ts, limit).
const cardRows = 4

func realTime(t *testing.T, c *Counter) redis.Snapshot {
	t.Helper()
	var s redis.Snapshot
	if err := json.Unmarshal([]byte(c.Answer("REAL-TIME")), &s); err != nil {
		t.Fatal(err)
	}
	return s
}

// TestExamplesCoverEveryPresenceState fails when the seed stops producing one
// of the things the presence card draws differently.
func TestExamplesCoverEveryPresenceState(t *testing.T) {
	s := realTime(t, NewCounter(Seed{Visitors: ExampleVisitors()}, nil))

	if s.Count < 2 {
		t.Errorf("count %d: the masthead should read more than one person", s.Count)
	}
	if len(s.Countries) <= cardRows {
		t.Errorf("%d countries: the Where list needs more than %d for its +N more line", len(s.Countries), cardRows)
	}
	if len(s.Pages) <= cardRows {
		t.Errorf("%d pages: the Reading list needs more than %d for its +N more line", len(s.Pages), cardRows)
	}
	if len(s.Countries) > 1 && s.Countries[0].N == s.Countries[len(s.Countries)-1].N {
		t.Errorf("every country has %d readers: the bars should differ in width", s.Countries[0].N)
	}
	long := false
	for _, p := range s.Pages {
		long = long || p.Key == LongPath
	}
	if !long {
		t.Errorf("no page is %q: the Reading row's ellipsis never shows", LongPath)
	}
}

func TestEmptyCounterCountsOnlyWhoIsHere(t *testing.T) {
	now := time.Now()
	c := NewCounter(Seed{}, func() time.Time { return now })

	s := realTime(t, c)
	if s.Count != 0 || len(s.Countries) != 0 || len(s.Pages) != 0 {
		t.Fatalf("an empty counter answered %+v", s)
	}
	// The counter server sends [] rather than null, and the card reads both.
	if got := c.Answer("REAL-TIME"); !strings.Contains(got, `"countries":[]`) {
		t.Errorf("empty buckets should be [], got %s", got)
	}

	if got := c.Answer(`ADDUSER {"id":"example-reader","path":"/blog"}`); got != "OK\n" {
		t.Fatalf("ADDUSER answered %q", got)
	}
	if s := realTime(t, c); s.Count != 1 || len(s.Pages) != 1 {
		t.Errorf("one reader should count once, got %+v", s)
	}
	now = now.Add(SessionTTL + time.Second)
	if s := realTime(t, c); s.Count != 0 {
		t.Errorf("a reader not refreshed within the TTL should be gone, got %+v", s)
	}
}

func TestViewsCountOncePerReader(t *testing.T) {
	c := NewCounter(Seed{Views: map[string]int64{"example-post": 41}}, nil)

	for i := 0; i < 2; i++ {
		if got := c.Answer(`VIEW {"slug":"example-post","id":"example-reader"}`); got != "{\"slug\":\"example-post\",\"views\":42}\n" {
			t.Fatalf("VIEW %d answered %q", i, got)
		}
	}
	if got := c.Answer("VIEWS example-post,example-unread"); got != "{\"example-post\":42,\"example-unread\":0}\n" {
		t.Errorf("VIEWS answered %q", got)
	}
	if got := c.Answer("VIEWS Not_A_Slug"); !strings.HasPrefix(got, "ERR") {
		t.Errorf("a bad slug should be an ERR, got %q", got)
	}
}

// TestCounterSpeaksOverTCP drives the counter the way the proxy does: one
// line out, one line back, over a connection of its own.
func TestCounterSpeaksOverTCP(t *testing.T) {
	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	defer ln.Close()
	go NewCounter(Seed{Visitors: ExampleVisitors()}, nil).Serve(ln)

	conn, err := net.Dial("tcp", ln.Addr().String())
	if err != nil {
		t.Fatal(err)
	}
	defer conn.Close()
	conn.Write([]byte("REAL-TIME\n"))
	line, err := bufio.NewReader(conn).ReadString('\n')
	if err != nil || !strings.HasPrefix(line, `{"count":9,`) {
		t.Fatalf("REAL-TIME over TCP answered %q, %v", line, err)
	}
}

func TestChatRelayAnswersGrpcWebOK(t *testing.T) {
	srv := httptest.NewServer(ChatHandler())
	defer srv.Close()

	// One frame: flag 0, length 2, then two bytes of protobuf (field 1 = 1).
	body := base64.StdEncoding.EncodeToString([]byte{0, 0, 0, 0, 2, 0x08, 0x01})
	resp, err := http.Post(srv.URL+SendMsgPath, "application/grpc-web-text", strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("status %d", resp.StatusCode)
	}
	raw, _ := base64.StdEncoding.DecodeString(readAll(t, resp))
	if !strings.Contains(string(raw), "grpc-status:0") {
		t.Errorf("the reply has no grpc-status 0 trailer: %q", raw)
	}

	resp, err = http.Post(srv.URL+"/kyle_chat.Chat/Other", "application/grpc-web-text", strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	resp.Body.Close()
	if resp.StatusCode != http.StatusNotFound {
		t.Errorf("another method answered %d", resp.StatusCode)
	}
}

func readAll(t *testing.T, resp *http.Response) string {
	t.Helper()
	var b strings.Builder
	if _, err := bufio.NewReader(resp.Body).WriteTo(&b); err != nil {
		t.Fatal(err)
	}
	return b.String()
}
