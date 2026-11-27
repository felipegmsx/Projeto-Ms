import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

interface Props {
  rotulo: string;
  valor?: string;
  fecharAoSelecionar?: boolean;
  rotuloConfirmacao?: string;
  children: ReactNode;
}

export default function SeletorOpcoes({ rotulo, valor, fecharAoSelecionar, rotuloConfirmacao, children }: Props) {
  const [aberto, setAberto] = useState(false);
  const seletor = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const painelId = useId();

  useEffect(() => {
    if (!aberto) return;
    function fecharAoClicarFora(evento: PointerEvent) {
      if (evento.target instanceof Node && !seletor.current?.contains(evento.target)) setAberto(false);
    }
    document.addEventListener('pointerdown', fecharAoClicarFora);
    return () => document.removeEventListener('pointerdown', fecharAoClicarFora);
  }, [aberto]);

  function fecharComFoco() {
    botao.current?.focus({ preventScroll: true });
    setAberto(false);
  }

  return (
    <div
      className="choice-dropdown"
      ref={seletor}
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) setAberto(false);
      }}
      onKeyDown={(evento) => {
        if (aberto && evento.key === 'Escape') {
          evento.preventDefault();
          fecharComFoco();
        }
      }}
    >
      <button
        className="choice-trigger"
        ref={botao}
        type="button"
        aria-expanded={aberto}
        aria-controls={painelId}
        aria-label={valor ? rotulo + ', ' + valor : rotulo}
        onClick={() => setAberto(!aberto)}
      >
        <span>{valor || rotulo}</span>
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      <div
        className="choice-panel"
        id={painelId}
        hidden={!aberto}
        onClick={(evento) => {
          const opcao = evento.target;
          // As setas do teclado também acionam o rádio, mas devem manter a lista aberta.
          if (fecharAoSelecionar && evento.detail > 0 && opcao instanceof HTMLInputElement && opcao.type === 'radio') {
            fecharComFoco();
          }
        }}
      >
        {children}
        {rotuloConfirmacao && (
          <div className="choice-actions">
            <button className="button button-primary" type="button" disabled={!valor} onClick={fecharComFoco}>
              {rotuloConfirmacao}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
