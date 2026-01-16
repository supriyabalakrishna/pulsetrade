// core/stream.js

import { EventBus } from "./eventBus.js";
import "../indicators/momentum.js";
import "../indicators/volatility.js";
import "../indicators/orderFlow.js";

let socket = null;
let currentSymbol = "btcusdt";

function connect(symbol) {
  if (socket) socket.close();

  currentSymbol = symbol;
  const WS_URL = `wss://stream.binance.com:9443/ws/${symbol}@trade`;

  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    console.log("Connected to", symbol.toUpperCase());
    EventBus.emit("SYMBOL", symbol.toUpperCase());
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);

    const tick = {
      p: parseFloat(data.p),
      t: data.T
    };

    EventBus.emit("TICK", tick);
    EventBus.emit("PRICE", tick.p);
    EventBus.emit("LATENCY", Date.now() - tick.t);
  };

  socket.onerror = (e) => {
    console.error("WebSocket error", e);
  };
}

/* initial connection */
connect(currentSymbol);

/* expose symbol switch globally */
window.switchSymbol = connect;
