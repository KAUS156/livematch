const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const publicDir = path.join(__dirname, "public");

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

// Do not let browsers keep stale HTML/config during deployment.
app.use((req, res, next) => {
  if (req.path === "/" || req.path.endsWith(".html") || req.path === "/firebase-config.js") {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({ success: true, service: "CRICKET STREAM", status: "running" });
});

app.use(express.static(publicDir, { etag: true, maxAge: "1h" }));

// SPA/page fallback only for browser document requests. Missing JS/CSS files
// should return 404 rather than index.html (which hides the real asset error).
app.get("*", (req, res, next) => {
  if (req.method !== "GET" || !req.accepts("html")) return next();
  res.sendFile(path.join(publicDir, "index.html"));
});

app.use((req, res) => res.status(404).send("Not found"));

app.listen(PORT, () => {
  console.log(`Cricket Stream running on port ${PORT}`);
});
