import { useEffect, useState } from 'react';
import { dataSchema } from '@ms-barbearia/shared';
import { hoje, mensagemDeErro } from '../lib/format';
import { reservaApi } from '../services/api';
import type { ReservaRascunho } from '../types';

interface Props {
  rascunho: ReservaRascunho;
  atualizar: (alteracao: Partial<ReservaRascunho>) => void;
  aviso: string;
}

export default function HorariosReserva({ rascunho, atualizar, aviso }: Props) {
  const { data, barbeiroId, hora } = rascunho;
  const servicoIds = rascunho.servicoIds.join(',');
  const [revisao, setRevisao] = useState(0);
  const [retorno, setRetorno] = useState<{ chave: string; horarios?: string[]; erro?: string }>();
  const pronto = Boolean(barbeiroId && servicoIds && dataSchema.safeParse(data).success && data >= hoje());
  const chave = [data, barbeiroId, servicoIds, revisao].join('|');

  useEffect(() => {
    if (!pronto) return;
    const controller = new AbortController();
    reservaApi.horarios({ data, barbeiroId, servicoIds: servicoIds.split(',').map(Number) }, controller.signal)
      .then(({ horarios }) => setRetorno({ chave, horarios }))
      .catch((erro: unknown) => {
        if (!controller.signal.aborted) setRetorno({ chave, erro: mensagemDeErro(erro) });
      });
    return () => controller.abort();
  }, [barbeiroId, chave, data, pronto, servicoIds]);

  const resultado = pronto && retorno?.chave === chave ? retorno : undefined;
  const carregando = pronto && !resultado;
  const horarios = resultado?.horarios ?? (carregando ? retorno?.horarios : undefined) ?? [];

  return (
    <section className="booking-section" id="horarios" aria-labelledby="titulo-horarios">
      <div className="section-heading date-heading">
        <h2 id="titulo-horarios">Data e horário</h2>
        <label className="date-field">
          <span>Data</span>
          <input type="date" min={hoje()} value={data} onChange={(event) => atualizar({ data: event.target.value, hora: '' })} required />
        </label>
      </div>
      {aviso && <p className="form-error" role="alert">{aviso}</p>}
      <div aria-live="polite">
        {!pronto && <p className="field-hint">Selecione os serviços, um barbeiro e a data para ver os horários disponíveis.</p>}
        {carregando && <p className={horarios.length ? 'sr-only' : 'field-hint'}>Buscando horários…</p>}
        {resultado?.erro && (
          <p className="form-error" role="alert">
            {resultado.erro}{' '}
            <button className="text-button" type="button" onClick={() => setRevisao(revisao + 1)}>Tentar novamente</button>
          </p>
        )}
        {resultado?.horarios?.length === 0 && <p className="field-hint">Nenhum horário livre nesta data. Escolha outro dia.</p>}
      </div>
      {horarios.length > 0 && (
        <fieldset className="slot-grid" disabled={carregando} aria-busy={carregando}>
          <legend className="sr-only">Horários disponíveis</legend>
          {horarios.map((slot) => (
            <label className="slot" key={slot}>
              <input type="radio" name="horario" value={slot} checked={hora === slot} onChange={() => atualizar({ hora: slot })} />
              <span>{slot}</span>
            </label>
          ))}
        </fieldset>
      )}
    </section>
  );
}
