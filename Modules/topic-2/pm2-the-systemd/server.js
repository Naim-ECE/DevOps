const http = require("http");
const fs = require("fs");
const path = require("path");

const htmlPath = path.join(__dirname, "public", "index.html");

const server = http.createServer((req, res) => {
  if (req.url === "/" || req.url === "/index.html") {
    fs.readFile(htmlPath, (err, data) => {
      if (err) {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("Error loading page");
        return;
      }

      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
  } else {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
});

function start(port, fallback) {
  const onError = (err) => {
    if (err.code === "EADDRINUSE" && fallback) {
      console.log(`Port ${port} is in use, trying ${fallback}...`);
      server.removeListener("error", onError);
      start(fallback);
    } else {
      console.error(err);
      process.exit(1);
    }
  };

  server.once("error", onError);

  server.listen(port, () => {
    server.removeListener("error", onError);
    console.log(`Server running at http://localhost:${port}`);
  });
}

start(5000, 4000);
