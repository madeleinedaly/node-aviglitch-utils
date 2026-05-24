#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import meow from 'meow';
import path from 'path';
import { mktmpdir, runcmd } from './helper.js';

const bufferReplace = (buf, search, replace) => {
  const s = Buffer.from(search);
  const r = Buffer.from(replace);
  let i = buf.indexOf(s);
  while (i !== -1) { r.copy(buf, i); i = buf.indexOf(s, i + r.length); }
  return buf;
};

const cli = meow(`
  Usage
    $ snow <infile> -o <outfile> [-s <n> -d <n> --debug]

  Options
    --output, -o   Set output file name
    --start, -s    Set start position of the video by seconds
    --duration, -d Set duration of the result video by seconds
    --debug        Flag for debugging [default: false]
    --help, -h     Show this help
`, {
  importMeta: import.meta,
  flags: {
    output: { type: 'string', shortFlag: 'o' },
    start: { type: 'number', shortFlag: 's' },
    duration: { type: 'number', shortFlag: 'd' },
    debug: { type: 'boolean', default: false }
  }
});

const tmpdir = mktmpdir(cli.flags.debug);
const other_options = [];
if (cli.flags.start) other_options.push('-ss', cli.flags.start);
if (cli.flags.duration) other_options.push('-t', cli.flags.duration);
const snowfile = path.join(tmpdir, 'snow.avi');
await runcmd('ffmpeg', ['-i', cli.input.shift(), ...other_options, '-strict', '-2', '-c:v', 'snow', '-pix_fmt', 'yuv420p', '-y', '-q:v', '1', '-an', snowfile]);
const a = AviGlitch.open(snowfile);
a.glitch('keyframe', f => bufferReplace(f, String(Math.floor(Math.random() * 10)), 'a'));
const glitchfile = path.join(tmpdir, 'glitch.avi');
a.output(glitchfile, true, async () => {
  await runcmd('ffmpeg', ['-i', glitchfile, '-an', '-q:v', '0', cli.flags.output]);
  process.exit();
});
