import { EventBus } from "../core/eventBus.js";

/* ================= DASHBOARD ================= */

EventBus.on("PRICE", p => {
  const el = document.getElementById("price");
  if (el) el.innerText = p.toFixed(2);
});

EventBus.on("LATENCY", l => {
  const el = document.getElementById("latency");
  if (el) el.innerText = `${l} ms`;

  const el2 = document.getElementById("latencyValue");
  if (el2) el2.innerText = `${l} ms`;
});

/* ================= ORDER FLOW BAR ================= */

EventBus.on("ORDER_FLOW", bias => {
  const buyBar = document.getElementById("buyBar");
  const sellBar = document.getElementById("sellBar");
  const text = document.getElementById("flowText");

  if (!buyBar || !sellBar) return;

  let buy = 50;
  let sell = 50;

  if (bias === "BUY PRESSURE") {
    buy = 70;
    sell = 30;
  } else if (bias === "SELL PRESSURE") {
    buy = 30;
    sell = 70;
  }

  buyBar.style.width = buy + "%";
  sellBar.style.width = sell + "%";
  text.innerText = bias;
});

/* ================= ANALYTICS ================= */

EventBus.on("MOMENTUM", m => {
  const el = document.getElementById("momentumValue");
  if (!el) return;

  el.innerText = m;
  el.className =
    "value " +
    (m.includes("BUY") ? "positive" :
     m.includes("SELL") ? "negative" : "neutral");
});

EventBus.on("VOLATILITY", v => {
  const el = document.getElementById("volatilityValue");
  if (!el) return;

  el.innerText = v;
  el.className =
    "value " +
    (v === "HIGH" ? "negative" :
     v === "MEDIUM" ? "neutral" : "positive");
});
