require("dotenv").config();
const app = require("./app");
const prisma = require("./lib/prisma");

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`[server] listening on port ${PORT}`);
});

async function shutdown(signal) {
  console.log(`[server] received ${signal}, shutting down...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
