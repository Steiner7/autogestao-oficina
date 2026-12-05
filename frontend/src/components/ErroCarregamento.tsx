import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";

type ErroCarregamentoProps = { mensagem: string; onTentarNovamente: () => void };

export default function ErroCarregamento({ mensagem, onTentarNovamente }: ErroCarregamentoProps) {
  return (
    <div className="notice-error" role="alert">
      <FiAlertCircle className="notice-icone" aria-hidden="true" />
      <span>{mensagem}</span>
      <button type="button" className="notice-acao" onClick={onTentarNovamente}>
        <FiRefreshCw aria-hidden="true" /> Tentar novamente
      </button>
    </div>
  );
}
