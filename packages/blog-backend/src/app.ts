import express from 'express';
import helmet from 'helmet';
import { existsSync } from 'fs';
import * as path from 'path';
import apiRouter from './routes/api';
import { serverConfig } from './config/server.config';
import { mountBlog } from './blog/serve';

export interface AppOptions {
  /** Directory holding the built astro output that is served at /blog. */
  blogDist: string;
  /** Directory holding the SPA webpack build, served at /blog-static. */
  spaStatic: string;
}

export function createApp(options: AppOptions): express.Express {
  const app = express();

  app.use(helmet({ contentSecurityPolicy: false }));

  // Static blog. Must come before the SPA catch-all.
  mountBlog(app, options.blogDist);

  // SPA assets.
  app.use('/blog-static', express.static(options.spaStatic));

  app.use('/api', apiRouter);

  // An unmatched API path must 404 as an API, not fall through to the SPA
  // shell — otherwise every deleted blog endpoint would still answer 200 with
  // a page of HTML, which is worse than being gone.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'not found' });
  });

  // The pages of the SPA. webpack writes one HTML file per page, each with its
  // own title and description (packages/blog-frontend/spa-pages.js).
  app.get('/', (_req, res) => {
    res.sendFile(path.join(options.spaStatic, 'index.html'));
  });
  app.get('/:page([a-z0-9-]+)', (req, res, next) => {
    const file = path.join(
      options.spaStatic,
      'pages',
      `${req.params.page}.html`,
    );
    if (!existsSync(file)) {
      next();
      return;
    }
    res.sendFile(file);
  });

  // Any other address is no page. The SPA still boots and shows its own "Page
  // Not Found", but the status has to say so too: a 200 here is a soft 404,
  // which search engines report as an error.
  app.get('*', (_req, res) => {
    const file = path.join(options.spaStatic, '404.html');
    res
      .status(404)
      .sendFile(
        existsSync(file) ? file : path.join(options.spaStatic, 'index.html'),
      );
  });

  return app;
}

function start(): void {
  const config = serverConfig();
  // PORT and SPA_STATIC are set by script/server, which runs this server
  // with the example blog and an example SPA bundle kept under .work/; the
  // image sets neither and gets the config port and ../static as before.
  const port = process.env.PORT ?? config.server.port;

  const app = createApp({
    blogDist: process.env.BLOG_DIST ?? '/usr/src/app/blog-dist',
    spaStatic: process.env.SPA_STATIC ?? path.join(__dirname, '../static'),
  });

  const onListen = (): void => {
    console.log(`Server is running on http://localhost:${port}`);
  };
  // HOST keeps the example run on 127.0.0.1; unset, it listens everywhere.
  const host = process.env.HOST;
  if (host !== undefined) {
    app.listen(Number(port), host, onListen);
  } else {
    app.listen(port, onListen);
  }
}

// `node dist/app.js` starts the server; importing the module does not.
if (require.main === module) {
  start();
}
