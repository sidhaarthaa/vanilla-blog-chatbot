const http = require("http");
const fs = require("fs");
const path = require("path");

const port = 8080;
const host = "127.0.0.1";
const root = path.resolve(__dirname, "..");

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function sendFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.setHeader("Content-Type", contentTypes[ext] || "application/octet-stream");
    res.end(data);
  });
}

http
  .createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (urlPath === "/") urlPath = "/vanilla/blog.html";

    const rel = urlPath.startsWith("/") ? urlPath.slice(1) : urlPath;
    let filePath = path.join(root, rel);

    fs.stat(filePath, (err, stats) => {
      if (err) {
        res.statusCode = 404;
        res.end("Not found");
        return;
      }

      if (stats.isDirectory()) filePath = path.join(filePath, "index.html");
      sendFile(res, filePath);
    });
  })
  .listen(port, host);

console.log(`Server running at http://${host}:${port}`);
