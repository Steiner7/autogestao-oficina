import { useState } from "react";
import { FiEye, FiEdit2, FiTrash2, FiPlus, FiClock } from "react-icons/fi";
import ErroCarregamento from "../../components/ErroCarregamento";
import HistoricoVeiculo from "../../components/HistoricoVeiculo";
import Modal from "../../components/Modal";
import ModalVeiculo from "../../components/ModalVeiculo";
import type { DadosVeiculo } from "../../components/ModalVeiculo";
import { useAvisos } from "../../contexts/AvisosContext";
import { useClientes } from "../../contexts/ClientesContext";
import { useVeiculos } from "../../contexts/VeiculosContext";
import { useOrdensServico } from "../../contexts/OrdensServicoContext";
import { useTituloPagina } from "../../hooks/useTituloPagina";
import { mensagemDeErro } from "../../services/api";
import type { Veiculo } from "../../types/Veiculo";
import { contemTexto } from "../../utils/texto";

export default function Veiculos() {
  useTituloPagina("Veículos");
  const { avisar, confirmar } = useAvisos();
  const { clientes } = useClientes();
  const {
    veiculos,
    carregando,
    erro,
    recarregar,
    criarVeiculo,
    atualizarVeiculo,
    excluirVeiculo: removerVeiculo
  } = useVeiculos();
  const { ordens } = useOrdensServico();
  const [pesquisa, setPesquisa] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [veiculoEditando, setVeiculoEditando] = useState<Veiculo | null>(null);
  const [veiculoVisualizando, setVeiculoVisualizando] = useState<Veiculo | null>(null);
  const [veiculoHistorico, setVeiculoHistorico] = useState<Veiculo | null>(null);

  function buscarProprietario(clienteId: number) {
    return clientes.find((cliente) => cliente.id === clienteId)?.nome ?? "Cliente não encontrado";
  }

  const veiculosFiltrados = veiculos.filter((veiculo) =>
    [veiculo.placa, veiculo.marca, veiculo.modelo, buscarProprietario(veiculo.clienteId)].some(
      (campo) => contemTexto(campo, pesquisa)
    )
  );

  function abrirCadastro() {
    setVeiculoEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(veiculo: Veiculo) {
    setVeiculoEditando(veiculo);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setVeiculoEditando(null);
  }

  async function salvarVeiculo(dados: DadosVeiculo) {
    try {
      if (veiculoEditando) {
        await atualizarVeiculo(veiculoEditando.id, dados);
        avisar("Veículo atualizado com sucesso!");
      } else {
        await criarVeiculo(dados);
        avisar("Veículo cadastrado com sucesso!");
      }
      fecharModal();
    } catch (e) {
      avisar(mensagemDeErro(e), "erro");
    }
  }

  async function excluirVeiculo(veiculo: Veiculo) {
    if (ordens.some((ordem) => ordem.veiculoId === veiculo.id)) {
      avisar(
        `O veículo ${veiculo.placa} possui ordens de serviço e não pode ser excluído, para preservar o histórico.`,
        "alerta"
      );
      return;
    }
    const confirmado = await confirmar({
      titulo: "Excluir veículo?",
      mensagem: `O veículo ${veiculo.marca} ${veiculo.modelo} de placa ${veiculo.placa} será removido permanentemente.`,
      textoConfirmar: "Excluir",
      perigo: true
    });
    if (!confirmado) return;
    try {
      await removerVeiculo(veiculo.id);
      avisar("Veículo excluído com sucesso!");
    } catch (e) {
      avisar(mensagemDeErro(e), "erro");
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Veículos</h1>
        <p>Gerencie os veículos cadastrados na oficina.</p>
      </header>
      {erro && <ErroCarregamento mensagem={erro} onTentarNovamente={recarregar} />}
      <section className="page-panel">
        <div className="page-toolbar">
          <input
            type="search"
            aria-label="Pesquisar veículos"
            placeholder="Pesquisar por placa, marca, modelo ou proprietário..."
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />
          <button type="button" className="btn-primary" onClick={abrirCadastro}>
            <FiPlus aria-hidden="true" /> Novo Veículo
          </button>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Placa</th>
                <th>Marca</th>
                <th>Modelo</th>
                <th>Ano</th>
                <th>Proprietário</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {veiculosFiltrados.map((veiculo) => (
                <tr key={veiculo.id}>
                  <td>
                    <span className="placa">{veiculo.placa}</span>
                  </td>
                  <td>{veiculo.marca}</td>
                  <td>{veiculo.modelo}</td>
                  <td>{veiculo.ano}</td>
                  <td>{buscarProprietario(veiculo.clienteId)}</td>
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="icon-button view"
                        title="Visualizar veículo"
                        aria-label={`Visualizar ${veiculo.placa}`}
                        onClick={() => setVeiculoVisualizando(veiculo)}
                      >
                        <FiEye />
                      </button>
                      <button
                        type="button"
                        className="icon-button edit"
                        title="Editar veículo"
                        aria-label={`Editar ${veiculo.placa}`}
                        onClick={() => abrirEdicao(veiculo)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        type="button"
                        className="icon-button delete"
                        title="Excluir veículo"
                        aria-label={`Excluir ${veiculo.placa}`}
                        onClick={() => excluirVeiculo(veiculo)}
                      >
                        <FiTrash2 />
                      </button>
                      <button
                        type="button"
                        className="icon-button history"
                        title="Histórico de serviços"
                        aria-label={`Histórico de ${veiculo.placa}`}
                        onClick={() => setVeiculoHistorico(veiculo)}
                      >
                        <FiClock />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {veiculosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-row">
                    {carregando ? "Carregando veículos..." : "Nenhum veículo encontrado."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {veiculos.length > 0 && (
          <p className="page-contagem">
            Exibindo {veiculosFiltrados.length} de {veiculos.length}{" "}
            {veiculos.length === 1 ? "veículo" : "veículos"}
          </p>
        )}
      </section>
      {modalAberto && (
        <ModalVeiculo
          key={veiculoEditando?.id ?? "novo"}
          veiculo={veiculoEditando}
          onClose={fecharModal}
          onSalvar={salvarVeiculo}
        />
      )}
      {veiculoVisualizando && (
        <Modal titulo="Dados do Veículo" onClose={() => setVeiculoVisualizando(null)}>
          <div className="detail-grid">
            <div className="detail-field">
              <strong>Placa</strong>
              <span>{veiculoVisualizando.placa}</span>
            </div>
            <div className="detail-field">
              <strong>Ano</strong>
              <span>{veiculoVisualizando.ano}</span>
            </div>
            <div className="detail-field">
              <strong>Marca</strong>
              <span>{veiculoVisualizando.marca}</span>
            </div>
            <div className="detail-field">
              <strong>Modelo</strong>
              <span>{veiculoVisualizando.modelo}</span>
            </div>
            <div className="detail-field full">
              <strong>Proprietário</strong>
              <span>{buscarProprietario(veiculoVisualizando.clienteId)}</span>
            </div>
          </div>
          <div className="modal-footer">
            <button
              className="btn-secondary"
              type="button"
              onClick={() => setVeiculoVisualizando(null)}
            >
              Fechar
            </button>
          </div>
        </Modal>
      )}
      {veiculoHistorico && (
        <HistoricoVeiculo veiculo={veiculoHistorico} onClose={() => setVeiculoHistorico(null)} />
      )}
    </>
  );
}
