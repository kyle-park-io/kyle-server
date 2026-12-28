package assets

var assetsForDev = map[string]*Asset{
	// root
	"/favicon.ico": {contentType: "image/x-icon", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/favicon.ico"},
	"/robots.txt":  {contentType: "text/plain", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/robots.txt"},
	"/sitemap.xml": {contentType: "text/xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/sitemap.xml"},
	"/ads.txt":     {contentType: "text/plain", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/ads.txt"},
	// site ownership for Google Search Console and Naver Search Advisor; both recheck it, so keep them
	"/google9f62a9c82acabd69.html":                {contentType: "text/html", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/google9f62a9c82acabd69.html"},
	"/naver03184505c881f733b84344e59aed0666.html": {contentType: "text/html", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/naver03184505c881f733b84344e59aed0666.html"},
	// IndexNow key (blog-backend/scripts/indexnow.mjs); public by design
	"/231631ec7ef199a4178c5cd2fd5cbc90.txt": {contentType: "text/plain; charset=utf-8", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/231631ec7ef199a4178c5cd2fd5cbc90.txt"},
	// well-known (RFC 9116)
	"/.well-known/security.txt": {contentType: "text/plain", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/root/security.txt"},
	// svg
	"/home.svg":          {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/home.svg"},
	"/notion-icon.svg":   {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/notion-icon.svg"},
	"/medium-icon.svg":   {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/medium-icon.svg"},
	"/chat2-bg.svg":      {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/chat2-bg.svg"},
	"/duck-bg.svg":       {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/duck-bg.svg"},
	"/telegram-icon.svg": {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/telegram-icon.svg"},
	"/x-icon.svg":        {contentType: "image/svg+xml", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/x-icon.svg"},
	// webp
	"/gopher1-bg.webp": {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/gopher1-bg.webp"},
	"/dex-bg.webp":     {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/dex-bg.webp"},
	"/kyle-b-bg.webp":  {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/kyle-b-bg.webp"},
	// png
	"/linkedin-icon.png": {contentType: "image/png", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/linkedin-icon.png"},
	"/github-icon.png":   {contentType: "image/png", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/github-icon.png"},
	"/khu-icon.png":      {contentType: "image/png", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/khu-icon.png"},
	"/mantle-icon.png":   {contentType: "image/png", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/mantle-icon.png"},
	// jpg
	"/404-bg.jpg":         {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/404-bg.jpg"},
	"/blog-bg.jpg":        {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/blog-bg.jpg"},
	"/cat-bg.jpg":         {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/cat-bg.jpg"},
	"/chat-bg.jpg":        {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/chat-bg.jpg"},
	"/defi-bg.jpg":        {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/defi-bg.jpg"},
	"/github-bg.jpg":      {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/github-bg.jpg"},
	"/gopher2-bg.jpg":     {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/gopher2-bg.jpg"},
	"/kyle-bg.webp":       {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/kyle/kyle-bg.webp"},
	"/linkedin-bg.jpg":    {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/linkedin-bg.jpg"},
	"/profile-bg.jpg":     {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/profile-bg.jpg"},
	"/chart-bg.jpg":       {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/chart-bg.jpg"},
	"/staking-bg.jpg":     {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/staking-bg.jpg"},
	"/swap-bg.jpg":        {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/swap-bg.jpg"},
	"/bridge-bg.jpg":      {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/bridge-bg.jpg"},
	"/bitcoin-bg.jpg":     {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/bitcoin-bg.jpg"},
	"/chain-bg.jpg":       {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/chain-bg.jpg"},
	"/wedding-bg.jpg":     {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/wedding-bg.jpg"},
	"/distributed-bg.jpg": {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/distributed-bg.jpg"},
	"/timestamp-bg.jpg":   {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/timestamp-bg.jpg"},
	// jpeg
	"/tracker-bg.jpeg": {contentType: "image/jpeg", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/tracker-bg.jpeg"},
	// devrel event photos
	// Not required by the site: the SolidJS app imports these through the
	// @public alias, so webpack bundles them and serves them from
	// /blog-static. Registered here only so the originals stay reachable at
	// a stable root path.
	"/devrel/campus-ajou.webp":             {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-ajou.webp"},
	"/devrel/campus-ewha.webp":             {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-ewha.webp"},
	"/devrel/campus-inha.webp":             {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-inha.webp"},
	"/devrel/campus-kaist.webp":            {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-kaist.webp"},
	"/devrel/campus-korea-university.webp": {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-korea-university.webp"},
	"/devrel/campus-kwangwoon.webp":        {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-kwangwoon.webp"},
	"/devrel/campus-skku.webp":             {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/campus-skku.webp"},
	"/devrel/hackerhouse-session.webp":     {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/hackerhouse-session.webp"},
	"/devrel/hackerhouse-workshop.webp":    {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/hackerhouse-workshop.webp"},
	"/devrel/hero-workshop.webp":           {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/hero-workshop.webp"},
	"/devrel/mogakko.webp":                 {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/mogakko.webp"},
	"/devrel/onboarding-livebuild.webp":    {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/onboarding-livebuild.webp"},
	"/devrel/onboarding-session.webp":      {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/onboarding-session.webp"},
	"/devrel/q402-graph.webp":              {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/q402-graph.webp"},
	"/devrel/q402-group.webp":              {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/q402-group.webp"},
	"/devrel/q402-keynote.webp":            {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/q402-keynote.webp"},
	"/devrel/q402-session.webp":            {contentType: "image/webp", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/devrel/q402-session.webp"},
	// pdf
	"/cv/jungho_park_cv_latest.pdf":    {contentType: "application/pdf", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/cv/jungho_park_cv_latest.pdf"},
	"/cv/jungho_park_cv_latest_ko.pdf": {contentType: "application/pdf", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/cv/jungho_park_cv_latest_ko.pdf"},
	"/cv/jungho_park_cv_full.pdf":      {contentType: "application/pdf", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/cv/jungho_park_cv_full.pdf"},
	"/cv/jungho_park_cv_full_ko.pdf":   {contentType: "application/pdf", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/cv/jungho_park_cv_full_ko.pdf"},
	// leave-work-countdown app privacy policy. The store listings and the app link here.
	// The page is made by script/build-privacy-page in the private leave-work-countdown repo; edit it there.
	"/leave-work-countdown/privacy": {contentType: "text/html; charset=utf-8", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/leave-work-countdown/privacy.html"},
	// The previous version, kept as section 9 of the policy promises (from 2026-12-04 to 2026-12-04).
	"/leave-work-countdown/privacy/2026-12-04": {contentType: "text/html; charset=utf-8", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/leave-work-countdown/privacy-2026-12-04.html"},
	// The previous version, kept as section 9 of the policy promises (from 2026-12-05 to 2026-12-06).
	"/leave-work-countdown/privacy/2026-12-05": {contentType: "text/html; charset=utf-8", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/leave-work-countdown/privacy-2026-12-05.html"},
	// The previous version, listed at the top of the current policy as an earlier version (from 2026-12-07 to 2026-12-13).
	"/leave-work-countdown/privacy/2026-12-07": {contentType: "text/html; charset=utf-8", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/leave-work-countdown/privacy-2026-12-07.html"},
	// kyle-dex swagger
	"/dex/api-docs/favicon-32x32.png": {contentType: "image/png", dataPath: "/home/kyle/code/kyle-server/packages/ingress-reverse-proxy/public/swagger-favicon-32x32.png"},
}
