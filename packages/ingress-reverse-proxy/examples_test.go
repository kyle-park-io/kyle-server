package main

import (
	"os"
	"strings"
	"testing"

	"gopkg.in/yaml.v3"

	"ingress-reverse-proxy/types"
)

// TestExampleLinksStayOnThisComputer reads the example route table the way
// runExamples does and fails if it reaches past 127.0.0.1 or lacks a route
// one of the screens calls.
func TestExampleLinksStayOnThisComputer(t *testing.T) {
	blob, err := os.ReadFile("config/examples-links.yaml")
	if err != nil {
		t.Fatal(err)
	}
	var links types.Configs
	if err := yaml.Unmarshal(blob, &links); err != nil {
		t.Fatal(err)
	}
	if err := CheckExampleLinks(links.List); err != nil {
		t.Fatal(err)
	}
	routes := map[string]bool{}
	for _, l := range links.List {
		routes[l.Route] = true
	}
	// /, /blog and /blog-static: the pages. /ws: presence. /redis-tcp: the
	// presence poll. /api-views: read counts. /api-chat: the chat page.
	for _, r := range []string{"/", "/blog", "/blog-static", "/ws", "/redis-tcp", "/api-views", "/api-chat"} {
		if !routes[r] {
			t.Errorf("examples-links.yaml has no %s route", r)
		}
	}
}

func TestCheckExampleLinksRefusesAnotherHost(t *testing.T) {
	for _, url := range []string{
		"https://jungho.dev",
		"http://site-app-server-service.default.svc.cluster.local:8080",
		"http://localhost:4351",
	} {
		err := CheckExampleLinks([]types.Config{{Name: "default", Route: "/", Url: url}})
		if err == nil || !strings.Contains(err.Error(), "127.0.0.1") {
			t.Errorf("%s was allowed (%v)", url, err)
		}
	}
}
