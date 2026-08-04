import { createApp } from "./app.js";
import { config } from "./config.js";
import { Graph } from "./graph.js";
import { logger } from "./logger.js";
import { PersistenceListener } from "./observers/persistenceListener.js";
import { JsonFileStorage } from "./storage/graphStorage.js";

const storage = new JsonFileStorage(config.dbFile);
const graph = new Graph(storage);
graph.subscribe(new PersistenceListener(storage, () => graph.getState()));

const app = createApp(graph);

const server = app.listen(config.port, () => {
  logger.info(`API rodando em http://localhost:${config.port}`);
});

function shutdown(signal: NodeJS.Signals): void {
  logger.info({ signal }, "encerrando servidor...");
  server.close((err) => {
    if (err) {
      logger.error({ err }, "erro ao encerrar servidor");
      process.exit(1);
    }
    logger.info("servidor encerrado");
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
