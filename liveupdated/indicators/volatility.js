// indicators/volatility.js

import { EventBus } from "../core/eventBus.js";

const WINDOW = 30;
let buffer = [];

EventBus.on("TICK", (tick) => {
  buffer.push(tick.p);

  if (buffer.length > WINDOW) {
    buffer.shift();
  }

  if (buffer.length < WINDOW) return;

  const high = Math.max(...buffer);
  const low = Math.min(...buffer);
  const range = high - low;

  let level = "LOW";

  if (range > low * 0.002) level = "HIGH";
  else if (range > low * 0.001) level = "MEDIUM";

  EventBus.emit("VOLATILITY", level);
});
