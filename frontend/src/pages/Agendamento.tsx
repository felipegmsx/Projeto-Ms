import { useLayoutEffect, useRef } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Check } from 'lucide-react';
import { reservaSchema } from '@ms-barbearia/shared';
import HorariosReserva from '../components/HorariosReserva';
import ResumoReserva from '../components/ResumoReserva';
import SeletorOpcoes from '../components/SeletorOpcoes';
import { reais } from '../lib/format';
import { editarTelefone } from '../lib/telefone';
import type { ReservaCatalogo, ReservaRascunho } from '../types';

interface Props {
  catalogo: ReservaCatalogo;
  rascunho: ReservaRascunho;
  atualizar: (alteracao: Partial<ReservaRascunho>) => void;
  continuar: (rascunho: ReservaRascunho) => void;
  aviso: string;
}

export default function Agendamento({ catalogo, rascunho, atualizar, continuar, aviso }: Props) {
  const campoTelefone = useRef<HTMLInputElement>(null);
  const cursorTelefone = useRef<number | null>(null);
  const { servicoIds, barbeiroId, data, hora } = rascunho;
  const selecionados = catalogo.servicos.filter((servico) => servicoIds.includes(servico.id));
  const barbeiro = catalogo.barbeiros.find((pessoa) => pessoa.id === barbeiroId);
  const selecaoCompleta = Boolean(selecionados.length && barbeiro && data && hora);
  const reservaValidada = reservaSchema.safeParse(rascunho);
  const pronto = selecaoCompleta && reservaValidada.success;
  const erro = selecaoCompleta && !reservaValidada.success ? reservaValidada.error.issues[0]?.message : undefined;

  useLayoutEffect(() => {
    const posicao = cursorTelefone.current;
    if (posicao === null) return;
    cursorTelefone.current = null;
    campoTelefone.current?.setSelectionRange(posicao, posicao);
  });

  function atualizarTelefone(event: ChangeEvent<HTMLInputElement>) {
    const { value, selectionStart } = event.currentTarget;
    const tipo = (event.nativeEvent as InputEvent).inputType;
    const { telefone, posicao } = editarTelefone(value, selectionStart ?? value.length, rascunho.telefone, tipo);
    cursorTelefone.current = posicao;
    atualizar({ telefone });
  }

  function alternarServico(id: number) {
    atualizar({
      servicoIds: servicoIds.includes(id) ? servicoIds.filter((item) => item !== id) : [...servicoIds, id],
      hora: '',
    });
  }

  function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pronto) continuar(reservaValidada.data);
  }

  return (
    <>
      <header className="page-heading">
        <h1>Agende seu horário</h1>
        <p>Escolha os serviços, o barbeiro e o melhor horário para você.</p>
      </header>
      <div className="booking-grid">
        <form className="booking-form" id="booking-form" onSubmit={enviar}>
          <section className="booking-section" aria-labelledby="titulo-servicos">
            <div className="section-heading">
              <h2 id="titulo-servicos">Serviços</h2>
              <p>Selecione um ou mais serviços.</p>
            </div>
            <SeletorOpcoes
              rotulo="Selecionar serviço"
              valor={selecionados.map((servico) => servico.nome).join(', ')}
              rotuloConfirmacao={catalogo.servicos.length ? 'Confirmar serviços' : undefined}
            >
              <fieldset>
                <legend className="sr-only">Serviços</legend>
                {catalogo.servicos.length > 0 ? (
                  <ul className="choice-list">
                    {catalogo.servicos.map((servico) => (
                      <li key={servico.id}>
                        <label className="choice-option">
                          <input type="checkbox" checked={servicoIds.includes(servico.id)} onChange={() => alternarServico(servico.id)}
                            aria-labelledby={'servico-' + servico.id} aria-describedby={'servico-detalhes-' + servico.id} />
                          <span className="choice-row service-row">
                            <span className="checkbox-mark" aria-hidden="true"><Check size={13} strokeWidth={2.5} /></span>
                            <strong id={'servico-' + servico.id}>{servico.nome}</strong>
                            <span className="service-meta" id={'servico-detalhes-' + servico.id}>
                              <span>{servico.duracao} min</span><b>{reais(servico.preco)}</b>
                            </span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : <p className="field-hint">Nenhum serviço disponível.</p>}
              </fieldset>
            </SeletorOpcoes>
          </section>

          <section className="booking-section" aria-labelledby="titulo-barbeiros">
            <div className="section-heading"><h2 id="titulo-barbeiros">Barbeiro</h2></div>
            <SeletorOpcoes rotulo="Selecione o barbeiro" valor={barbeiro?.nome} fecharAoSelecionar>
              <fieldset>
                <legend className="sr-only">Barbeiro</legend>
                {catalogo.barbeiros.length > 0 ? (
                  <ul className="choice-list">
                    {catalogo.barbeiros.map((pessoa) => (
                      <li key={pessoa.id}>
                        <label className="choice-option">
                          <input type="radio" name="barbeiro" value={pessoa.id} checked={barbeiroId === pessoa.id}
                            onChange={() => atualizar({ barbeiroId: pessoa.id, hora: '' })} />
                          <span className="choice-row">
                            <span className="radio-mark" aria-hidden="true" />
                            <strong>{pessoa.nome}</strong>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                ) : <p className="field-hint">Nenhum barbeiro disponível.</p>}
              </fieldset>
            </SeletorOpcoes>
          </section>

          <HorariosReserva rascunho={rascunho} atualizar={atualizar} aviso={aviso} />

          <section className="booking-section contact-section" aria-labelledby="titulo-contato">
            <div className="section-heading"><h2 id="titulo-contato">Seus dados</h2></div>
            <div className="contact-grid">
              <label className="field">
                Nome completo
                <input type="text" name="nome" autoComplete="name" placeholder="Seu nome" minLength={3} maxLength={100} required
                  value={rascunho.nome} onChange={(event) => atualizar({ nome: event.target.value })} />
              </label>
              <label className="field">
                Telefone com DDD
                <input ref={campoTelefone} type="tel" name="telefone" autoComplete="tel-national" placeholder="(85) 99999-0000" required
                  value={rascunho.telefone} onChange={atualizarTelefone} />
              </label>
              <label className="field">
                E-mail
                <input type="email" name="email" autoComplete="email" placeholder="voce@exemplo.com" required
                  value={rascunho.email} onChange={(event) => atualizar({ email: event.target.value })} />
              </label>
            </div>
            {erro && <p className="field-hint" id="dados-reserva-aviso">{erro}</p>}
          </section>
        </form>
        <ResumoReserva servicos={selecionados} barbeiro={barbeiro?.nome} data={data} hora={hora}>
          <button className="button button-primary" type="submit" form="booking-form" disabled={!pronto}
            aria-describedby={erro ? 'dados-reserva-aviso' : undefined}>Continuar para pagamento</button>
        </ResumoReserva>
      </div>
    </>
  );
}
