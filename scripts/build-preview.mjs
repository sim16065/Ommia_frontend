// develop 미리보기용 정적 사이트를 dist/에 만든다. (GitHub Pages)
// 목 데이터로 동작하고, 프로젝트 페이지 하위 경로(BASE_PATH)에 맞게 절대 경로를 바꾼다.
// 사용: BASE_PATH=/Ommia_frontend node scripts/build-preview.mjs
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'fs/promises';
import { join, extname } from 'path';

const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const OUT = 'dist';
const DIRS = ['html', 'css', 'js', 'component', 'api', 'utils', 'public'];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const dir of DIRS) await cp(dir, join(OUT, dir), { recursive: true });

// app.js의 /config.js를 정적 파일로 대신함
const mock = await readFile('mock/mock-api.js', 'utf8');
await writeFile(
    join(OUT, 'config.js'),
    `window.__APP_CONFIG__ = { API_BASE_URL: '/mock-api' };\n${mock}`,
);

// 루트 절대 경로('/html/...', '/public/...', '/config.js', '/')에 BASE_PATH 붙이기
const rewrite = text =>
    text
        .replace(/(["'`(])\/(html|public)\//g, `$1${BASE}/$2/`)
        .replace(/(["'`])\/config\.js/g, `$1${BASE}/config.js`)
        .replace(/(location\.href\s*=\s*)(['"])\/\2/g, `$1$2${BASE}/html/index.html$2`);

const walk = async dir => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) await walk(path);
        else if (['.html', '.js', '.css'].includes(extname(path))) {
            await writeFile(path, rewrite(await readFile(path, 'utf8')));
        }
    }
};
await walk(OUT);

await writeFile(
    join(OUT, 'index.html'),
    `<meta http-equiv="refresh" content="0; url=${BASE}/html/index.html">\n`,
);
await writeFile(join(OUT, '.nojekyll'), '');
console.log(`dist/ 생성 (BASE_PATH=${BASE || '/'})`);
