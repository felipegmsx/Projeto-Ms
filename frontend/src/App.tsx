import {useEffect, useState} from 'react';
import {Link, Navigate, Route, Routes, useLocation, useNavigate} from 'react-router-dom';
import {reservaSchema} from '@ms-barbearia/shared';
import PainelEquipe from './admin/PainelEquipe';
import {lerSessao} from './admin/sessao';
import {dataInicial, mensagemDeErro} from './lib/format';
import Agendamento from './pages/Agendamento';
import Confirmacao from './pages/Confirmacao';
import Inicio from './pages/Inicio';
import Pagamento from './pages/Pagamento';
import {reservaApi} from './services/api';
import type {FormaPagamento, ReservaCatalogo, ReservaConfirmada, ReservaRascunho} from './types';

function novaReserva(): ReservaRascunho {
  return {nome: '', telefone: '', barbeiroId: 0, servicoIds: [], data: dataInicial(), hora: ''};
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin/*" element={<PainelEquipe />} />
      <Route path="/*" element={<SitePublico />} />
    </Routes>
  );
}

function SitePublico() {
  const {pathname} = useLocation();
  const perfil = lerSessao()?.perfil;
  const rotuloConta = perfil === 'ADMIN' ? 'Painel' : perfil === 'CLIENTE' ? 'Minha conta' : 'Entrar';
  const navegar = useNavigate();
  const [rascunho, setRascunho] = useState(novaReserva);
  const [confirmacao, setConfirmacao] = useState<{reserva: ReservaConfirmada; forma: FormaPagamento}>();
  const [catalogo, setCatalogo] = useState<ReservaCatalogo>();
  const [erro, setErro] = useState('');
  const [aviso, setAviso] = useState('');
  const [revisao, setRevisao] = useState(0);
  const barbeiro = catalogo?.barbeiros.find((pessoa) => pessoa.id === rascunho.barbeiroId);
  const servicos = catalogo?.servicos.filter((servico) => rascunho.servicoIds.includes(servico.id)) ?? [];
  const emInicio = pathname === '/';
  const emPagamento = pathname === '/pagamento';
  const confirmado = pathname === '/confirmacao';

  useEffect(() => {
    const controller = new AbortController();
    reservaApi.catalogo(controller.signal)
      .then(setCatalogo)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setErro(mensagemDeErro(error));
      });
    return () => controller.abort();
  }, [revisao]);

  useEffect(() => {window.scrollTo(0, 0);}, [pathname]);

  useEffect(() => {
    document.title = emInicio ? 'Ms Barbearia | Corte e barba' : 'Agendamento | Ms Barbearia';
  }, [emInicio]);

  useEffect(() => {
    if (confirmado && confirmacao) setRascunho(novaReserva());
  }, [confirmado, confirmacao]);

  function atualizar(alteracao: Partial<ReservaRascunho>) {
    setRascunho((atual) => ({...atual, ...alteracao}));
    if ('hora' in alteracao) setAviso('');
  }

  function continuar(reserva: ReservaRascunho) {
    setRascunho(reserva);
    void navegar('/pagamento');
  }

  function concluir(reserva: ReservaConfirmada, forma: FormaPagamento) {
    setConfirmacao({reserva, forma});
    void navegar('/confirmacao', {replace: true});
  }

  function reverHorario() {
    atualizar({hora: ''});
    setAviso('O horário escolhido ficou indisponível. Selecione outro para continuar.');
    void navegar('/agendamento');
  }

  return (
    <>
      <header className="site-header">
        <div className="header-content">
          <Link to="/" aria-label="Ms Barbearia, início" className="wordmark">
            <img src="/logo.png" alt="" width="48" height="48" />
            <span>Ms Barbearia</span>
          </Link>
          {emInicio && (
            <nav className="home-nav" aria-label="Navegação principal">
              <a href="#servicos">Serviços</a>
              <a href="#equipe">Equipe</a>
              <Link to="/admin" className="home-nav-account">{rotuloConta}</Link>
              <Link to="/agendamento" className="home-nav-cta">Agendar</Link>
            </nav>
          )}
          {!emInicio && !confirmado && (
            <nav className="booking-nav" aria-label="Etapas do agendamento">
              {emPagamento
                ? <Link to="/agendamento">Agendamento</Link>
                : <span aria-current="step">Agendamento</span>}
              <span className="nav-separator" aria-hidden="true" />
              <span aria-current={emPagamento ? 'step' : undefined}>Pagamento</span>
            </nav>
          )}
        </div>
      </header>
      <main key={pathname} className={emInicio ? 'site-content' : 'site-content route-enter'}>
        <Routes>
          <Route index element={<Inicio catalogo={catalogo} />} />
          <Route path="agendamento" element={catalogo
            ? <Agendamento catalogo={catalogo} rascunho={rascunho} atualizar={atualizar} continuar={continuar} aviso={aviso} />
            : <section className="page-heading">
                <h1>Agende seu horário</h1>
                {erro
                  ? <p role="alert" className="form-error">{erro}{' '}<button type="button" className="text-button" onClick={() => {setErro(''); setRevisao(revisao + 1);}}>Tentar novamente</button></p>
                  : <p role="status">Carregando os serviços…</p>}
              </section>}
          />
          <Route path="pagamento" element={barbeiro && servicos.length > 0 && reservaSchema.safeParse(rascunho).success
            ? <Pagamento rascunho={rascunho} barbeiro={barbeiro} servicos={servicos}
                voltar={() => void navegar('/agendamento')} reverHorario={reverHorario} concluir={concluir} />
            : <Navigate to="/agendamento" replace />} />
          <Route path="confirmacao" element={confirmacao
            ? <Confirmacao {...confirmacao} temConta={perfil === 'CLIENTE'}
                reiniciar={() => {setConfirmacao(undefined); void navegar('/agendamento', {replace: true});}} />
            : <Navigate to="/agendamento" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
