// js/chart.js

import { EventBus } from "../core/eventBus.js";

const canvas = document.getElementById("chart");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let candles = [];
let current = null;
let lastSecond = null;
const MAX_CANDLES = 60;

/* ===============================
   TICK → CANDLE AGGREGATION
================================ */
EventBus.on("TICK", (tick) => {
  const second = Math.floor(tick.t / 1000);

  if (second !== lastSecond) {
    if (current) candles.push(current);
    if (candles.length > MAX_CANDLES) candles.shift();

    current = {
      time: second,
      open: tick.p,
      high: tick.p,
      low: tick.p,
      close: tick.p
    };

    lastSecond = second;
    draw();
  } else {
    current.high = Math.max(current.high, tick.p);
    current.low = Math.min(current.low, tick.p);
    current.close = tick.p;
  }
});

/* ===============================
   DRAW CANDLES
================================ */
function draw() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);

  const all = [...candles, current].filter(Boolean);
  if (all.length === 0) return;

  const prices = all.flatMap(c => [c.high, c.low]);
  const max = Math.max(...prices);
  const min = Math.min(...prices);

  const scaleY = (p) =>
    HEIGHT - ((p - min) / (max - min)) * HEIGHT;

  const candleWidth = WIDTH / MAX_CANDLES;

  all.forEach((c, i) => {
    const x = i * candleWidth + candleWidth / 2;

    const openY = scaleY(c.open);
    const closeY = scaleY(c.close);
    const highY = scaleY(c.high);
    const lowY = scaleY(c.low);

    const up = c.close >= c.open;

    ctx.strokeStyle = up ? "#00ff99" : "#ff4d4d";
    ctx.fillStyle = ctx.strokeStyle;

    /* Wick */
    ctx.beginPath();
    ctx.moveTo(x, highY);
    ctx.lineTo(x, lowY);
    ctx.stroke();

    /* Body */
    const bodyY = Math.min(openY, closeY);
    const bodyH = Math.abs(openY - closeY) || 1;

    ctx.fillRect(
      x - candleWidth / 4,
      bodyY,
      candleWidth / 2,
      bodyH
    );
  });
}
