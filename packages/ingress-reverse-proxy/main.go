package main

import (
	cryptotls "crypto/tls"
	"fmt"
	"net/http"
	"os"
	"time"

	"ingress-reverse-proxy/assets"
	"ingress-reverse-proxy/constants"
	"ingress-reverse-proxy/handlers"
	"ingress-reverse-proxy/internal/config"
	"ingress-reverse-proxy/logger"
	"ingress-reverse-proxy/middleware"
	"ingress-reverse-proxy/redirect"
	"ingress-reverse-proxy/scheduler"
	"ingress-reverse-proxy/tls"
	"ingress-reverse-proxy/utils"
)

// TODO: optimize HTTP/HTTPS branching in main function
func main() {

	// config
	// PROXY_ENV is set only by script/server ("examples"); every image and
	// every other start leaves it empty and gets "prod", as before.
	env := os.Getenv("PROXY_ENV")
	if env == "" {
		env = "prod"
	}
	isServiceConnected := true
	config.SetEnv(env)

	switch env {
	case "dev":
		// HTTP server
		httpRedirectMux := http.NewServeMux()

		switch isServiceConnected {
		case false:
			httpRedirectMux.HandleFunc("/", handlers.ProxyHandler)

			logger.Log.Info("Starting HTTP server on port:", constants.DevHTTPPort)
			err := http.ListenAndServe(fmt.Sprintf(":%d", constants.DevHTTPPort), httpRedirectMux)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
		case true:
			// link
			link, err := utils.LoadLinksConf(constants.DevLinks)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
			for _, l := range link.List {
				lCopy := l
				redirect.Redirects[l.Route] = &lCopy
			}

			// cache
			err = assets.InitCache()
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}

			// scheduler
			scheduler.RunScheduler()

			httpRedirectMux.HandleFunc("/", handlers.MainHandler)
			// set middleware
			enhancedMux := middleware.Middleware(httpRedirectMux)

			logger.Log.Info("Starting HTTP server on port:", constants.DevHTTPPort)
			err = http.ListenAndServe(fmt.Sprintf(":%d", constants.DevHTTPPort), enhancedMux)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
		}

	case "prod-dev":
		// HTTP server
		httpRedirectMux := http.NewServeMux()

		switch isServiceConnected {
		case false:
			httpRedirectMux.HandleFunc("/", handlers.BasicHandler)

			logger.Log.Info("Starting HTTP server on port:", constants.HTTPPort)
			err := http.ListenAndServe(fmt.Sprintf(":%d", constants.HTTPPort), httpRedirectMux)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
		case true:
			// link
			link, err := utils.LoadLinksConf(constants.DevLinks)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
			for _, l := range link.List {
				lCopy := l
				redirect.Redirects[l.Route] = &lCopy
			}

			// cache
			err = assets.InitCache()
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}

			// scheduler
			scheduler.RunScheduler()

			httpRedirectMux.HandleFunc("/", handlers.MainHandler)
			// set middleware
			enhancedMux := middleware.Middleware(httpRedirectMux)

			logger.Log.Info("Starting HTTP server on port:", constants.HTTPPort)
			err = http.ListenAndServe(fmt.Sprintf(":%d", constants.HTTPPort), enhancedMux)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
		}

	case "examples":
		runExamples()

	case "prod":
		// tls
		err := tls.CheckTLS()
		if err != nil {
			logger.Log.Fatal("Failed to start server: ", err)
		}

		// link
		link, err := utils.LoadLinksConf(constants.ProdLinks)
		if err != nil {
			logger.Log.Fatal("Failed to start server: ", err)
		}
		for _, l := range link.List {
			lCopy := l
			redirect.Redirects[l.Route] = &lCopy
		}

		// cache
		err = assets.InitCache()
		if err != nil {
			logger.Log.Fatal("Failed to start server: ", err)
		}

		// scheduler
		scheduler.RunScheduler()

		// HTTP server
		httpRedirectMux := http.NewServeMux()
		httpRedirectMux.HandleFunc("/", handlers.RedirectToHTTPS)
		go func() {
			logger.Log.Info("Starting HTTP server on port:", constants.HTTPPort)
			err := http.ListenAndServe(fmt.Sprintf(":%d", constants.HTTPPort), httpRedirectMux)
			if err != nil {
				logger.Log.Fatal("Failed to start server: ", err)
			}
		}()

		// HTTPS server
		httpsMux := http.NewServeMux()
		httpsMux.HandleFunc("/", handlers.MainHandler)
		// set middleware
		enhancedMux := handlers.RedirectWWW(middleware.Middleware(httpsMux))
		// certbot renews the certificate in place; pick it up without a restart
		certs, err := tls.NewCertReloader(constants.SSL_CERT_FILE, constants.SSL_KEY_FILE)
		if err != nil {
			logger.Log.Fatal("Failed to start server: ", err)
		}
		go certs.Watch(time.Hour)
		httpsServer := &http.Server{
			Addr:      fmt.Sprintf(":%d", constants.HTTPSPort),
			Handler:   enhancedMux,
			TLSConfig: &cryptotls.Config{GetCertificate: certs.GetCertificate},
		}
		logger.Log.Info("Starting HTTPS server on port:", constants.HTTPSPort)
		err = httpsServer.ListenAndServeTLS("", "")
		if err != nil {
			logger.Log.Fatal("Failed to start server: ", err)
		}

	default:
		logger.Log.Fatal("check env value!")
	}
}
