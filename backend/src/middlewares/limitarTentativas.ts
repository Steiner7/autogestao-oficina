import type { RequestHandler } from "express";
import { HttpError } from "../utils/HttpError.js";

type Registro = { tentativas: number; reiniciaEm: number };

export function limitarTentativas(maximo: number, janelaMs: number): RequestHandler {
  const registros = new Map<string, Registro>();

  return (req, res, next) => {
    const agora = Date.now();
    if (registros.size > 5000) {
      for (const [chave, registro] of registros) {
        if (registro.reiniciaEm <= agora) registros.delete(chave);
      }
    }

    const chave = req.ip ?? "desconhecido";
    let registro = registros.get(chave);
    if (!registro || registro.reiniciaEm <= agora) {
      registro = { tentativas: 0, reiniciaEm: agora + janelaMs };
      registros.set(chave, registro);
    }

    registro.tentativas++;
    if (registro.tentativas > maximo) {
      const segundos = Math.ceil((registro.reiniciaEm - agora) / 1000);
      res.setHeader("Retry-After", String(segundos));
      throw new HttpError(
        429,
        `Muitas tentativas de login. Aguarde ${Math.ceil(segundos / 60)} minuto(s) e tente novamente.`
      );
    }
    next();
  };
}
