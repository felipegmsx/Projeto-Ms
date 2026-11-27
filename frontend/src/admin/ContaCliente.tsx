import type {AgendamentoDoCliente, Sessao} from '@ms-barbearia/shared';
import {ArrowLeft, CalendarDays, LogOut, Plus} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {diaDescritivo, formatarDuracao, reais} from '../lib/format';
import {apiEquipe, mensagensEquipe, sessaoExpirada} from './apiEquipe';
import {ErrosEquipe} from './Controles';
import {statusAgenda} from './definicoes';

export default function ContaCliente({sessao, expirar, sair}: {
  sessao: Sessao;
  expirar: () => void;
  sair: () => void;
}) {
  const [agendamentos, setAgendamentos] = useState<AgendamentoDoCliente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erros, setErros] = useState<string[]>([]);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();
    setCarregando(true);
    setErros([]);

    apiEquipe.listarMeusAgendamentos(sessao.token, controle.signal)
      .then((registros) => {
        if (!controle.signal.aborted) setAgendamentos(registros);
      })
      .catch((erro: unknown) => {
        if (controle.signal.aborted) return;
        if (sessaoExpirada(erro)) expirar();
        else setErros(mensagensEquipe(erro));
      })
      .finally(() => {
        if (!controle.signal.aborted) setCarregando(false);
      });

    return () => controle.abort();
  }, [expirar, sessao.token, tentativa]);

  return (
    <div className="equipe-conta">
      <header className="equipe-conta-topo">
        <Link to="/" className="equipe-marca">
          <img className="equipe-logo" src="/logo.png" alt="" width="44" height="44" />
          <strong>MS Barbearia</strong>
        </Link>
        <div className="equipe-conta-links">
          <Link to="/"><ArrowLeft size={16} /> Voltar ao site</Link>
          <button type="button" className="equipe-sair" onClick={sair}>
            <LogOut size={17} /> Sair
          </button>
        </div>
      </header>
      <main className="equipe-conta-conteudo">
        <div className="equipe-cabecalho">
          <div>
            <h1>Meus agendamentos</h1>
            <p className="equipe-apoio">Olá, {sessao.nome.trim().split(/\s+/)[0]}.</p>
          </div>
          <Link to="/agendamento" className="equipe-botao equipe-primario">
            <Plus size={18} /> Agendar horário
          </Link>
        </div>

        {carregando && <p className="equipe-conta-vazio" role="status">Carregando seus agendamentos…</p>}
        <ErrosEquipe erros={erros} />
        {erros.length > 0 && (
          <button type="button" className="equipe-botao equipe-secundario" onClick={() => setTentativa((atual) => atual + 1)}>
            Tentar novamente
          </button>
        )}
        {!carregando && erros.length === 0 && (
          agendamentos.length === 0
            ? <p className="equipe-conta-vazio" role="status">Você ainda não tem agendamentos nesta conta.</p>
            : (
              <ul className="equipe-conta-agenda">
                {agendamentos.map((agendamento) => (
                  <li className="equipe-conta-reserva" key={agendamento.id}>
                    <div className="equipe-reserva-icone"><CalendarDays size={21} aria-hidden="true" /></div>
                    <div>
                      <h2>{agendamento.servicos.map(({nome}) => nome).join(' + ')}</h2>
                      <p>{diaDescritivo(agendamento.data)} às {agendamento.hora}</p>
                      <p>{agendamento.barbeiro.nome} · {formatarDuracao(
                        agendamento.servicos.reduce((soma, servico) => soma + servico.duracao, 0),
                      )}</p>
                    </div>
                    <div className="equipe-reserva-situacao">
                      <span>{statusAgenda[agendamento.status]}</span>
                      <strong>{reais(agendamento.servicos.reduce((soma, servico) => soma + servico.preco, 0))}</strong>
                    </div>
                  </li>
                ))}
              </ul>
            )
        )}
      </main>
    </div>
  );
}
