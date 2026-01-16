// indicators/orderFlow.js

import { EventBus } from "../core/eventBus.js";

let lastPrice = null;
let buyCount = 0;
let sellCount = 0;

EventBus.on("TICK", (tick) => {
  if (lastPrice !== null) {
    if (tick.p > lastPrice) buyCount++;
    else if (tick.p < lastPrice) sellCount++;
  }

  lastPrice = tick.p;

  const total = buyCount + sellCount;
  if (total < 10) return;

  let bias = "NEUTRAL";

  if (buyCount > sellCount * 1.2) bias = "BUY PRESSURE";
  else if (sellCount > buyCount * 1.2) bias = "SELL PRESSURE";

  EventBus.emit("ORDER_FLOW", bias);

  // reset periodically to avoid saturation
  if (total > 100) {
    buyCount = 0;
    sellCount = 0;
  }
});
