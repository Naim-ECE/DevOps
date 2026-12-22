require("dotenv").config();
const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
const { init } = require("./db");
const routes = require("./routes");
const { attach } = require("./sockets");

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  console.error(
    "Missing DATABASE_URL or JWT_SECRET. Set them in .env (local) or the Render dashboard.",
  );
  process.exit(1);
}

// CLIENT_URL: comma-separated list, e.g. https://solo-squad.vercel.app (no trailing slash needed)
const origins = (
  process.env.CLIENT_URL ||
  "https://solosquadbattle-fvqk1d45q-the-dot.vercel.app"
)
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const allowPreviews = process.env.ALLOW_VERCEL_PREVIEWS === "true";
const corsOrigin = (origin, cb) => {
  const ok =
    !origin ||
    origins.includes(origin) ||
    (allowPreviews && /^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin));
  cb(null, ok);
};

const app = express();
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: corsOrigin } });
app.set("io", io);

app.get("/", (_req, res) => res.send("Solo Squad server is running"));
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", routes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

attach(io);

const PORT = process.env.PORT || 4000;
init()
  .then(() =>
    server.listen(PORT, "0.0.0.0", () =>
      console.log(`Solo Squad server on :${PORT}`),
    ),
  )
  .catch((e) => {
    console.error("Database init failed:", e.message);
    process.exit(1);
  });
