const fs = require("fs");
const path = require("path");

const RATE = 22050;

function tone(freq, dur, { vol = 0.5, square = false, decay = 4 } = {}) {
  const n = Math.floor(RATE * dur);
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let s = Math.sin(2 * Math.PI * freq * t);
    if (square) s = s >= 0 ? 1 : -1;
    const env = Math.min(1, i / 100) * Math.exp((-decay * t) / dur);
    out.push(s * env * vol);
  }
  return out;
}

function noise(dur, vol = 0.4, decay = 8) {
  const n = Math.floor(RATE * dur);
  const out = [];
  for (let i = 0; i < n; i++) {
    const env = Math.exp((-decay * i) / n);
    out.push((Math.random() * 2 - 1) * env * vol);
  }
  return out;
}

function mix(a, b) {
  const n = Math.max(a.length, b.length);
  const out = [];
  for (let i = 0; i < n; i++) out.push((a[i] || 0) + (b[i] || 0));
  return out;
}

const concat = (...arrs) => arrs.flat();

function writeWav(name, samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  });
  const h = Buffer.alloc(44);
  h.write("RIFF", 0);
  h.writeUInt32LE(36 + data.length, 4);
  h.write("WAVE", 8);
  h.write("fmt ", 12);
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(1, 22);
  h.writeUInt32LE(RATE, 24);
  h.writeUInt32LE(RATE * 2, 28);
  h.writeUInt16LE(2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36);
  h.writeUInt32LE(data.length, 40);
  const dir = path.join(__dirname, "..", "assets", "sounds");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name), Buffer.concat([h, data]));
  console.log("created", name);
}

writeWav("move.wav", mix(tone(260, 0.12, { decay: 6 }), noise(0.04, 0.3, 10)));
writeWav("capture.wav", mix(tone(120, 0.25, { vol: 0.7, decay: 5 }), noise(0.12, 0.5, 6)));
writeWav("king.wav", concat(tone(523, 0.1), tone(659, 0.1), tone(784, 0.25)));
writeWav("win.wav", concat(tone(523, 0.15), tone(659, 0.15), tone(784, 0.15), tone(1047, 0.4)));
writeWav("error.wav", tone(150, 0.22, { square: true, vol: 0.3, decay: 3 }));