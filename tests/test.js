// tests/test.js
// Run this to test the rate limiter: node tests/test.js
// It fires 8 requests — first 5 pass, next 3 should get 429

const http = require("http");

const TOTAL_REQUESTS = 8;
const URL = "http://localhost:3000/api/products";

async function makeRequest(num) {
  return new Promise((resolve) => {
    http.get(URL, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        const remaining = res.headers["x-ratelimit-remaining"];
        const status = res.statusCode;
        const icon = status === 429 ? "🚫" : "✅";

        console.log(
          `${icon} Request ${num}: Status ${status} | Remaining: ${remaining ?? "N/A"}`
        );

        if (status === 429) {
          const data = JSON.parse(body);
          console.log(`   → ${data.message}`);
        }

        resolve();
      });
    }).on("error", (err) => {
      console.error(`❌ Request ${num} failed:`, err.message);
      resolve();
    });
  });
}

async function runTests() {
  console.log(`\nFiring ${TOTAL_REQUESTS} requests to ${URL}\n`);

  for (let i = 1; i <= TOTAL_REQUESTS; i++) {
    await makeRequest(i);
    await new Promise((r) => setTimeout(r, 100)); // small gap between requests
  }

  console.log("\nTest complete. First 5 should pass, rest should be blocked.");
}

runTests();