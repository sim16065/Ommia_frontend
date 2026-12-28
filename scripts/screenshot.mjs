// 목 모드로 띄운 화면을 375px·1280px로 캡처한다.
// 사용: npm run mock (다른 터미널) → npm run screenshot -- [출력폴더]
// Playwright는 의존성에 넣지 않았다. 처음 한 번: npm i --no-save playwright && npx playwright install chromium
import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const OUT_DIR = process.argv[2] || 'screenshots';

const PAGES = [
    ['index', '/html/index.html'],
    ['board', '/html/board.html?id=25'],
    ['board-write', '/html/board-write.html'],
    ['login', '/html/login.html'],
    ['signup', '/html/signup.html'],
    ['modify-info', '/html/modifyInfo.html'],
];

const VIEWPORTS = [
    ['mobile', { width: 375, height: 812 }],
    ['desktop', { width: 1280, height: 800 }],
];

await mkdir(OUT_DIR, { recursive: true });
const browser = await chromium.launch();

for (const [vpName, viewport] of VIEWPORTS) {
    for (const [name, path] of PAGES) {
        // 화면마다 새 컨텍스트: 로그인 토큰이 다른 화면에 섞이지 않게
        const context = await browser.newContext({ viewport });
        const page = await context.newPage();
        await page.goto(BASE_URL + path, { waitUntil: 'networkidle' });
        await page.screenshot({ path: `${OUT_DIR}/${name}-${vpName}.png`, fullPage: true });
        await context.close();
        console.log(`${name}-${vpName}.png`);
    }
}

await browser.close();
