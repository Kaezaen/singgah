// Pushes places apart until every pair separates at the closest zoom on the smallest phone, without leaving their side of the shore or stepping behind a landmark.
import { readFileSync, writeFileSync } from 'node:fs';
const A = JSON.parse(readFileSync('page/at.json')), ids = Object.keys(A.at), LEAST = [23, 37], X = [[60, 1556], [72, 706]];
const wet = (p, c) => { let i = 1; while (i < c.length - 1 && c[i][0] < p[1]) i++; const [a, b] = c[i - 1], [d, e] = c[i]; return p[0] < b + ((e - b) * (p[1] - a)) / (d - a); };
for (const s of [0, 1]) {
  const c = A.coast[s], from = Object.fromEntries(ids.map((k) => [k, [...A.at[k][s]]])), pos = Object.fromEntries(ids.map((k) => [k, [...A.at[k][s]]])), sea = Object.fromEntries(ids.map((k) => [k, wet(from[k], c)]));
  const under = (p) => Object.values(A.marks).some((m) => m.rows[s].some(([l, t, w, h]) => p[0] > m.at[s][0] + l - 6 && p[0] < m.at[s][0] + l + w + 6 && p[1] > m.at[s][1] + t && p[1] < m.at[s][1] + t + h + 6));
  const start = Object.fromEntries(ids.map((k) => [k, under(from[k])])); if (Object.values(start).some(Boolean)) console.log(s, 'behind a landmark', ids.filter((k) => start[k]).join(' '));
  const ok = (k, p) => p[0] >= X[s][0] && p[0] <= X[s][1] && wet(p, c) === sea[k] && (start[k] || !under(p));
  let n = 0, bad = 1;
  while (bad && n++ < 4000) { bad = 0; for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const a = pos[ids[i]], b = pos[ids[j]], dx = b[0] - a[0] || 0.01, dy = b[1] - a[1] || 0.01, d = Math.hypot(dx, dy); if (d >= LEAST[s]) continue; bad++; const m = Math.min(1.5, (LEAST[s] + 0.6 - d) / 2), t = (n % 7) * 0.12 - 0.36, ux = (dx * Math.cos(t) - dy * Math.sin(t)) / d, uy = (dx * Math.sin(t) + dy * Math.cos(t)) / d; const na = [a[0] - ux * m, a[1] - uy * m], nb = [b[0] + ux * m, b[1] + uy * m]; if (ok(ids[i], na)) pos[ids[i]] = na; if (ok(ids[j], nb)) pos[ids[j]] = nb; } }
  const moved = ids.map((k) => [k.slice(7), Math.round(Math.hypot(pos[k][0] - from[k][0], pos[k][1] - from[k][1]))]).filter((q) => q[1] > 0).sort((a, b) => b[1] - a[1]);
  console.log(['wide', 'tall'][s], 'rounds', n, 'left', bad, 'moved', moved.length, moved.slice(0, 12).map((q) => q.join(' ')).join(', '));
  for (const k of ids) A.at[k][s] = pos[k].map(Math.round);
}
writeFileSync('page/at.json', JSON.stringify(A));
