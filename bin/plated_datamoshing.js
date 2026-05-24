#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import path from 'path';

const [input, output] = process.argv.slice(2);
const a = AviGlitch.open(path.resolve(process.cwd(), input));

let keys = [];
a.frames.each_with_index((f, i) => {
  if (f.is_keyframe) keys.push(i);
});

keys.forEach(i => {
  let fa = a.frames.at(i);
  let fb = a.frames.at(i + 1);
  fb.data = fa.data;
  a.frames.insert(i, fb);
});

const dst = path.resolve(process.cwd(), output || 'out.avi');
a.output(dst, true, () => process.exit());
