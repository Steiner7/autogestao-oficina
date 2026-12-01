import pg from "pg";
import { config } from "./config.js";

pg.types.setTypeParser(1082, (valor) => valor);

pg.types.setTypeParser(1700, (valor) => Number(valor));

export const pool = new pg.Pool({ connectionString: config.databaseUrl });
