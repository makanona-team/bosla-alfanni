// ملاحظات النسخة من news.js: users | dev | title
import { readFileSync } from 'node:fs'; const N = new Function(readFileSync(new URL('../app/src/main/assets/www/news.js', import.meta.url), 'utf8') + ';return NEWS')(); const n = N[0], v = process.argv[3];
if (v && n.v !== v) { console.error(`::error::news.js أول نسخة فيه ${n.v} والتطبيق ${v}`); process.exit(1); }
console.log((process.argv[2] === 'dev' ? n.d : (n.u.length ? n.u : ['تحسينات في الأداء والاستقرار'])).join('\n'));
