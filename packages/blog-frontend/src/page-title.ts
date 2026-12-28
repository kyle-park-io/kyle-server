import pages from './pages.json';

/** Title of the page at a path; the server sends the same one in the HTML. */
export function titleOf(path: string): string {
  const clean = path.length > 1 ? path.replace(/\/$/, '') : path;
  return (
    pages.find((page) => page.path === clean)?.title ??
    'Page Not Found | jungho.dev'
  );
}
