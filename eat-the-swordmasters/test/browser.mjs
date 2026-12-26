// The browser the page tests play in. `npm install` brings Playwright, and `npx playwright install chromium` brings a browser for it, once. Where there is
// already one for the whole machine, that is used instead. CHROME=/path/to/chrome uses any other.
import { createRequire } from 'module';
const find = () => {
  for (const from of [import.meta.url, '/'])
    try {
      return createRequire(from)('playwright');
    } catch (e) {
      if (e.code !== 'MODULE_NOT_FOUND') throw e;
    }
  throw new Error('These tests need a browser: npm install, and then npx playwright install chromium');
};
const { chromium: real } = find();
export const chromium = {
  launch: (o = {}) => real.launch(process.env.CHROME ? { executablePath: process.env.CHROME, ...o } : o),
};
