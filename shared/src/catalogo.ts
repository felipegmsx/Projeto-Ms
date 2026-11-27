export interface Barbeiro {
  id: number;
  nome: string;
  especialidade: string;
}

export interface Servico {
  id: number;
  nome: string;
  descricao: string;
  preco: number;
  duracao: number;
}
