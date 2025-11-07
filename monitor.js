import fetch from "node-fetch";

//This is how you get a sleep function in JavaScript while there's built-in one in Python :(
async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

//This function is responsible for monitoring the transaction until it's finalized
export async function monitor(txHash) {
  //Starts the monitoring loop
  while (true) {
    //Now that we have txHash we can send a GET request with txHash that we already have as a parameter
    const checkRes = await fetch(`https://mock-node-wgqbnxruha-as.a.run.app/check/${(txHash)}`);
    
   // Handling 204 HTTP status code
  if (checkRes.status === 204) {
    throw new Error("Broadcast returned 204 No Content (empty response)");
  }

  // Check for critical HTTP status codes (404/500)
  if (!checkRes.ok) {
    throw new Error(`Broadcast failed: ${postRes.status} ${postRes.statusText}`);
  }

    //We extract the text of the GET request 
    let text = await checkRes.text();
    let status;
    //Here we parse the string back into a JSON object otherwise we get a status of "undefined" 
    try {
      const parsed = JSON.parse(text);
      //Short circuit operator. If coonst parsed exist we get parsed.tx_status otherwise we get whatever the parsed is. It's a short version of if else
      status = parsed && parsed.tx_status;
      //If it's not a parsible JSON object we throw an error
    } catch {
      status = text;
    }
    //Keep logging the status until the break condition is met.
    console.log("status:", status);
    //If the status matches the specified conditions which is either Confirmed, Failed or Does not exist. We finally end the monitor.
    if (status === "CONFIRMED" || status === "FAILED" || status === "DNE") {
      console.log("final:", status);
      break;
    }
    await sleep(2000)
  }
}
