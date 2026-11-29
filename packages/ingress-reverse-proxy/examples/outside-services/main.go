// Command outside-services runs the example counter server and chat relay
// that script/server puts behind the example proxy (docs/decisions/0002).
// It listens on 127.0.0.1 only.
//
//	outside-services -views .work/examples/views.json            examples
//	outside-services -views .work/examples/views.json -empty     nobody online
package main

import (
	"encoding/json"
	"flag"
	"log"
	"net"
	"net/http"
	"os"

	"ingress-reverse-proxy/examples"
)

func main() {
	counterAddr := flag.String("counter", "127.0.0.1:4352", "address of the example counter server")
	chatAddr := flag.String("chat", "127.0.0.1:4353", "address of the example chat relay")
	viewsFile := flag.String("views", "", "JSON file of read counts by post slug, written by script/setup")
	empty := flag.Bool("empty", false, "start with nobody online; only the people who open the site count")
	flag.Parse()

	seed := examples.Seed{Views: map[string]int64{}}
	if !*empty {
		seed.Visitors = examples.ExampleVisitors()
	}
	if *viewsFile != "" {
		blob, err := os.ReadFile(*viewsFile)
		switch {
		case os.IsNotExist(err):
			log.Printf("no read counts at %s, so every post starts at 0; script/setup writes this file", *viewsFile)
		case err != nil:
			log.Fatalf("reading %s: %v", *viewsFile, err)
		default:
			if err := json.Unmarshal(blob, &seed.Views); err != nil {
				log.Fatalf("%s is not a JSON object of slug to count: %v", *viewsFile, err)
			}
		}
	}

	counter := examples.NewCounter(seed, nil)
	ln, err := net.Listen("tcp", *counterAddr)
	if err != nil {
		log.Fatalf("example counter server: %v", err)
	}
	go func() { log.Fatal(counter.Serve(ln)) }()
	log.Printf("example counter server on %s: %d visitors online, read counts for %d posts", *counterAddr, len(seed.Visitors), len(seed.Views))

	log.Printf("example chat relay on %s", *chatAddr)
	log.Fatal(http.ListenAndServe(*chatAddr, examples.ChatHandler()))
}
