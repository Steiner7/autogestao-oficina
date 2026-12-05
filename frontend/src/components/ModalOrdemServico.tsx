import { useMemo, useState, type FormEvent } from "react";
import { useVeiculos } from "../contexts/VeiculosContext";
import { useClientes } from "../contexts/ClientesContext";
import type { OrdemServico, StatusOS } from "../types/OrdemServico";
import { formatarMoeda, numeroOS } from "../utils/formatadores";
import { lerMoeda } from "../utils/mascaras";
import { STATUS_OS } from "../utils/statusOS";
import { normalizarTexto } from "../utils/texto";
import CampoSugestoes from "./CampoSugestoes";
import Modal from "./Modal";

export type DadosFormularioOS = Pick<OrdemServico, "veiculoId" | "descricao" | "valor" | "status">;

type ModalOrdemServicoProps = {
  onClose: () => void;
  onSalvar: (dados: DadosFormularioOS) => Promise<void>;
  ordem?: OrdemServico | null;
};

export default function ModalOrdemServico({ onClose, onSalvar, ordem }: ModalOrdemServicoProps) {
  const { veiculos } = useVeiculos();
  const { clientes } = useClientes();

  const rotulos = useMemo(
    () =>
      veiculos.map((veiculo) => {
        const dono = clientes.find((cliente) => cliente.id === veiculo.clienteId);
        const rotulo = `${veiculo.placa} — ${veiculo.marca} ${veiculo.modelo}`;
        return { veiculo, rotulo: dono ? `${rotulo} (${dono.nome})` : rotulo };
      }),
    [veiculos, clientes]
  );
  const sugestoes = useMemo(() => rotulos.map((item) => item.rotulo), [rotulos]);

  const [textoVeiculo, setTextoVeiculo] = useState(
    () => rotulos.find((item) => item.veiculo.id === ordem?.veiculoId)?.rotulo ?? ""
  );
  const [descricao, setDescricao] = useState(ordem?.descricao ?? "");
  const [valor, setValor] = useState<number | null>(ordem?.valor ?? null);
  const [status, setStatus] = useState<StatusOS>(ordem?.status ?? "Aberta");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);
  const editando = Boolean(ordem);

  const termo = normalizarTexto(textoVeiculo.trim());
  const veiculoSelecionado =
    rotulos.find((item) => normalizarTexto(item.rotulo) === termo)?.veiculo ??
    veiculos.find((veiculo) => normalizarTexto(veiculo.placa) === termo.replace(/[-\s]/g, ""));
  const proprietario = clientes.find((cliente) => cliente.id === veiculoSelecionado?.clienteId);

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!veiculoSelecionado || !proprietario) {
      setErro("Selecione um veículo da lista de sugestões.");
      return;
    }
    if (!descricao.trim()) {
      setErro("Informe a descrição do serviço.");
      return;
    }
    setErro("");
    setSalvando(true);
    try {
      await onSalvar({
        veiculoId: veiculoSelecionado.id,
        descricao: descricao.trim(),
        valor,
        status: editando ? status : "Aberta"
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal
      titulo={ordem ? `Editar OS ${numeroOS(ordem.id)}` : "Nova Ordem de Serviço"}
      onClose={onClose}
      className="modal-medio"
    >
      <form onSubmit={salvar} noValidate>
        <div className="form-grid">
          <div className="form-field full">
            <label htmlFor="os-veiculo">Veículo *</label>
            <CampoSugestoes
              id="os-veiculo"
              valor={textoVeiculo}
              sugestoes={sugestoes}
              onChange={setTextoVeiculo}
              placeholder="Digite a placa, o modelo ou o nome do cliente"
              textoSemResultado="Nenhum veículo encontrado."
              required
            />
          </div>
          <div className="form-field full">
            <label htmlFor="os-proprietario">Proprietário</label>
            <input
              id="os-proprietario"
              type="text"
              value={proprietario?.nome ?? ""}
              placeholder="Preenchido ao selecionar o veículo"
              readOnly
            />
          </div>
          <div className="form-field full">
            <label htmlFor="os-descricao">Descrição do Serviço *</label>
            <textarea
              id="os-descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Descreva o serviço realizado..."
              rows={4}
              required
            />
          </div>
          <div className={`form-field${editando ? "" : " full"}`}>
            <label htmlFor="os-valor">Valor do Serviço (R$)</label>
            <input
              id="os-valor"
              type="text"
              inputMode="numeric"
              value={valor === null ? "" : formatarMoeda(valor)}
              onChange={(e) => setValor(lerMoeda(e.target.value))}
              placeholder="R$ 0,00"
            />
          </div>
          {editando && (
            <div className="form-field">
              <label htmlFor="os-status">Status *</label>
              <select
                id="os-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusOS)}
              >
                {STATUS_OS.map((opcao) => (
                  <option key={opcao} value={opcao}>
                    {opcao}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        {!editando && (
          <div className="info-box">
            <p>
              <strong>Status inicial:</strong> Aberta
            </p>
            <p>A data de abertura será registrada automaticamente.</p>
          </div>
        )}
        {veiculos.length === 0 && (
          <p className="info-box">Cadastre um veículo antes de criar uma ordem de serviço.</p>
        )}
        {erro && (
          <p className="form-error" role="alert">
            {erro}
          </p>
        )}
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={salvando}>
            {salvando ? "Salvando..." : editando ? "Salvar Alterações" : "Salvar OS"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
