import {useEffect, useId, useRef} from 'react';
import type {ReactNode} from 'react';
import {X} from 'lucide-react';

export function ErrosEquipe({erros}: {erros: string[]}) {
  if (erros.length === 0) return null;

  return (
    <div className="equipe-feedback equipe-erro" role="alert">
      {[...new Set(erros)].map((erro) => <p key={erro}>{erro}</p>)}
    </div>
  );
}

export function ModalEquipe({titulo, fechar, ocupado, children}: {
  titulo: string;
  fechar: () => void;
  ocupado: boolean;
  children: ReactNode;
}) {
  const elemento = useRef<HTMLDialogElement>(null);
  const tituloId = useId();

  useEffect(() => {
    const dialogo = elemento.current;
    dialogo?.showModal();
    return () => dialogo?.close();
  }, []);

  return (
    <dialog
      ref={elemento}
      className="equipe-modal"
      aria-labelledby={tituloId}
      onCancel={(evento) => {
        evento.preventDefault();
        if (!ocupado) fechar();
      }}
    >
      <div className="equipe-modal-titulo">
        <h2 id={tituloId}>{titulo}</h2>
        <button type="button" className="equipe-icone" aria-label="Fechar" disabled={ocupado} onClick={fechar}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
