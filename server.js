require("dotenv").config({ path: "./.env" });

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());


// 🔹 GLOBAL STORAGE
let forexData = {};

const pairs = [
  "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF",
  "AUD/USD", "USD/CAD", "NZD/USD", "EUR/JPY",
  "GBP/JPY", "EUR/GBP"
];

let toggle = true;


// 🔹 UPDATE FUNCTION (runs in background)
async function updateForex() {
  try {
    let batch;

    if (toggle) {
      batch = pairs.slice(0, 5); // first 5
    } else {
      batch = pairs.slice(5); // last 5
    }

    const responses = await Promise.all(
      batch.map(pair =>
        fetch(`https://api.twelvedata.com/price?symbol=${pair}&apikey=${process.env.API_KEY}`)
          .then(res => res.json())
          .then(data => ({ pair, data }))
      )
    );

    responses.forEach(item => {
      forexData[item.pair] = item.data;
    });

    toggle = !toggle;

    console.log("Updated batch:", batch);
  } catch (err) {
    console.error("Update error:", err);
  }
}


// 🔹 RUN BACKGROUND UPDATES
updateForex(); // run once at start
setInterval(updateForex, 60000); // every 60 seconds


// 🔹 ROUTES
app.get("/", (req, res) => {
  res.send("EdgeFinder Backend Running 🚀");
});

app.get("/forex", (req, res) => {
  res.json(forexData);
});


// 🔹 START SERVER (ALWAYS LAST)
const PORT = 3000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:3000");
});