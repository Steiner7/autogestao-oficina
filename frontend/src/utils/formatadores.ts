export function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarValor(valor: number | null) {
  return valor === null ? "Não informado" : formatarMoeda(valor);
}

export function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

export function numeroOS(id: number) {
  return `#${String(id).padStart(3, "0")}`;
}

export function descreverVeiculo(veiculo: { marca: string; modelo: string; placa: string }) {
  return `${veiculo.marca} ${veiculo.modelo} - ${veiculo.placa}`;
}
