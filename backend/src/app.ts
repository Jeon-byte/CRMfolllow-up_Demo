import cors from "cors";
import express from "express";
import { ZodError } from "zod";

import { analyticsRouter } from "./routes/analytics";
import { customerRouter } from "./routes/customers";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: ["http://localhost:3000"],
      credentials: false
    })
  );
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({
      status: "ok"
    });
  });

  app.use("/api/customers", customerRouter);
  app.use("/api/analytics", analyticsRouter);

  app.use((error: unknown, _request: express.Request, response: express.Response) => {
    if (error instanceof ZodError) {
      response.status(400).json({
        message: "Invalid request payload",
        issues: error.issues
      });
      return;
    }

    const message =
      error instanceof Error ? error.message : "Unexpected server error";

    response.status(500).json({
      message
    });
  });

  return app;
}

