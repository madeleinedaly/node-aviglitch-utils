#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import meow from 'meow';
import path from 'path';
import fs from 'fs';
import { runcmd, uid } from './helper.js';

const cli = meow(`
  Usage
    $ oilpainting <infile> [-o <outfile> -u <unit> -s <step>]

  Options
    --output, -o  Set output file name [default: out.avi]
    --unit, -u    Set unit size [default: 3]
    --step, -s    Set step size [default: 1]
    --help, -h    Show this help
`, {
  importMeta: import.meta,
  flags: {
    output: { type: 'string', shortFlag: 'o', default: 'out.avi' },
    unit: { type: 'string', shortFlag: 'u', default: '3' },
    step: { type: 'string', shortFlag: 's', default: '1' }
  }
});

const [unit, step] = [cli.flags.unit, cli.flags.step].map(v => parseInt(v, 10));
const tmp = `${uid()}.avi`;
await runcmd('ffmpeg', ['-i', cli.input.shift(), '-an', '-vcodec', 'copy', '-r', '30', tmp]);
const g = AviGlitch.open(tmp);
g.glitch('keyframe', x => null);

let q = null;
const size = g.frames.size();
for (let i = 0; i < Math.ceil(size / step); i++) {
  const pos = i * step;
  const f = g.frames.slice(pos, pos + unit);
  if (q === null) {
    q = f;
  } else {
    q.concat(f);
  }
  console.log(`>> ${String(pos).padStart(String(size).length, '0')}/${size}`);
}

AviGlitch.open(q).output(cli.flags.output, true, () => process.exit());
fs.unlinkSync(tmp);
