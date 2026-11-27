import type {Sessao} from '@ms-barbearia/shared';
import {useSyncExternalStore} from 'react';

const chaveSessao = 'ms-barbearia.sessao';

function lerSessaoArmazenada(): Sessao | null {
  try {
    const valor = sessionStorage.getItem(chaveSessao);
    if (!valor) return null;

    const sessao: Partial<Sessao> | null = JSON.parse(valor);
    if (typeof sessao?.id === 'number' && typeof sessao.nome === 'string'
      && typeof sessao.email === 'string' && typeof sessao.token === 'string' && sessao.token
      && (sessao.perfil === 'ADMIN' || sessao.perfil === 'CLIENTE')) {
      return {
        id: sessao.id, nome: sessao.nome, email: sessao.email, token: sessao.token, perfil: sessao.perfil,
      };
    }
  } catch {
    return null;
  }
  return null;
}

let sessaoAtual = lerSessaoArmazenada();
const ouvintes = new Set<() => void>();

export function lerSessao() {
  return sessaoAtual;
}

export function atualizarSessao(nova: Sessao | null) {
  sessaoAtual = nova;
  try {
    if (nova) sessionStorage.setItem(chaveSessao, JSON.stringify(nova));
    else sessionStorage.removeItem(chaveSessao);
  } catch {
    // A sessão continua disponível em memória.
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {ouvintes.delete(ouvinte);};
}

export function useSessao() {
  return useSyncExternalStore(inscrever, lerSessao);
}
