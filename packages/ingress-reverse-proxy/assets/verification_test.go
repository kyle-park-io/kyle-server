package assets

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// Google and Naver read a file at the site root to confirm who owns the site.
// A route left out of either table falls through to the site app, which
// answers 200 with the home page, so ownership fails without an error.
func TestVerificationFilesAreServedAtTheRoot(t *testing.T) {
	files, err := filepath.Glob("../public/root/google*.html")
	if err != nil {
		t.Fatal(err)
	}
	naver, err := filepath.Glob("../public/root/naver*.html")
	if err != nil {
		t.Fatal(err)
	}
	if len(files) == 0 {
		t.Fatal("no Google verification file in public/root")
	}
	for _, file := range append(files, naver...) {
		name := filepath.Base(file)
		data, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(data), "site-verification: "+name) {
			t.Errorf("%s does not name itself: %q", name, data)
		}
		for table, entries := range map[string]map[string]*Asset{"prod": assetsForProd, "dev": assetsForDev} {
			asset, ok := entries["/"+name]
			if !ok {
				t.Errorf("%s table has no route for /%s", table, name)
				continue
			}
			if !strings.HasPrefix(asset.contentType, "text/html") || !strings.HasSuffix(asset.dataPath, "/public/root/"+name) {
				t.Errorf("%s table serves /%s as %s from %s", table, name, asset.contentType, asset.dataPath)
			}
		}
	}
}
