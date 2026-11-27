import {Link} from 'react-router-dom';
import ResumoReserva from '../components/ResumoReserva';
import type {FormaPagamento, ReservaConfirmada} from '../types';

interface Props {
  reserva: ReservaConfirmada;
  forma: FormaPagamento;
  temConta: boolean;
  reiniciar: () => void;
}

export default function Confirmacao({reserva, forma, temConta, reiniciar}: Props) {
  return (
    <div className="confirmation">
      <header className="page-heading">
        <svg
          className="confirmation-icon"
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle className="confirmation-icon-circle" cx="12" cy="12" r="10" pathLength="1" transform="rotate(-90 12 12)" />
          <path className="confirmation-icon-check" d="m8.5 12.5 2.25 2.25 4.75-5.25" pathLength="1" />
        </svg>
        <h1>Agendamento confirmado</h1>
        <p>Reserva #{reserva.id} · {forma} simulado</p>
        <p className="confirmation-message">Em breve, você receberá uma mensagem com a confirmação do serviço.</p>
      </header>
      <ResumoReserva servicos={reserva.servicos} barbeiro={reserva.barbeiro.nome} data={reserva.data} hora={reserva.hora} subtotal={reserva.subtotal}>
        <button type="button" className="button button-primary" onClick={reiniciar}>Novo agendamento</button>
      </ResumoReserva>
      {temConta && (
        <p className="confirmation-account">
          <Link to="/admin/minha-conta" className="text-button">Ver meus agendamentos</Link>
        </p>
      )}
    </div>
  );
}
