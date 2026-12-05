import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode
} from "react";
import { FiChevronDown } from "react-icons/fi";
import { normalizarTexto } from "../utils/texto";
import "./CampoSugestoes.css";

type CampoSugestoesProps = {
  id: string;
  valor: string;
  sugestoes: string[];
  onChange: (valor: string) => void;
  placeholder?: string;
  carregando?: boolean;
  textoCarregando?: string;
  desabilitado?: boolean;
  maxLength?: number;
  required?: boolean;
  textoSemResultado?: string;
};

const LIMITE_SUGESTOES = 80;

function palavrasDaBusca(termo: string) {
  return normalizarTexto(termo).split(/\s+/).filter(Boolean);
}

function filtrarSugestoes(sugestoes: string[], termo: string) {
  const palavras = palavrasDaBusca(termo);
  if (palavras.length === 0) return sugestoes.slice(0, LIMITE_SUGESTOES);
  const buscaCompleta = palavras.join(" ");
  return sugestoes
    .map((texto) => {
      const normalizado = normalizarTexto(texto);
      if (!palavras.every((palavra) => normalizado.includes(palavra))) return null;
      const posicao = normalizado.indexOf(palavras[0]);
      const inicioDePalavra = posicao === 0 || /[\s\-/.(]/.test(normalizado[posicao - 1]);
      const prioridade = normalizado.startsWith(buscaCompleta)
        ? 0
        : normalizado.includes(buscaCompleta)
          ? 1
          : inicioDePalavra
            ? 2
            : 3;
      return { texto, posicao, prioridade };
    })
    .filter((item) => item !== null)
    .sort((a, b) => a.prioridade - b.prioridade || a.posicao - b.posicao)
    .slice(0, LIMITE_SUGESTOES)
    .map((item) => item.texto);
}

function TextoDestacado({ texto, termo }: { texto: string; termo: string }) {
  const normalizado = normalizarTexto(texto);
  const intervalos = palavrasDaBusca(termo)
    .map((palavra) => {
      const inicio = normalizado.indexOf(palavra);
      return inicio < 0 ? null : { inicio, fim: inicio + palavra.length };
    })
    .filter((intervalo) => intervalo !== null)
    .sort((a, b) => a.inicio - b.inicio);

  const partes: ReactNode[] = [];
  let cursor = 0;
  intervalos.forEach(({ inicio, fim }) => {
    if (fim <= cursor) return;
    const comeco = Math.max(inicio, cursor);
    if (comeco > cursor) partes.push(texto.slice(cursor, comeco));
    partes.push(<mark key={comeco}>{texto.slice(comeco, fim)}</mark>);
    cursor = fim;
  });
  partes.push(texto.slice(cursor));
  return <>{partes}</>;
}

export default function CampoSugestoes({
  id,
  valor,
  sugestoes,
  onChange,
  placeholder,
  carregando = false,
  textoCarregando = "Carregando...",
  desabilitado = false,
  maxLength,
  required,
  textoSemResultado = "Nenhuma sugestão encontrada."
}: CampoSugestoesProps) {
  const idLista = useId();
  const campoRef = useRef<HTMLDivElement>(null);
  const listaRef = useRef<HTMLUListElement>(null);
  const [paraCima, setParaCima] = useState(false);
  const [aberto, setAberto] = useState(false);
  const [destacado, setDestacado] = useState(0);
  const [termo, setTermo] = useState("");

  const filtradas = useMemo(() => filtrarSugestoes(sugestoes, termo), [sugestoes, termo]);
  const mostrarLista = aberto && !carregando && !desabilitado && sugestoes.length > 0;

  useLayoutEffect(() => {
    if (!mostrarLista || !campoRef.current) return;
    const campo = campoRef.current.getBoundingClientRect();
    const limite = campoRef.current.closest(".modal-box")?.getBoundingClientRect() ?? {
      top: 0,
      bottom: window.innerHeight
    };
    const espacoAbaixo = limite.bottom - campo.bottom;
    const espacoAcima = campo.top - limite.top;
    setParaCima(espacoAbaixo < 250 && espacoAcima > espacoAbaixo);
  }, [mostrarLista]);

  useEffect(() => {
    listaRef.current?.children[destacado]?.scrollIntoView({ block: "nearest" });
  }, [destacado, mostrarLista]);

  function abrir(termoInicial: string) {
    setTermo(termoInicial);
    setDestacado(0);
    setAberto(true);
  }

  function escolher(texto: string) {
    onChange(texto);
    setAberto(false);
  }

  function aoDigitar(texto: string) {
    onChange(texto);
    abrir(texto);
  }

  function aoSair() {
    setAberto(false);
    const exata = sugestoes.find((s) => normalizarTexto(s) === normalizarTexto(valor.trim()));
    if (exata && exata !== valor) onChange(exata);
  }

  function aoPressionarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "ArrowDown" || evento.key === "ArrowUp") {
      evento.preventDefault();
      if (!mostrarLista) {
        abrir("");
        return;
      }
      const passo = evento.key === "ArrowDown" ? 1 : -1;
      setDestacado((atual) => (atual + passo + filtradas.length) % Math.max(filtradas.length, 1));
    } else if (evento.key === "Enter" && mostrarLista && filtradas[destacado]) {
      evento.preventDefault();
      escolher(filtradas[destacado]);
    } else if (evento.key === "Escape" && mostrarLista) {
      evento.preventDefault();
      evento.stopPropagation();
      setAberto(false);
    }
  }

  return (
    <div className="campo-sugestoes" ref={campoRef}>
      <input
        id={id}
        value={valor}
        onChange={(e) => aoDigitar(e.target.value)}
        onFocus={() => abrir("")}
        onClick={() => !aberto && abrir("")}
        onBlur={aoSair}
        onKeyDown={aoPressionarTecla}
        placeholder={carregando ? textoCarregando : placeholder}
        disabled={desabilitado || carregando}
        maxLength={maxLength}
        required={required}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={mostrarLista}
        aria-controls={idLista}
        aria-activedescendant={
          mostrarLista && filtradas[destacado] ? `${idLista}-${destacado}` : undefined
        }
      />
      <FiChevronDown
        className={`campo-sugestoes-seta${mostrarLista ? " aberto" : ""}`}
        aria-hidden="true"
      />
      {mostrarLista && (
        <ul
          className={`campo-sugestoes-lista${paraCima ? " acima" : ""}`}
          id={idLista}
          role="listbox"
          ref={listaRef}
        >
          {filtradas.length === 0 ? (
            <li className="campo-sugestoes-vazio">{textoSemResultado}</li>
          ) : (
            filtradas.map((texto, indice) => (
              <li
                key={`${texto}-${indice}`}
                id={`${idLista}-${indice}`}
                role="option"
                aria-selected={indice === destacado}
                className={indice === destacado ? "destacado" : undefined}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setDestacado(indice)}
                onClick={() => escolher(texto)}
              >
                <TextoDestacado texto={texto} termo={termo} />
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
