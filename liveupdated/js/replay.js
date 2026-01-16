// js/chart.js
import { EventBus } from "../core/eventBus.js";

const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");

let timeframe = 1; // seconds
let candles = [];
let current = null;
let lastBucket = null;
let recordedTicks = [];
let replaying = false;

const MAX = 80;

window.setTimeframe = (tf) => {
  timeframe = tf;
  candles = [];
  current = null;
};

EventBus.on("TICK", (tick) => {
  if (!replaying) recordedTicks.push(tick);

  const bucket = Math.floor(tick.t / 1000 / timeframe);

  if (bucket !== lastBucket) {
    if (current) candles.push(current);
    if (candles.length > MAX) candles.shift();

    current = {
      open: tick.p,
      high: tick.p,
      low: tick.p,
      close: tick.p
    };

    lastBucket = bucket;
    draw();
  } else {
    current.high = Math.max(current.high, tick.p);
    current.low = Math.min(current.low, tick.p);
    current.close = tick.p;
  }
});

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const all = [...candles, current].filter(Boolean);
  if (!all.length) return;

  const prices = all.flatMap(c => [c.high, c.low]);
  const max = Math.max(...prices);
  const min = Math.min(...prices);

  const scaleY = p =>
    canvas.height - ((p - min) / (max - min)) * canvas.height;

  const w = canvas.width / MAX;

  all.forEach((c, i) => {
    const x = i * w + w / 2;
    const up = c.close >= c.open;
    ctx.strokeStyle = up ? "#00ff99" : "#ff4d4d";
    ctx.fillStyle = ctx.strokeStyle;

    ctx.beginPath();
    ctx.moveTo(x, scaleY(c.high));
    ctx.lineTo(x, scaleY(c.low));
    ctx.stroke();

    ctx.fillRect(
      x - w / 4,
      Math.min(scaleY(c.open), scaleY(c.close)),
      w / 2,
      Math.abs(scaleY(c.open) - scaleY(c.close)) || 1
    );
  });
}

window.startReplay = () => {
  replaying = true;
  candles = [];
  current = null;
  lastBucket = null;

  let i = 0;
  const interval = setInterval(() => {
    if (i >= recordedTicks.length) {
      replaying = false;
      clearInterval(interval);
      return;
    }
    EventBus.emit("TICK", recordedTicks[i++]);
  }, 50);
};
