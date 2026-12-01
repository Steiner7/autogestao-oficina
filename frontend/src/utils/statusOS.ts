import type { StatusOS } from "../types/OrdemServico";

export const STATUS_OS: StatusOS[] = ["Aberta", "Em andamento", "Concluída", "Cancelada"];

const CLASSES_STATUS: Record<StatusOS, string> = {
  Aberta: "status-aberta",
  "Em andamento": "status-andamento",
  Concluída: "status-concluida",
  Cancelada: "status-cancelada"
};

export function classeStatus(status: StatusOS) {
  return `status-badge ${CLASSES_STATUS[status]}`;
}
