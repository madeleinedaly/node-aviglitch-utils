#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import path from 'path';

const [input, output] = process.argv.slice(2);
const a = AviGlitch.open(path.resolve(process.cwd(), input));

let deltas = [];
a.frames.each_with_index((f, i) => {
  if (f.is_deltaframe) deltas.push(i);
});

const q = a.frames.slice(0, 6);

for (let t = 0; t < 100; t++) {
  const i = deltas[Math.floor(Math.random() * deltas.length)];
  const x = a.frames.slice(i, i + 1);
  q.concat(x.mul(Math.floor(Math.random() * 50)));
}

const dst = path.resolve(process.cwd(), output || 'out.avi');
AviGlitch.open(q).output(dst, true, () => process.exit());
