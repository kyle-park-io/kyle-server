package main

import (
	"fmt"
	"net"
	"net/http"
	"net/url"
	"os"

	"ingress-reverse-proxy/assets"
	"ingress-reverse-proxy/handlers"
	"ingress-reverse-proxy/logger"
	"ingress-reverse-proxy/middleware"
	"ingress-reverse-proxy/redirect"
	"ingress-reverse-proxy/scheduler"
	"ingress-reverse-proxy/types"
	"ingress-reverse-proxy/utils"
)

// examplesLinks is the route table of the example run, relative to ROOT_PATH.
const examplesLinks = "/config/examples-links.yaml"

// runExamples serves the site the way prod does, minus TLS, on a loopback
// address, in front of the example services script/server starts
// (docs/decisions/0002). Every route it can reach must be on this computer:
// a link to anywhere else stops it before it listens.
func runExamples() {
	root := os.Getenv("ROOT_PATH")
	addr := os.Getenv("PROXY_ADDR")
	if addr == "" {
		addr = "127.0.0.1:4341"
	}

	link, err := utils.LoadLinksConf(root + examplesLinks)
	if err != nil {
		logger.Log.Fatal("Failed to start server: ", err)
	}
	if err := CheckExampleLinks(link.List); err != nil {
		logger.Log.Fatal("Failed to start server: ", err)
	}
	for _, l := range link.List {
		lCopy := l
		redirect.Redirects[l.Route] = &lCopy
	}

	if missing := assets.UseRoot(root); len(missing) > 0 {
		logger.Log.Warnw("these site files are not in this clone and answer 404; scripts/build.sh and scripts/build-cv.sh make them",
			"files", missing)
	}
	if err := assets.InitCache(); err != nil {
		logger.Log.Fatal("Failed to start server: ", err)
	}

	scheduler.RunScheduler()

	mux := http.NewServeMux()
	mux.HandleFunc("/", handlers.MainHandler)
	logger.Log.Info("Starting the example HTTP server on ", addr)
	if err := http.ListenAndServe(addr, middleware.Middleware(mux)); err != nil {
		logger.Log.Fatal("Failed to start server: ", err)
	}
}

// CheckExampleLinks refuses a route table that reaches past this computer, so
// an edit to examples-links.yaml cannot point the example run at the cluster
// or at jungho.dev.
func CheckExampleLinks(links []types.Config) error {
	for _, l := range links {
		if l.Url == "" {
			continue
		}
		u, err := url.Parse(l.Url)
		if err != nil {
			return fmt.Errorf("%s: %w", l.Name, err)
		}
		ip := net.ParseIP(u.Hostname())
		if ip == nil || !ip.IsLoopback() {
			return fmt.Errorf("%s points at %s; the example run only talks to 127.0.0.1", l.Name, l.Url)
		}
	}
	return nil
}
