#!/usr/bin/env bun
import AviGlitch from 'aviglitch';
import meow from 'meow';
import path from 'path';
import fs from 'fs';
import { runcmd, mktmpdir } from './helper.js';

const cli = meow(`
  Usage
    $ squeeze <infile> -o <outfile> [-r <ratio> -b <file> --raw --debug]

  Options
    --output, -o  Set output file name
    --bfile, -b   Set a first frame image. JPEG or PNG
    --ratio, -r   Set how small to crush (given number part of) [default: 5]
    --raw         Keep output as no-keyframe avi [default: false]
    --debug       Flag for debugging [default: false]
    --help, -h    Show this help
`, {
  importMeta: import.meta,
  flags: {
    output: { type: 'string', shortFlag: 'o' },
    bfile: { type: 'string', shortFlag: 'b' },
    ratio: { type: 'string', shortFlag: 'r', default: '5' },
    raw: { type: 'boolean', default: false },
    debug: { type: 'boolean', default: false }
  }
});

const tmpdir = mktmpdir(cli.flags.debug);
const infile = cli.input.shift();
const info = await runcmd('ffmpeg', ['-i', infile]);
const size = (m => m ? [parseInt(m[1]), parseInt(m[2])] : [1024, 768])(info.match(/(\d{3,})x(\d{3,})/));
const fps = (m => m ? m[1] : 24)(info.match(/, ([\.\d]*) fp/));
const basefile = path.join(tmpdir, 'base.avi');
const bfile = cli.flags.bfile;
await runcmd('ffmpeg', (
  bfile ? ['-loop', '1', '-f', 'image2', '-i', bfile] : ['-i', infile]
).concat(['-c:v', 'mpeg4', '-y', '-q:v', '0', '-t', '0.5', '-r', fps, '-an', basefile]));

const avifile = path.join(tmpdir, 'mpeg4resized.avi');
const ratio = parseFloat(cli.flags.ratio);
const scale = size.map(n => n / ratio).join(':');
await runcmd('ffmpeg', ['-i', infile, '-c:v', 'mpeg4', '-y', '-q:v', '0', '-vf', `scale=${scale}`, '-an', avifile]);

const datamoshed = AviGlitch.open(avifile);
datamoshed.remove_all_keyframes();

const base = AviGlitch.open(basefile);
base.mutate_keyframes_into_deltaframes();
base.frames.concat(datamoshed.frames);
datamoshed.close();

const glitchfile = path.join(tmpdir, 'glitch.avi');
base.output(glitchfile, true, async () => {
  const outfile = cli.flags.output;
  if (cli.flags.raw) {
    fs.copyFileSync(glitchfile, outfile);
  } else {
    await runcmd('ffmpeg', ['-i', infile, '-an', '-q:v', '0', '-y', outfile]);
  }
  process.exit();
});
