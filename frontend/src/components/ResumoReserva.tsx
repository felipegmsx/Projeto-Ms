import type { ReactNode } from 'react';
import { CalendarDays, UserRound } from 'lucide-react';
import { diaDescritivo, formatarDuracao, reais } from '../lib/format';
import type { Servico } from '../types';

interface Props {
  servicos: Servico[];
  barbeiro?: string;
  data: string;
  hora: string;
  subtotal?: number;
  children?: ReactNode;
}

export default function ResumoReserva({ servicos, barbeiro, data, hora, subtotal, children }: Props) {
  const total = subtotal ?? servicos.reduce((soma, servico) => soma + servico.preco, 0);
  const duracao = servicos.reduce((soma, servico) => soma + servico.duracao, 0);

  return (
    <aside className="summary" aria-labelledby="resumo-titulo">
      <h2 id="resumo-titulo">Resumo do agendamento</h2>
      <div className="summary-services">
        {servicos.length ? (
          <ul className="price-list">
            {servicos.map((servico) => <li key={servico.id}><span>{servico.nome}</span><span>{reais(servico.preco)}</span></li>)}
          </ul>
        ) : <p className="summary-empty">Nenhum serviço selecionado.</p>}
      </div>
      <dl className="summary-details">
        <div>
          <UserRound size={16} aria-hidden="true" />
          <div><dt>Barbeiro</dt><dd>{barbeiro || 'A escolher'}</dd></div>
        </div>
        <div>
          <CalendarDays size={16} aria-hidden="true" />
          <div><dt>Data e horário</dt><dd>{data && hora ? diaDescritivo(data) + ' às ' + hora : 'A escolher'}</dd></div>
        </div>
      </dl>
      <dl className="summary-total" aria-live="polite">
        <div>
          <dt>Subtotal</dt>
          <dd><strong>{reais(total)}</strong></dd>
        </div>
        {duracao > 0 && (
          <div className="summary-estimate">
            <dt>Estimativa de corte</dt>
            <dd>{formatarDuracao(duracao)}</dd>
          </div>
        )}
      </dl>
      {children}
    </aside>
  );
}
