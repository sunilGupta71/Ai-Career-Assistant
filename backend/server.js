import "dotenv/config";

import app from "./app.js";
import { connectDB } from "./config/db.js";

const PORT = Number(process.env.PORT) || 5000;

const start = async () => {
  await connectDB();

  const listenOnPort = (port) => {
    const server = app.listen(port, () => {
      console.log(`[Server] AI Career Assistant API running on port ${port} (${process.env.NODE_ENV || "development"})`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.warn(`[Server] Port ${port} is busy. Trying ${port + 1}...`);
        listenOnPort(port + 1);
      } else {
        console.error("[Server] Failed to start", err);
        process.exit(1);
      }
    });
  };

  listenOnPort(PORT);
};

process.on("unhandledRejection", (err) => {
  console.error("[UnhandledRejection]", err);
});

start();
