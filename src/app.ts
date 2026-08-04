import path from "node:path";
import { fileURLToPath } from "node:url";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import type { GraphRepository } from "./graph.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/requestLogger.js";
import { edgesRouter } from "./routes/edges.routes.js";
import { nodesRouter } from "./routes/nodes.routes.js";
import { GraphService } from "./services/graphService.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp(repo: GraphRepository): express.Express {
  const service = new GraphService(repo);
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "100kb" }));
  app.use(requestLogger);

  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/nodes", nodesRouter(service));
  app.use("/edges", edgesRouter(service));
  app.use(express.static(path.join(__dirname, "..", "public")));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
