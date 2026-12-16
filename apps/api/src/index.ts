import http from "node:http";
import { connectDatabase } from "@repo/database";
import { logger } from "@repo/logger";
import { app as expressApplication } from "./server";

import { env } from "./env";

async function init() {
  try {
    await connectDatabase();
    logger.info("Connected to MongoDB Atlas");

    const server = http.createServer(expressApplication);
    const PORT: number = env.PORT ? +env.PORT : 8000;
    server.listen(PORT, () => {
      logger.info(`http server is running on PORT ${PORT}`);
    });
  } catch (err) {
    const error = err instanceof Error ? (err as NodeJS.ErrnoException) : undefined;
    const uri = process.env.MONGODB_URI?.trim();
    const message = error?.message ?? "Unknown startup error";
    const details = (uri ? message.replaceAll(uri, "[redacted MongoDB URI]") : message).replace(
      /mongodb(?:\+srv)?:\/\/[^\s"']+/gi,
      "[redacted MongoDB URI]",
    );
    logger.error("Error starting the API", {
      error: error?.name,
      details,
      code: error?.code,
      syscall: error?.syscall,
    });
    process.exit(1);
  }
}

init();
