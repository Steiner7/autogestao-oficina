export function normalizarTexto(texto: string) {
  return texto
    .split("")
    .map((caractere) => caractere.normalize("NFD")[0].toLowerCase())
    .join("");
}

export function contemTexto(texto: string, termo: string) {
  return normalizarTexto(texto).includes(normalizarTexto(termo.trim()));
}
