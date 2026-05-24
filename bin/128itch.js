#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import path from 'path';

const [input, output] = process.argv.slice(2);
const avi = AviGlitch.open(path.resolve(process.cwd(), input));

avi.glitch('videoframe', frame => {
  if (frame.length > 128) frame[128] = 0o00;
  return frame;
});

const dst = path.resolve(process.cwd(), output || 'out.avi');
avi.output(dst, true, () => process.exit());
