# Broadcast Transaction and Transaction Status Monitoring Modules

This is a repository for two JavaScript modules for broadcasting transactions and monitoring their the transaction status with a MOCK API provided by the interviewer.

Modules included:  

- broadcast.js Broadcasts a transaction to the mock API
- monitor.js  Monitors the status of a transaction until it is finalized

## Regarding my decision, trade offs, scalability, reliability and performance aspects.
- The project structure and module layout is pretty simple because there are only two modules which is expected to be invoked by another application
- The Endpoints are fixed for the time being because we don't upload .env file to the repository. Also, it is 100% expected to make a request to a fixed API endpoint
- For the design, the broadcast transaction is a straightforward fetching API request for client-side nothing special while the monitor uses a polling loop with a fixed interval of 2 seconds as I find it a sweet spot with not too much or too little interval. Timeout is implemented in both monitor and broadcasting modules with Promise.race which is a common method in JavaScript to make sure client doesn't hang on for an indefinite amount of time to an unresponsive API. The trade-off is that it's simple and effective but being simple means it does not answer all question and edge cases needed for a large scale service. The polling interval is at a sweet spot however I am well aware it won't work well with a heavy loaded API with, for example. A thousand users. I've also implemented basics error handling and JSON Parsing to properly handle common scenario that is a must. 
- For Reliability, I would say since it handles network request failures, timeout cases, API errors and invalid responses. Everything is working pretty simply right now. Therfore, it can easily be scaled up and improved. Because the code itself is not complicated at all so the room for improvement are still open compared to 100 liners code that is very hard to understand that will break easily from a single intervention and dependencies. We can implement per request timeout to the monitor or even scale it up to handle multiple heavy API load by introducing distributed system principle like load balancing. However, there's also retrying mechanism or backoff algorithm that can be implemented since I haven't implemented one.
- For Performance, since we're using promise.race for timeout it is now good for single transaction. Simple yet effective solution to satisfies all criteria given by the specification but might not answer like a hundred calls which is prone to performance bottlenecking. Also, we're using sleep which is CPU-efficient but might also not be optimal for massive scale as hundreds user would have to simultaneously wait for the predetermined delay.
- For assumption, like I've mentioned earlier we expect the Endpoint to be fixed and static and the transaction status to be CONFIRMED, FAILED or DNE. But I've implemented a block to recognize the status so it's not a problem. Also it is expected to be ran in a Node.js, bun, dino environment since it is a JavaScript. Also it is assumed for a polling interval of 2 second to be sufficient for responsiveness without overloading the API. 10 requests at once might be enough but definitely not more than hundreds.
- Therefore, for scalability we can introduce queueing to scale up the monitor, introduce backing off and retrying mechanism to further prepare for massive scale. I believe more error and cases preparation that are out of my sight are needed as well. 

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
