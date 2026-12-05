import { app } from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";

const servidor = app.listen(config.porta, () => {
  console.log(`API do AutoGestão rodando em http://localhost:${config.porta}/api`);
});

function encerrar() {
  servidor.close(() => {
    pool.end().finally(() => process.exit(0));
  });
}

process.on("SIGTERM", encerrar);
process.on("SIGINT", encerrar);
