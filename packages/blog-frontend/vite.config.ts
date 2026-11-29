import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';
import svgr from 'vite-plugin-svgr';

/*
  Production builds go through webpack (`yarn webpack-build-prod`), and only
  that config declared the `@public` alias. So `yarn dev` had been failing on
  every `@public/...` import — the DevRel page alone has fifteen — with
  "Are they installed?", which reads like a missing dependency rather than a
  missing alias. Mirror webpack.config.prod.js here so the dev server runs.
*/
export default defineConfig({
  base: '/blog-static',
  // webpack's EnvironmentPlugin defines this for the bundles; the dev server
  // needs it too (src/constants/constants.ts).
  define: {
    'process.env.SITE_EXAMPLES': JSON.stringify(
      process.env.SITE_EXAMPLES ?? '',
    ),
  },
  plugins: [solid(), svgr()],
  resolve: {
    alias: {
      '@public': fileURLToPath(new URL('./public', import.meta.url)),
    },
  },
  css: { postcss: './postcss.config.js' },
  build: {
    outDir: 'static',
    rollupOptions: {
      // input: {
      //   main: '/src/main.tsx',
      //   // myStaticPage: '/public/myStaticPage.html', // 정적 페이지 경로 추가
      // },
      output: {
        entryFileNames: `assets/[name].blog.js`, // JavaScript 파일의 이름 패턴
        chunkFileNames: `assets/[name].blog.js`, // 비동기 청크 파일의 이름 패턴
        assetFileNames: `assets/[name].blog.[ext]`, // CSS, 이미지 등의 파일 이름 패턴
      },
    },
  },
});
