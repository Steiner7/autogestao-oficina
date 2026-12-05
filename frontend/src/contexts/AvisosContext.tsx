import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode
} from "react";
import { FiAlertTriangle, FiCheckCircle, FiHelpCircle, FiX, FiXCircle } from "react-icons/fi";
import Modal from "../components/Modal";

export type TipoAviso = "sucesso" | "erro" | "alerta";

type Aviso = { id: number; tipo: TipoAviso; mensagem: string };

type OpcoesConfirmacao = {
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  perigo?: boolean;
};

type Confirmacao = OpcoesConfirmacao & { responder: (resposta: boolean) => void };

type AvisosContextType = {
  avisar: (mensagem: string, tipo?: TipoAviso) => void;
  confirmar: (opcoes: OpcoesConfirmacao) => Promise<boolean>;
};

const DURACAO_MS: Record<TipoAviso, number> = { sucesso: 4000, alerta: 6000, erro: 7000 };

const ICONES: Record<TipoAviso, ReactNode> = {
  sucesso: <FiCheckCircle />,
  erro: <FiXCircle />,
  alerta: <FiAlertTriangle />
};

const TITULOS: Record<TipoAviso, string> = {
  sucesso: "Tudo certo",
  erro: "Não foi possível concluir",
  alerta: "Atenção"
};

const AvisosContext = createContext<AvisosContextType | undefined>(undefined);

function ItemAviso({ aviso, onFechar }: { aviso: Aviso; onFechar: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onFechar(aviso.id), DURACAO_MS[aviso.tipo]);
    return () => window.clearTimeout(timer);
  }, [aviso, onFechar]);

  return (
    <div className={`aviso aviso-${aviso.tipo}`} role={aviso.tipo === "erro" ? "alert" : "status"}>
      <span className="aviso-icone" aria-hidden="true">
        {ICONES[aviso.tipo]}
      </span>
      <div className="aviso-texto">
        <strong>{TITULOS[aviso.tipo]}</strong>
        <p>{aviso.mensagem}</p>
      </div>
      <button
        type="button"
        className="aviso-fechar"
        onClick={() => onFechar(aviso.id)}
        aria-label="Fechar aviso"
      >
        <FiX />
      </button>
      <span
        className="aviso-progresso"
        style={{ animationDuration: `${DURACAO_MS[aviso.tipo]}ms` }}
        aria-hidden="true"
      />
    </div>
  );
}

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [confirmacao, setConfirmacao] = useState<Confirmacao | null>(null);
  const proximoId = useRef(1);

  const fecharAviso = useCallback((id: number) => {
    setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id));
  }, []);

  const avisar = useCallback((mensagem: string, tipo: TipoAviso = "sucesso") => {
    const id = proximoId.current++;
    setAvisos((atuais) => [...atuais.slice(-2), { id, tipo, mensagem }]);
  }, []);

  const confirmar = useCallback(
    (opcoes: OpcoesConfirmacao) =>
      new Promise<boolean>((resolve) => {
        setConfirmacao({
          ...opcoes,
          responder: (resposta) => {
            setConfirmacao(null);
            resolve(resposta);
          }
        });
      }),
    []
  );

  return (
    <AvisosContext.Provider value={{ avisar, confirmar }}>
      {children}
      <div className="avisos-area" aria-live="polite">
        {avisos.map((aviso) => (
          <ItemAviso key={aviso.id} aviso={aviso} onFechar={fecharAviso} />
        ))}
      </div>
      {confirmacao && (
        <Modal
          titulo={confirmacao.titulo}
          onClose={() => confirmacao.responder(false)}
          className="confirmacao-modal"
          semCabecalho
        >
          <div className="confirmacao-corpo">
            <span
              className={`confirmacao-icone${confirmacao.perigo ? " perigo" : ""}`}
              aria-hidden="true"
            >
              {confirmacao.perigo ? <FiAlertTriangle /> : <FiHelpCircle />}
            </span>
            <h2>{confirmacao.titulo}</h2>
            <p>{confirmacao.mensagem}</p>
          </div>
          <div className="modal-footer confirmacao-botoes">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => confirmacao.responder(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={confirmacao.perigo ? "btn-danger" : "btn-primary"}
              onClick={() => confirmacao.responder(true)}
              autoFocus
            >
              {confirmacao.textoConfirmar ?? "Confirmar"}
            </button>
          </div>
        </Modal>
      )}
    </AvisosContext.Provider>
  );
}

export function useAvisos() {
  const context = useContext(AvisosContext);
  if (!context) throw new Error("useAvisos deve ser usado dentro de AvisosProvider");
  return context;
}
