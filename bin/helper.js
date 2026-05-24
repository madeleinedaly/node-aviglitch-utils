#!/usr/bin/env bun
import { promisify } from 'util';
import childProcess from 'child_process';
import path from 'path';
import fs from 'fs';

const execFile = promisify(childProcess.execFile);

// treats ffmpeg stderr as stdout
export const runcmd = async (cmd, args, log = false) => {
  try {
    if (log) console.log([cmd, ...args].join(' '));
    const { stdout } = await execFile(cmd, args);
    return stdout;
  } catch ({ stderr }) {
    return stderr;
  }
};

export const uid = () =>
  Array.from({ length: 4 }, () => Math.random().toString(16).slice(2)).join('');

export const mktmpdir = debug => {
  const dir = path.resolve(debug ? './tmp' : `./tmp/${uid()}`);
  fs.mkdirSync(dir, { recursive: true });
  if (!debug) process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
};

export const pp = x => {
  console.dir(x, { colors: true, depth: null });
  console.log('\n');
};
