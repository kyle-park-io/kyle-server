package assets

import (
	"os"
	"sort"
	"strings"
)

// UseRoot serves the production file table from root instead of /app.
//
// The production table names every file under /app, where the Dockerfile
// copies public/; the development table names a path on one computer. The
// example run (PROXY_ENV=examples, started by script/server) can live in any
// clone, so it takes the production table and puts the clone's own
// packages/ingress-reverse-proxy folder where /app was. A file the clone does
// not have is left out of the table rather than stopping the proxy, and its
// path is returned so the caller can say what is missing.
func UseRoot(root string) (missing []string) {
	table := make(map[string]*Asset, len(assetsForProd))
	for route, asset := range assetsForProd {
		path := strings.TrimSuffix(root, "/") + strings.TrimPrefix(asset.dataPath, "/app")
		if _, err := os.Stat(path); err != nil {
			missing = append(missing, path)
			continue
		}
		table[route] = &Asset{contentType: asset.contentType, dataPath: path}
	}
	assets = table
	sort.Strings(missing)
	return missing
}
