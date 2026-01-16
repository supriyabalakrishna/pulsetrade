// indicators/momentum.js

import { EventBus } from "../core/eventBus.js";

const WINDOW = 20; // number of recent ticks
let prices = [];

EventBus.on("TICK", (tick) => {
  prices.push(tick.p);

  if (prices.length > WINDOW) {
    prices.shift();
  }

  if (prices.length < WINDOW) return;

  const first = prices[0];
  const last = prices[prices.length - 1];
  const delta = last - first;

  let signal = "NEUTRAL";

  if (delta > first * 0.001) signal = "STRONG BUY";
  else if (delta < -first * 0.001) signal = "STRONG SELL";

  EventBus.emit("MOMENTUM", signal);
});
