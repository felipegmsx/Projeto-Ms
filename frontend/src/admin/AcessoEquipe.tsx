import {cadastroSchema, loginSchema} from '@ms-barbearia/shared';
import type {Sessao} from '@ms-barbearia/shared';
import {ArrowLeft, ArrowRight, Eye, EyeOff} from 'lucide-react';
import {useId, useState} from 'react';
import type {FormEvent} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {apiEquipe, mensagensEquipe} from './apiEquipe';
import {ErrosEquipe} from './Controles';

export default function AcessoEquipe({cadastro = false, entrar, aviso}: {
  cadastro?: boolean;
  entrar: (sessao: Sessao) => void;
  aviso?: string;
}) {
  const [ocupado, setOcupado] = useState(false);
  const [senhaVisivel, setSenhaVisivel] = useState(false);
  const senhaId = useId();
  const [erros, setErros] = useState<string[]>([]);
  const navegar = useNavigate();
  const {state} = useLocation();
  const emailCadastrado = typeof state?.email === 'string' ? state.email : '';

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (ocupado) return;

    const dados = Object.fromEntries(new FormData(evento.currentTarget));
    const envio = cadastro
      ? {tipo: 'cadastro' as const, validado: cadastroSchema.safeParse(dados)}
      : {tipo: 'login' as const, validado: loginSchema.safeParse(dados)};
    if (!envio.validado.success) {
      setErros(envio.validado.error.issues.map((erro) => erro.message));
      return;
    }

    setErros([]);
    setOcupado(true);
    try {
      if (envio.tipo === 'cadastro') {
        await apiEquipe.cadastrar(envio.validado.data);
        navegar('/admin/login', {replace: true, state: {email: envio.validado.data.email}});
      } else {
        entrar(await apiEquipe.entrar(envio.validado.data));
      }
    } catch (erro) {
      setErros(mensagensEquipe(erro));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <main className="equipe-acesso">
      <Link to="/" className="equipe-voltar"><ArrowLeft size={17} /> Voltar ao site</Link>

      <div className="equipe-acesso-caixa">
        <img className="equipe-logo" src="/logo.png" width="70" height="70" alt="MS Barbearia" />
        <h1>{cadastro ? 'Crie sua conta' : 'Entre na sua conta'}</h1>
        <p className="equipe-apoio">
          {cadastro ? 'Crie uma conta para acompanhar seus agendamentos.' : 'Use seu e-mail e sua senha para entrar.'}
        </p>

        {!cadastro && emailCadastrado && (
          <p className="equipe-feedback equipe-sucesso" role="status">Conta criada. Entre com seu e-mail e sua senha.</p>
        )}
        {!cadastro && aviso && !emailCadastrado && <ErrosEquipe erros={[aviso]} />}

        <form className="equipe-formulario" onSubmit={enviar} noValidate>
          {cadastro && (
            <label className="equipe-campo">
              Nome
              <input name="nome" autoComplete="name" placeholder="Seu nome" required disabled={ocupado} />
            </label>
          )}
          <label className="equipe-campo">
            E-mail
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="seu@email.com"
              defaultValue={cadastro ? '' : emailCadastrado}
              required
              disabled={ocupado}
            />
          </label>
          <div className="equipe-campo">
            <label htmlFor={senhaId}>Senha</label>
            <div className="equipe-senha">
              <input
                id={senhaId}
                type={senhaVisivel ? 'text' : 'password'}
                name="senha"
                autoComplete={cadastro ? 'new-password' : 'current-password'}
                placeholder={cadastro ? 'Pelo menos 8 caracteres' : 'Sua senha'}
                required
                disabled={ocupado}
              />
              <button
                type="button"
                className="equipe-icone"
                aria-controls={senhaId}
                aria-label={senhaVisivel ? 'Ocultar senha' : 'Mostrar senha'}
                disabled={ocupado}
                onClick={() => setSenhaVisivel((visivel) => !visivel)}
              >
                {senhaVisivel ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <ErrosEquipe erros={erros} />
          <button type="submit" className="equipe-botao equipe-primario" disabled={ocupado}>
            {ocupado ? 'Aguarde…' : cadastro ? 'Criar conta' : 'Entrar'}
            {ocupado || <ArrowRight size={18} />}
          </button>
        </form>

        <p className="equipe-acesso-alternativa">
          {cadastro ? 'Já tem cadastro?' : 'Ainda não tem uma conta?'}{' '}
          <Link to={cadastro ? '/admin/login' : '/admin/cadastro'}>
            {cadastro ? 'Entrar' : 'Criar conta'}
          </Link>
        </p>
      </div>
    </main>
  );
}
