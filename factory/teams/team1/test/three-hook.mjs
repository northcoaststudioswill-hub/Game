import { registerHooks } from 'node:module';
registerHooks({ resolve(s, c, n) { return s === 'three' ? n(new URL('../offseason/three.module.min.js', import.meta.url).href, c) : n(s, c); } });
