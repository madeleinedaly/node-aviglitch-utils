#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import path from 'path';

const [input, output] = process.argv.slice(2);
const a = AviGlitch.open(path.resolve(process.cwd(), input));

let prev = null;
a.glitch('keyframe', frame => {
  const x = prev || frame;
  prev = frame;
  return x;
});

const dst = path.resolve(process.cwd(), output || 'out.avi');
a.output(dst, true, () => process.exit());
