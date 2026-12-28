package handlers

import (
	"net"
	"net/http"
	"strings"

	"ingress-reverse-proxy/logger"
)

// RedirectToHTTPS sends a plain-HTTP request to the same host and path over
// HTTPS on the default port. It used to build the target from
// constants.HTTPPort, so http://jungho.dev/ads.txt answered
// https://jungho.dev:80/ads.txt, which no TLS server listens on (checked
// 2026-11-28: curl fails with "wrong version number"). Any port in the
// request's Host is dropped for the same reason.
func RedirectToHTTPS(w http.ResponseWriter, r *http.Request) {
	httpsURL := "https://" + canonicalHost(r.Host) + r.URL.RequestURI()
	logger.Log.Info("redirect http to https: ", httpsURL)
	http.Redirect(w, r, httpsURL, http.StatusMovedPermanently)
}

const siteHost = "jungho.dev"

// canonicalHost drops the port, and the www of the site's own name.
func canonicalHost(host string) string {
	if h, _, err := net.SplitHostPort(host); err == nil {
		host = h
	}
	if strings.EqualFold(host, "www."+siteHost) {
		return siteHost
	}
	return host
}

// RedirectWWW sends www.jungho.dev to the same path on jungho.dev and passes
// every other host on. Both names used to answer 200 with the same pages, so
// search engines saw two copies of the site.
func RedirectWWW(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		host := canonicalHost(r.Host)
		if host == siteHost && strings.HasPrefix(strings.ToLower(r.Host), "www.") {
			http.Redirect(w, r, "https://"+host+r.URL.RequestURI(), http.StatusMovedPermanently)
			return
		}
		next.ServeHTTP(w, r)
	})
}
