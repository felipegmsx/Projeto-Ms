import type {Sessao} from '@ms-barbearia/shared';
import {
  ArrowUpRight, CalendarDays, ClipboardList, House, LogOut, Scissors, Users,
} from 'lucide-react';
import {useCallback, useState} from 'react';
import {Link, Navigate, NavLink, Outlet, Route, Routes} from 'react-router-dom';
import AcessoEquipe from './AcessoEquipe';
import ContaCliente from './ContaCliente';
import TabelaEquipe from './TabelaEquipe';
import {agendamentos, barbeiros, clientes, servicos} from './definicoes';
import {atualizarSessao, useSessao} from './sessao';
import './equipe.css';

const secoes = [
  {caminho: 'agendamentos', nome: 'Agendamentos', descricao: 'Consulte e organize os horários da barbearia.', Icone: CalendarDays},
  {caminho: 'clientes', nome: 'Clientes', descricao: 'Gerencie os contatos dos clientes.', Icone: Users},
  {caminho: 'barbeiros', nome: 'Barbeiros', descricao: 'Atualize os profissionais e suas especialidades.', Icone: Scissors},
  {caminho: 'servicos', nome: 'Serviços', descricao: 'Edite os serviços, preços e durações.', Icone: ClipboardList},
];

function EstruturaEquipe({sessao, sair}: {sessao: Sessao; sair: () => void}) {
  return (
    <div className="equipe-shell">
      <aside className="equipe-lateral">
        <Link to="/admin/inicio" className="equipe-marca">
          <img className="equipe-logo" src="/logo.png" alt="" width="48" height="48" />
          <span><strong>MS Barbearia</strong><small>Painel da equipe</small></span>
        </Link>

        <nav aria-label="Menu da equipe" className="equipe-menu">
          <NavLink to="/admin/inicio"><House size={18} /> Início</NavLink>
          {secoes.map(({caminho, nome, Icone}) => (
            <NavLink key={caminho} to={'/admin/' + caminho}><Icone size={18} /> {nome}</NavLink>
          ))}
        </nav>

        <div className="equipe-lateral-rodape">
          <Link to="/"><ArrowUpRight size={18} /> Ver site</Link>
          <button type="button" className="equipe-sair" onClick={sair}>
            <LogOut size={18} /> Sair
          </button>
        </div>
      </aside>

      <main className="equipe-conteudo">
        <div className="equipe-usuario" aria-label={'Conta de ' + sessao.nome}>
          <span aria-hidden="true">{sessao.nome.trim().charAt(0).toLocaleUpperCase('pt-BR')}</span>
          {sessao.nome}
        </div>
        <Outlet />
      </main>
    </div>
  );
}

function InicioEquipe({nome}: {nome: string}) {
  return (
    <section className="equipe-inicio">
      <h1>Olá, {nome.trim().split(/\s+/)[0]}</h1>
      <p className="equipe-apoio">Escolha uma seção para começar.</p>
      <ul className="equipe-atalhos">
        {secoes.map(({caminho, nome, descricao, Icone}) => (
          <li key={caminho}>
            <Link to={'/admin/' + caminho}>
              <Icone size={22} />
              <div>
                <strong>{nome}</strong>
                <p>{descricao}</p>
              </div>
              <ArrowUpRight size={17} className="equipe-atalho-seta" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PainelEquipe() {
  const sessao = useSessao();
  const [aviso, setAviso] = useState('');
  const destino = sessao?.perfil === 'ADMIN'
    ? '/admin/inicio'
    : sessao?.perfil === 'CLIENTE' ? '/admin/minha-conta' : '/admin/login';

  const expirar = useCallback(() => {
    setAviso('Sua sessão expirou. Entre novamente para continuar.');
    atualizarSessao(null);
  }, []);

  function sair() {
    setAviso('');
    atualizarSessao(null);
  }

  function entrar(nova: Sessao) {
    setAviso('');
    atualizarSessao(nova);
  }

  return (
    <Routes>
      <Route
        path="login"
        element={sessao ? <Navigate to={destino} replace /> : <AcessoEquipe key="login" entrar={entrar} aviso={aviso} />}
      />
      <Route
        path="cadastro"
        element={sessao ? <Navigate to={destino} replace /> : <AcessoEquipe key="cadastro" cadastro entrar={entrar} />}
      />
      {sessao?.perfil === 'CLIENTE' && (
        <Route path="minha-conta" element={<ContaCliente sessao={sessao} expirar={expirar} sair={sair} />} />
      )}
      {sessao?.perfil === 'ADMIN' && (
        <Route element={<EstruturaEquipe sessao={sessao} sair={sair} />}>
          <Route path="inicio" element={<InicioEquipe nome={sessao.nome} />} />
          <Route path="clientes" element={<TabelaEquipe key="clientes" definicao={clientes} token={sessao.token} expirar={expirar} />} />
          <Route path="barbeiros" element={<TabelaEquipe key="barbeiros" definicao={barbeiros} token={sessao.token} expirar={expirar} />} />
          <Route path="servicos" element={<TabelaEquipe key="servicos" definicao={servicos} token={sessao.token} expirar={expirar} />} />
          <Route path="agendamentos" element={<TabelaEquipe key="agendamentos" definicao={agendamentos} token={sessao.token} expirar={expirar} />} />
        </Route>
      )}
      <Route path="*" element={<Navigate to={destino} replace />} />
    </Routes>
  );
}
