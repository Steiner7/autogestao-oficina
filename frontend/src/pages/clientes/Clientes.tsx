import { useState } from "react";
import { FiEye, FiEdit2, FiTrash2, FiPlus } from "react-icons/fi";
import ErroCarregamento from "../../components/ErroCarregamento";
import Modal from "../../components/Modal";
import ModalCliente from "../../components/ModalCliente";
import type { DadosCliente } from "../../components/ModalCliente";
import { useAvisos } from "../../contexts/AvisosContext";
import { useClientes } from "../../contexts/ClientesContext";
import { useVeiculos } from "../../contexts/VeiculosContext";
import { useTituloPagina } from "../../hooks/useTituloPagina";
import { mensagemDeErro } from "../../services/api";
import type { Cliente } from "../../types/Cliente";
import { somenteDigitos } from "../../utils/mascaras";
import { contemTexto } from "../../utils/texto";

export default function Clientes() {
  useTituloPagina("Clientes");
  const { avisar, confirmar } = useAvisos();
  const {
    clientes,
    carregando,
    erro,
    recarregar,
    criarCliente,
    atualizarCliente,
    excluirCliente: removerCliente
  } = useClientes();
  const { veiculos } = useVeiculos();
  const [pesquisa, setPesquisa] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);
  const [clienteVisualizando, setClienteVisualizando] = useState<Cliente | null>(null);

  const cpfPesquisa = somenteDigitos(pesquisa);
  const clientesFiltrados = clientes.filter(
    (cliente) =>
      contemTexto(cliente.nome, pesquisa) ||
      (cpfPesquisa.length > 0 && somenteDigitos(cliente.cpf).includes(cpfPesquisa))
  );

  function abrirCadastro() {
    setClienteEditando(null);
    setModalAberto(true);
  }

  function abrirEdicao(cliente: Cliente) {
    setClienteEditando(cliente);
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setClienteEditando(null);
  }

  async function salvarCliente(dados: DadosCliente) {
    try {
      if (clienteEditando) {
        await atualizarCliente(clienteEditando.id, dados);
        avisar("Cliente atualizado com sucesso!");
      } else {
        await criarCliente(dados);
        avisar("Cliente cadastrado com sucesso!");
      }
      fecharModal();
    } catch (e) {
      avisar(mensagemDeErro(e), "erro");
    }
  }

  async function excluirCliente(cliente: Cliente) {
    if (veiculos.some((veiculo) => veiculo.clienteId === cliente.id)) {
      avisar(
        `${cliente.nome} possui veículos cadastrados. Exclua ou transfira os veículos antes de excluir o cliente.`,
        "alerta"
      );
      return;
    }
    const confirmado = await confirmar({
      titulo: "Excluir cliente?",
      mensagem: `O cliente ${cliente.nome} será removido permanentemente. Esta ação não pode ser desfeita.`,
      textoConfirmar: "Excluir",
      perigo: true
    });
    if (!confirmado) return;
    try {
      await removerCliente(cliente.id);
      avisar("Cliente excluído com sucesso!");
    } catch (e) {
      avisar(mensagemDeErro(e), "erro");
    }
  }

  return (
    <>
      <header className="page-header">
        <h1>Clientes</h1>
        <p>Gerencie os clientes cadastrados na oficina.</p>
      </header>
      {erro && <ErroCarregamento mensagem={erro} onTentarNovamente={recarregar} />}
      <section className="page-panel">
        <div className="page-toolbar">
          <input
            type="search"
            placeholder="Pesquisar por nome ou CPF..."
            aria-label="Pesquisar clientes"
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
          />
          <button type="button" className="btn-primary" onClick={abrirCadastro}>
            <FiPlus aria-hidden="true" /> Novo Cliente
          </button>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.map((cliente) => (
                <tr key={cliente.id}>
                  <td>{cliente.nome}</td>
                  <td>{cliente.cpf}</td>
                  <td>{cliente.telefone || "—"}</td>
                  <td>{cliente.email || "—"}</td>
                  <td>
                    <div className="action-group">
                      <button
                        type="button"
                        className="icon-button view"
                        title="Visualizar cliente"
                        aria-label={`Visualizar ${cliente.nome}`}
                        onClick={() => setClienteVisualizando(cliente)}
                      >
                        <FiEye />
                      </button>
                      <button
                        type="button"
                        className="icon-button edit"
                        title="Editar cliente"
                        aria-label={`Editar ${cliente.nome}`}
                        onClick={() => abrirEdicao(cliente)}
                      >
                        <FiEdit2 />
                      </button>
                      <button
                        type="button"
                        className="icon-button delete"
                        title="Excluir cliente"
                        aria-label={`Excluir ${cliente.nome}`}
                        onClick={() => excluirCliente(cliente)}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="empty-row">
                    {carregando ? "Carregando clientes..." : "Nenhum cliente encontrado."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {clientes.length > 0 && (
          <p className="page-contagem">
            Exibindo {clientesFiltrados.length} de {clientes.length}{" "}
            {clientes.length === 1 ? "cliente" : "clientes"}
          </p>
        )}
      </section>

      {modalAberto && (
        <ModalCliente
          key={clienteEditando?.id ?? "novo"}
          cliente={clienteEditando}
          onClose={fecharModal}
          onSalvar={salvarCliente}
        />
      )}
      {clienteVisualizando && (
        <Modal titulo="Dados do Cliente" onClose={() => setClienteVisualizando(null)}>
          <div className="detail-grid">
            <div className="detail-field full">
              <strong>Nome</strong>
              <span>{clienteVisualizando.nome}</span>
            </div>
            <div className="detail-field">
              <strong>CPF</strong>
              <span>{clienteVisualizando.cpf}</span>
            </div>
            <div className="detail-field">
              <strong>Telefone</strong>
              <span>{clienteVisualizando.telefone || "Não informado"}</span>
            </div>
            <div className="detail-field full">
              <strong>E-mail</strong>
              <span>{clienteVisualizando.email || "Não informado"}</span>
            </div>
            <div className="detail-field full">
              <strong>Endereço</strong>
              <span>{clienteVisualizando.endereco || "Não informado"}</span>
            </div>
          </div>
          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setClienteVisualizando(null)}
            >
              Fechar
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
