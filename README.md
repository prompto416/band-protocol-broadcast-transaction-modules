# Broadcast Transaction and Transaction Status Monitoring Modules

This is a repository for two JavaScript modules for broadcasting transactions and monitoring their the transaction status with a MOCK API provided by the interviewer.

Modules included:  

- broadcast.js Broadcasts a transaction to the mock API
- monitor.js  Monitors the status of a transaction until it is finalized

## Installation

npm install node-fetch

## Usage (Example usage is provided in the main.js file in this repository)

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

## Specification

## Broadcast Transaction Module

Endpoint: POST <https://mock-node-wgqbnxruha-as.a.run.app/broadcast>

Payload Structure:

{
"symbol": "string", // Transaction symbol, e.g., BTC
"price": uint64, // Symbol price, e.g., 100000
"timestamp": uint64 // Timestamp of price retrieval
}

Example payload and server response:
// Payload
{
"symbol": "ETH",
"price": 4500,
"timestamp": 1678912345
}

// Server response
{
"tx_hash": "e97ae379d666eed7576bf285c451baf9f0edba93ce718bf15b06c8a85d07b8d1"
}

Errors Handled:

Network or fetch error "Network or fetch error during broadcast: ${err.message}"

Timeout "Broadcast request timed out"

204 No Content "Broadcast returned 204 No Content (empty response)"

Critical HTTP Error Codes status "Broadcast failed: ${postRes.status} ${postRes.statusText}"

Invalid JSON response  "Failed to parse broadcast response as JSON: ${err.message}"

Missing tx_hash  "No tx_hash in broadcast response"

## Transaction Monitoring Module

Endpoint: GET <https://mock-node-wgqbnxruha-as.a.run.app/check/{txHash}>

Request Parameters:

txHash returned by broadcast()

Response:

tx_status: "CONFIRMED" | "FAILED" | "DNE" | string;

Transaction Status Handling:

"CONFIRMED"  Transaction successfully finalized.

"FAILED"  Transaction failed.

"DNE"  Transaction does not exist.

Then logs status until a final status is reached.

Errors Handled:

204 No Content → "Broadcast returned 204 No Content (empty response)"

Critical HTTP Error Codes status "Broadcast failed: ${postRes.status} ${postRes.statusText}"

catches Invalid JSON if raw text is used as status

## Notes

Uses node-fetch for client-side HTTP requests

Implements a timeout for broadcast requests using Promise.race instead of abort controller

We monitor the transaction every 2 seconds until a final status is reached

They are designed to handle common HTTP errors (204, 404, 500) and invalid JSON responses
