import { createStore } from 'solid-js/store';

/*
  SITE_EXAMPLES is '1' only in the bundle script/setup builds for the
  example run, which serves the page through the example ingress proxy on a
  127.0.0.1 port. In that bundle every address is the page's own origin, so
  nothing in it points at jungho.dev, and the presence socket is opened
  because a proxy is in front to answer it. It wins over NODE_ENV.
*/
const isExamples = process.env.SITE_EXAMPLES === '1';
const isProd = !isExamples && process.env.NODE_ENV === 'production';
const ownOrigin = typeof window === 'undefined' ? '' : window.location.origin;

const pick = (examples: string, prod: string, dev: string): string =>
  isExamples ? examples : isProd ? prod : dev;

const [globalState, setGlobalState] = createStore({
  ingress_reverse_proxy_url: pick(
    ownOrigin,
    'https://jungho.dev',
    'http://localhost:8080',
  ),
  ingress_reverse_proxy_websocket_url: pick(
    ownOrigin.replace(/^http/, 'ws'),
    'wss://jungho.dev',
    'ws://localhost:8080',
  ),
  /**
   * Whether an ingress proxy is in front of this page to answer /ws. A dev
   * server (`yarn dev`, webpack serve) has none.
   */
  presence_enabled: isExamples || isProd,
  url: pick(ownOrigin, 'https://jungho.dev', 'http://localhost:3002'),
  api_url: pick(
    `${ownOrigin}/api-blog`,
    'https://jungho.dev/api-blog',
    'https://jungho.dev/api-blog',
  ),
  grpc_url: pick('/api-chat', 'https://jungho.dev/api-chat', '/api-chat'),
});

export { globalState, setGlobalState };
