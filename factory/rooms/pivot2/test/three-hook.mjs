import { registerHooks } from 'node:module';
registerHooks({ resolve(s, c, n) { return s === 'three' ? n(new URL('../game/three.module.min.js', import.meta.url).href, c) : n(s, c); } });
