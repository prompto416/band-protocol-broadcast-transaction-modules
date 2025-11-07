import { broadcast } from "./broadcast.js";
import { monitor } from "./monitor.js";

async function main() {
  try {
    //constructing the payload like how you instructed me to do so
    const payload = {
      symbol: "ETH",
      price: 6969,
      timestamp: Date.now()
    };

    const txHash = await broadcast(payload);
    if (!txHash) return;

    await monitor(txHash);
  } catch (err) {
    console.error("Error:", err);
  }
}

main();
