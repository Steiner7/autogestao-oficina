import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useClientes } from "../contexts/ClientesContext";
import { mensagemDeErro } from "../services/api";
import {
  anosPadrao,
  descobrirTipo,
  listarAnos,
  listarMarcas,
  listarModelos,
  mesmoNome,
  TIPOS_VEICULO,
  type ItemFipe,
  type TipoVeiculo
} from "../services/fipe";
import type { Cliente } from "../types/Cliente";
import type { Veiculo } from "../types/Veiculo";
import { normalizarTexto } from "../utils/texto";
import CampoSugestoes from "./CampoSugestoes";
import Modal from "./Modal";

export type DadosVeiculo = Omit<Veiculo, "id">;

type ModalVeiculoProps = {
  onClose: () => void;
  onSalvar: (dados: DadosVeiculo) => Promise<void>;
  veiculo?: Veiculo | null;
};

function rotuloCliente(cliente: Cliente) {
  return `${cliente.nome} — ${cliente.cpf}`;
}

function nomesUnicos(itens: ItemFipe[]) {
  return [...new Set(itens.map((item) => item.nome))];
}

export default function ModalVeiculo({ onClose, onSalvar, veiculo }: ModalVeiculoProps) {
  const { clientes } = useClientes();
  const [proprietario, setProprietario] = useState(() => {
    const dono = clientes.find((c) => c.id === veiculo?.clienteId);
    return dono ? rotuloCliente(dono) : "";
  });
  const [placa, setPlaca] = useState(veiculo?.placa ?? "");
  const [marca, setMarca] = useState(veiculo?.marca ?? "");
  const [modelo, setModelo] = useState(veiculo?.modelo ?? "");
  const [ano, setAno] = useState(veiculo ? String(veiculo.ano) : "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [tipo, setTipo] = useState<TipoVeiculo | null>(veiculo ? null : "carros");
  const [marcasFipe, setMarcasFipe] = useState<ItemFipe[]>([]);
  const [modelosFipe, setModelosFipe] = useState<ItemFipe[]>([]);
  const [anosFipe, setAnosFipe] = useState<number[]>([]);
  const [carregandoMarcas, setCarregandoMarcas] = useState(true);
  const [carregandoModelos, setCarregandoModelos] = useState(false);
  const [carregandoAnos, setCarregandoAnos] = useState(false);
  const [erroFipe, setErroFipe] = useState("");

  const codigoMarca = marcasFipe.find((m) => mesmoNome(m.nome, marca.trim()))?.codigo ?? "";
  const codigoModelo = modelosFipe.find((m) => mesmoNome(m.nome, modelo.trim()))?.codigo ?? "";
  const nomesMarcas = useMemo(() => nomesUnicos(marcasFipe), [marcasFipe]);
  const nomesModelos = useMemo(() => nomesUnicos(modelosFipe), [modelosFipe]);
  const rotulosClientes = useMemo(() => clientes.map(rotuloCliente), [clientes]);

  useEffect(() => {
    if (!veiculo) return;
    descobrirTipo(veiculo.marca, veiculo.modelo)
      .then(setTipo)
      .catch((e) => {
        setErroFipe(mensagemDeErro(e));
        setCarregandoMarcas(false);
      });
  }, [veiculo]);

  useEffect(() => {
    if (!tipo) return;
    let ativo = true;
    setCarregandoMarcas(true);
    setMarcasFipe([]);
    listarMarcas(tipo)
      .then((marcas) => {
        if (ativo) setMarcasFipe(marcas);
      })
      .catch((e) => {
        if (ativo) setErroFipe(mensagemDeErro(e));
      })
      .finally(() => {
        if (ativo) setCarregandoMarcas(false);
      });
    return () => {
      ativo = false;
    };
  }, [tipo]);

  useEffect(() => {
    if (!tipo || !codigoMarca) {
      setModelosFipe([]);
      return;
    }
    let ativo = true;
    setCarregandoModelos(true);
    listarModelos(tipo, codigoMarca)
      .then((modelos) => {
        if (ativo) setModelosFipe(modelos);
      })
      .catch((e) => {
        if (ativo) setErroFipe(mensagemDeErro(e));
      })
      .finally(() => {
        if (ativo) setCarregandoModelos(false);
      });
    return () => {
      ativo = false;
    };
  }, [tipo, codigoMarca]);

  useEffect(() => {
    if (!tipo || !codigoMarca || !codigoModelo) {
      setAnosFipe([]);
      return;
    }
    let ativo = true;
    setCarregandoAnos(true);
    listarAnos(tipo, codigoMarca, codigoModelo)
      .then((anos) => {
        if (ativo) setAnosFipe(anos);
      })
      .catch(() => {
        if (ativo) setAnosFipe([]);
      })
      .finally(() => {
        if (ativo) setCarregandoAnos(false);
      });
    return () => {
      ativo = false;
    };
  }, [tipo, codigoMarca, codigoModelo]);

  const opcoesAno = anosFipe.length > 0 ? anosFipe : anosPadrao();
  const anoForaDaLista = Boolean(ano) && !opcoesAno.includes(Number(ano));

  function trocarTipo(novoTipo: TipoVeiculo) {
    setTipo(novoTipo);
    setMarca("");
    setModelo("");
    setAno("");
  }

  function trocarMarca(nome: string) {
    if (nome === marca) return;
    setMarca(nome);
    if (!mesmoNome(nome.trim(), marca.trim())) {
      setModelo("");
      setAno("");
    }
  }

  function trocarModelo(nome: string) {
    if (nome === modelo) return;
    setModelo(nome);
    if (!mesmoNome(nome.trim(), modelo.trim())) setAno("");
  }

  function buscarCliente() {
    const termo = normalizarTexto(proprietario.trim());
    const porRotulo = clientes.find((c) => normalizarTexto(rotuloCliente(c)) === termo);
    if (porRotulo) return porRotulo;
    const porNome = clientes.filter((c) => normalizarTexto(c.nome) === termo);
    return porNome.length === 1 ? porNome[0] : undefined;
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cliente = buscarCliente();
    const placaNormalizada = placa.trim().toUpperCase().replace(/[-\s]/g, "");
    const anoNumero = Number(ano);
    if (!cliente) {
      setErro("Selecione um proprietário da lista de sugestões.");
      return;
    }
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placaNormalizada)) {
      setErro("Informe uma placa válida: ABC1234 ou ABC1D23.");
      return;
    }
    if (!marca.trim() || !modelo.trim()) {
      setErro("Informe a marca e o modelo do veículo.");
      return;
    }
    if (
      !Number.isInteger(anoNumero) ||
      anoNumero < 1900 ||
      anoNumero > new Date().getFullYear() + 1
    ) {
      setErro("Informe um ano válido.");
      return;
    }
    setErro("");
    setSalvando(true);
    try {
      await onSalvar({
        clienteId: cliente.id,
        placa: placaNormalizada,
        marca: marca.trim(),
        modelo: modelo.trim(),
        ano: anoNumero
      });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal
      titulo={veiculo ? "Editar Veículo" : "Novo Veículo"}
      subtitulo="Digite para buscar a marca e o modelo na tabela FIPE."
      onClose={onClose}
      className="modal-medio"
    >
      <form onSubmit={salvar} noValidate>
        <div className="form-grid">
          <div className="form-field full">
            <label htmlFor="veiculo-cliente">Proprietário *</label>
            <CampoSugestoes
              id="veiculo-cliente"
              valor={proprietario}
              sugestoes={rotulosClientes}
              onChange={setProprietario}
              placeholder="Digite o nome ou CPF do cliente"
              textoSemResultado="Nenhum cliente encontrado."
              required
            />
          </div>
          <div className="form-field">
            <label htmlFor="veiculo-placa">Placa *</label>
            <input
              id="veiculo-placa"
              value={placa}
              onChange={(e) => setPlaca(e.target.value.toUpperCase())}
              maxLength={8}
              placeholder="ABC1D23"
              required
            />
          </div>
          {erroFipe ? (
            <div className="form-field">
              <label htmlFor="veiculo-ano">Ano *</label>
              <input
                id="veiculo-ano"
                inputMode="numeric"
                value={ano}
                onChange={(e) => setAno(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder={String(new Date().getFullYear())}
                required
              />
            </div>
          ) : (
            <div className="form-field">
              <label htmlFor="veiculo-tipo">Tipo de veículo *</label>
              <select
                id="veiculo-tipo"
                value={tipo ?? ""}
                onChange={(e) => trocarTipo(e.target.value as TipoVeiculo)}
                disabled={!tipo}
              >
                {!tipo && <option value="">Identificando tipo...</option>}
                {TIPOS_VEICULO.map((t) => (
                  <option key={t.valor} value={t.valor}>
                    {t.rotulo}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="form-field full">
            <label htmlFor="veiculo-marca">Marca *</label>
            <CampoSugestoes
              id="veiculo-marca"
              valor={marca}
              sugestoes={nomesMarcas}
              onChange={trocarMarca}
              carregando={!erroFipe && carregandoMarcas}
              textoCarregando="Carregando marcas da tabela FIPE..."
              placeholder="Digite a marca (ex.: Fiat, Chevrolet, Honda)"
              textoSemResultado="Marca não encontrada na FIPE. Ela será salva como digitada."
              maxLength={50}
              required
            />
          </div>
          <div className="form-field full">
            <label htmlFor="veiculo-modelo">Modelo *</label>
            <CampoSugestoes
              id="veiculo-modelo"
              valor={modelo}
              sugestoes={nomesModelos}
              onChange={trocarModelo}
              carregando={carregandoModelos}
              textoCarregando="Carregando modelos..."
              desabilitado={!erroFipe && !marca.trim()}
              placeholder={
                !erroFipe && !marca.trim() ? "Informe a marca primeiro" : "Digite o modelo"
              }
              textoSemResultado="Modelo não encontrado na FIPE. Ele será salvo como digitado."
              maxLength={50}
              required
            />
          </div>
          {!erroFipe && (
            <div className="form-field">
              <label htmlFor="veiculo-ano">Ano *</label>
              <select
                id="veiculo-ano"
                value={ano}
                onChange={(e) => setAno(e.target.value)}
                disabled={carregandoAnos}
                required
              >
                <option value="">
                  {carregandoAnos ? "Carregando anos..." : "Selecione o ano"}
                </option>
                {anoForaDaLista && <option value={ano}>{ano}</option>}
                {opcoesAno.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        {erroFipe && <p className="info-box">{erroFipe} Informe a marca e o modelo manualmente.</p>}
        {clientes.length === 0 && (
          <p className="info-box">Cadastre um cliente antes de cadastrar veículos.</p>
        )}
        {erro && (
          <p className="form-error" role="alert">
            {erro}
          </p>
        )}
        <div className="modal-footer">
          <button className="btn-secondary" type="button" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={salvando}>
            {salvando ? "Salvando..." : veiculo ? "Salvar Alterações" : "Salvar Veículo"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
