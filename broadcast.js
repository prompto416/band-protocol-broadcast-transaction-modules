import fetch from "node-fetch";


//Broadcast transaction takes payload and timeout as parameters (while timeout has default value to handle case of indefinite API request)
export async function broadcast(payload, { timeoutMs = 10000 } = {}) {
  //Fetching the API because we're the client not the server :(
  //Sending post request to the header you gave me
  //postRes is the Response of the post request 
  let postRes;
  try {
    //Use Promise.race to implement a timeout for indefinitely long API request. An alternative is to user an abort controller
    postRes = await Promise.race([
      fetch("https://mock-node-wgqbnxruha-as.a.run.app/broadcast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), timeoutMs))
    ]);
  } catch (err) {
    if (err.message === "timeout") {
      throw new Error("Broadcast request timed out");
    }
    throw new Error(`Network or fetch error during broadcast: ${err.message}`);
  }

  // Handling 204 HTTP status code
  if (postRes.status === 204) {
    throw new Error("Broadcast returned 204 No Content (empty response)");
  }

  // Check for critical HTTP status codes (404/500)
  if (!postRes.ok) {
    throw new Error(`Broadcast failed: ${postRes.status} ${postRes.statusText}`);
  }

  //We can extract the data from the response which is tx.hash that we want
  let postData;
  try {
    postData = await postRes.json();
  } catch (err) {
    throw new Error("Failed to parse broadcast response as JSON: " + err.message);
  }

  console.log("broadcast response:", postData);

  const txHash = postData.tx_hash;
  if (!txHash) {
    throw new Error("No tx_hash in broadcast response");
  }

  return txHash;
}