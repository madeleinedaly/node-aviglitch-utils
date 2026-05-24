#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import meow from 'meow';
import path from 'path';
import { mktmpdir, runcmd } from './helper.js';

const cli = meow(`
  Usage
    $ huffyuv <infile> -o <outfile> [-s <n> -d <n> -r <n-m> --debug]

  Options
    --output, -o    Set output file name
    --duration, -d  Set video duration by seconds. Prefer less than 60s [default: 30]
    --range, -r     Set range in height of the glitch effect (0 to 1, or "0.1-0.9") [default: 0.99]
    --start, -s     Set start position of the video by seconds
    --debug         Flag for debugging [default: false]
    --help, -h      Show this help
`, {
  importMeta: import.meta,
  flags: {
    output: { type: 'string', shortFlag: 'o' },
    duration: { type: 'number', shortFlag: 'd', default: 30 },
    range: { type: 'string', shortFlag: 'r', default: '0.99' },
    start: { type: 'number', shortFlag: 's' },
    debug: { type: 'boolean', default: false }
  }
});

const tmpdir = mktmpdir(cli.flags.debug);
const other_options = ['-t', cli.flags.duration];
if (cli.flags.start) other_options.push('-ss', cli.flags.start);
const huffyuvfile = path.join(tmpdir, 'huffyuv.avi');
await runcmd('ffmpeg', ['-i', cli.input.shift(), ...other_options, '-c:v', 'huffyuv', '-pix_fmt', 'yuv422p', '-y', '-q:v', '0', '-an', huffyuvfile]);
const a = AviGlitch.open(huffyuvfile);
const l = a.frames.size();
const pos = cli.flags.range.split('-');
pos[1] = pos[1] || pos[0];
const [sp, ep] = pos.map(parseFloat);
a.glitch_with_index((f, i) => {
  const p = i / l;
  const ratio = (ep - sp) * p + sp;
  return f.slice(0, (1 - ratio) * f.length);
});
const glitchfile = path.join(tmpdir, 'glitch.avi');
a.output(glitchfile, true, async () => {
  await runcmd('avconv', ['-i', glitchfile, '-an', '-q:v', '0', '-c:v', 'mpeg4', cli.flags.output]);
  process.exit();
});
