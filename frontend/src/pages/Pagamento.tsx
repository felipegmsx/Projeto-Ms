import { useState } from 'react';
import { CreditCard, QrCode } from 'lucide-react';
import ResumoReserva from '../components/ResumoReserva';
import { mensagemDeErro } from '../lib/format';
import { ApiError, reservaApi } from '../services/api';
import type { Barbeiro, FormaPagamento, ReservaConfirmada, ReservaRascunho, Servico } from '../types';

interface Props {
  rascunho: ReservaRascunho;
  servicos: Servico[];
  barbeiro: Barbeiro;
  voltar: () => void;
  reverHorario: () => void;
  concluir: (reserva: ReservaConfirmada, forma: FormaPagamento) => void;
}

const formas = [
  { nome: 'Pix' as const, icone: QrCode },
  { nome: 'Cartão' as const, icone: CreditCard },
];

export default function Pagamento({ rascunho, servicos, barbeiro, voltar, reverHorario, concluir }: Props) {
  const [forma, setForma] = useState<FormaPagamento>('Pix');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const [conflito, setConflito] = useState(false);

  async function confirmar() {
    setEnviando(true);
    setErro('');
    try {
      concluir(await reservaApi.confirmar(rascunho), forma);
    } catch (error) {
      setErro(mensagemDeErro(error));
      setConflito(error instanceof ApiError && error.status === 409);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <header className="page-heading">
        <h1>Pagamento simulado</h1>
        <p>Nenhum valor será cobrado. A confirmação registra a reserva de demonstração.</p>
      </header>
      <div className="booking-grid payment-grid">
        <section className="booking-form payment-form" aria-labelledby="titulo-pagamento">
          <div className="section-heading">
            <h2 id="titulo-pagamento">Forma de pagamento</h2>
            <p>Escolha como deseja simular o pagamento.</p>
          </div>
          <fieldset className="payment-methods" disabled={enviando}>
            <legend className="sr-only">Forma de pagamento</legend>
            {formas.map(({ nome, icone: Icon }) => (
              <label className="payment-option" key={nome}>
                <input name="forma" type="radio" value={nome} checked={forma === nome} onChange={() => setForma(nome)} />
                <span className="payment-method">
                  <Icon size={21} aria-hidden="true" /><strong>{nome}</strong><span className="radio-mark" aria-hidden="true" />
                </span>
              </label>
            ))}
          </fieldset>
          {erro && <p className="form-error" role="alert">{erro}</p>}
          <button type="button" className="text-button payment-back" disabled={enviando} onClick={voltar}>Voltar ao agendamento</button>
        </section>
        <ResumoReserva servicos={servicos} barbeiro={barbeiro.nome} data={rascunho.data} hora={rascunho.hora}>
          {conflito
            ? <button type="button" className="button button-primary" onClick={reverHorario}>Escolher outro horário</button>
            : <button type="button" className="button button-primary" disabled={enviando} onClick={() => void confirmar()}>{enviando ? 'Confirmando…' : 'Simular pagamento'}</button>
          }
        </ResumoReserva>
      </div>
    </>
  );
}