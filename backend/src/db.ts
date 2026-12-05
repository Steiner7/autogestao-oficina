import pg from "pg";
import { config } from "./config.js";

pg.types.setTypeParser(1082, (valor) => valor);

pg.types.setTypeParser(1700, (valor) => Number(valor));

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000
});

pool.on("error", (erro) => {
  console.error("Conexão ociosa com o banco foi encerrada:", erro.message);
});
