const express = require("express");
const path = require("path");
const contactHandler = require("./api/contact");

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));

app.post("/api/contact", (req, res) => {
  contactHandler(req, res);
});

app.use(express.static(path.join(__dirname)));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
  console.log(`AI Content Agency site running at http://localhost:${PORT}`);
});
