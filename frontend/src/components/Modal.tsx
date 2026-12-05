import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";

type ModalProps = {
  titulo: string;
  subtitulo?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  semCabecalho?: boolean;
};

let modaisAbertos = 0;

export default function Modal({
  titulo,
  subtitulo,
  onClose,
  children,
  className = "",
  semCabecalho = false
}: ModalProps) {
  const idTitulo = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  const caixaRef = useRef<HTMLDivElement>(null);
  const fecharRef = useRef(onClose);

  useEffect(() => {
    fecharRef.current = onClose;
  });

  useEffect(() => {
    const focoAnterior = document.activeElement as HTMLElement | null;
    if (caixaRef.current && !caixaRef.current.contains(document.activeElement)) {
      caixaRef.current.focus();
    }

    function aoPressionarTecla(evento: KeyboardEvent) {
      if (evento.key !== "Escape" || evento.defaultPrevented) return;
      const overlays = document.querySelectorAll(".modal-overlay");
      if (overlays[overlays.length - 1] !== overlayRef.current) return;
      fecharRef.current();
    }

    modaisAbertos++;
    document.body.classList.add("modal-aberto");
    document.addEventListener("keydown", aoPressionarTecla);
    return () => {
      document.removeEventListener("keydown", aoPressionarTecla);
      modaisAbertos--;
      if (modaisAbertos === 0) document.body.classList.remove("modal-aberto");
      focoAnterior?.focus?.();
    };
  }, []);

  return createPortal(
    <div className="modal-overlay" ref={overlayRef}>
      <div
        ref={caixaRef}
        className={`modal-box ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={semCabecalho ? undefined : idTitulo}
        aria-label={semCabecalho ? titulo : undefined}
        tabIndex={-1}
      >
        {!semCabecalho && (
          <div className="modal-heading">
            <div>
              <h2 id={idTitulo}>{titulo}</h2>
              {subtitulo && <p>{subtitulo}</p>}
            </div>
            <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
              <FiX />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
