import {useEffect, useId, useState} from 'react';
import type {FormEvent} from 'react';
import {Pencil, Plus, Search, Trash2} from 'lucide-react';
import {apiEquipe, mensagensEquipe, sessaoExpirada} from './apiEquipe';
import {ErrosEquipe, ModalEquipe} from './Controles';
import type {DefinicaoCrud, Opcoes} from './definicoes';

type Registro = {id: number};
type Janela<T> = {tipo: 'formulario'; item?: T} | {tipo: 'remover'; item: T};

function termoDeBusca(texto: string) {
  return texto.trim().normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR');
}

export default function TabelaEquipe<T extends Registro>({definicao, token, expirar}: {
  definicao: DefinicaoCrud<T>;
  token: string;
  expirar: () => void;
}) {
  const [itens, setItens] = useState<T[]>([]);
  const [opcoes, setOpcoes] = useState<Opcoes>({});
  const [busca, setBusca] = useState('');
  const [janela, setJanela] = useState<Janela<T> | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [errosLista, setErrosLista] = useState<string[]>([]);
  const [errosModal, setErrosModal] = useState<string[]>([]);
  const [sucesso, setSucesso] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const formularioId = useId();

  useEffect(() => {
    const controle = new AbortController();
    const {recurso, carregarOpcoes} = definicao;
    setCarregando(true);
    setErrosLista([]);

    Promise.all([
      apiEquipe.listar<T>(recurso, token, controle.signal),
      carregarOpcoes?.(token, controle.signal),
    ]).then(([registros, novasOpcoes]) => {
      if (controle.signal.aborted) return;
      setItens(registros);
      setOpcoes(novasOpcoes ?? {});
    }).catch((erro: unknown) => {
      if (controle.signal.aborted) return;
      if (sessaoExpirada(erro)) expirar();
      else setErrosLista(mensagensEquipe(erro));
    }).finally(() => {
      if (!controle.signal.aborted) setCarregando(false);
    });

    return () => controle.abort();
  }, [definicao, expirar, tentativa, token]);

  function abrir(novaJanela: Janela<T>) {
    setJanela(novaJanela);
    setErrosModal([]);
    setSucesso('');
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!janela || janela.tipo !== 'formulario' || ocupado) return;

    const formulario = new FormData(evento.currentTarget);
    const dados = Object.fromEntries(definicao.campos.map((campo) => {
      const entrada = formulario.get(campo.nome);
      if (campo.tipo === 'checkbox') return [campo.nome, formulario.has(campo.nome)];
      if (campo.tipo === 'number') return [campo.nome, entrada ? Number(entrada) : NaN];
      if (campo.tipo === 'select' && !campo.opcoes) return [campo.nome, Number(entrada)];
      return [campo.nome, entrada];
    }));
    const validado = definicao.schema.safeParse(dados);
    if (!validado.success) {
      setErrosModal(validado.error.issues.map((erro) => erro.message));
      return;
    }

    const id = janela.item?.id;
    setOcupado(true);
    setErrosModal([]);
    try {
      const registro = await apiEquipe.salvar<T>(definicao.recurso, token, validado.data, id);
      setItens((atuais) => id === undefined
        ? [...atuais, registro]
        : atuais.map((item) => item.id === id ? registro : item));
      setJanela(null);
      setSucesso(id === undefined ? 'Cadastro realizado.' : 'Alterações salvas.');
    } catch (erro) {
      if (sessaoExpirada(erro)) expirar();
      else setErrosModal(mensagensEquipe(erro));
    } finally {
      setOcupado(false);
    }
  }

  async function remover() {
    if (!janela || janela.tipo !== 'remover' || ocupado) return;

    const id = janela.item.id;
    setOcupado(true);
    setErrosModal([]);
    try {
      await apiEquipe.remover(definicao.recurso, token, id);
      setItens((atuais) => atuais.filter((item) => item.id !== id));
      setJanela(null);
      setSucesso('Registro excluído.');
    } catch (erro) {
      if (sessaoExpirada(erro)) expirar();
      else setErrosModal(mensagensEquipe(erro));
    } finally {
      setOcupado(false);
    }
  }

  const termo = termoDeBusca(busca);
  const resultado = itens.filter((item) => definicao.colunas.some(
    (coluna) => termoDeBusca(coluna.valor(item)).includes(termo),
  ));
  const erroAoCarregar = errosLista.length > 0;
  const avisoEdicao = janela?.tipo === 'formulario' && janela.item && definicao.avisoEdicao?.(janela.item);

  return (
    <section className="equipe-cadastro">
      <header className="equipe-cabecalho">
        <h1>{definicao.titulo}</h1>
        <button
          type="button"
          className="equipe-botao equipe-primario"
          onClick={() => abrir({tipo: 'formulario'})}
          disabled={carregando || erroAoCarregar}
        >
          <Plus size={18} /> {definicao.novo}
        </button>
      </header>

      {sucesso && <p className="equipe-feedback equipe-sucesso" role="status">{sucesso}</p>}
      <ErrosEquipe erros={errosLista} />
      {erroAoCarregar && (
        <button type="button" className="equipe-botao equipe-secundario" onClick={() => setTentativa((atual) => atual + 1)}>
          Tentar novamente
        </button>
      )}

      {!erroAoCarregar && (
        <div className="equipe-lista" aria-busy={carregando}>
          <div className="equipe-lista-filtro">
            <label className="equipe-busca">
              <Search size={18} aria-hidden="true" />
              <input
                type="search"
                placeholder={'Buscar em ' + definicao.titulo.toLocaleLowerCase('pt-BR')}
                aria-label={'Buscar em ' + definicao.titulo.toLocaleLowerCase('pt-BR')}
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
              />
            </label>
            {!carregando && (
              <p role="status">{resultado.length} {resultado.length === 1 ? 'registro' : 'registros'}</p>
            )}
          </div>

          {carregando ? (
            <p className="equipe-lista-vazia" role="status">Carregando registros…</p>
          ) : resultado.length === 0 ? (
            <p className="equipe-lista-vazia">
              {termo ? 'Nenhum resultado para a busca.' : 'Nenhum registro cadastrado.'}
            </p>
          ) : (
            <div className="equipe-tabela-scroll" role="region" aria-label={definicao.titulo} tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    {definicao.colunas.map((coluna) => <th key={coluna.titulo} scope="col">{coluna.titulo}</th>)}
                    <th scope="col">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {resultado.map((item) => (
                    <tr key={item.id}>
                      {definicao.colunas.map((coluna) => <td key={coluna.titulo}>{coluna.valor(item)}</td>)}
                      <td>
                        <div className="equipe-acoes">
                          <button
                            type="button"
                            className="equipe-icone"
                            title="Editar"
                            aria-label={'Editar ' + definicao.nome(item)}
                            onClick={() => abrir({tipo: 'formulario', item})}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            className="equipe-icone equipe-excluir"
                            title="Excluir"
                            aria-label={'Excluir ' + definicao.nome(item)}
                            onClick={() => abrir({tipo: 'remover', item})}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {janela?.tipo === 'formulario' && (
        <ModalEquipe titulo={janela.item ? 'Editar registro' : definicao.novo} fechar={() => setJanela(null)} ocupado={ocupado}>
          <form className="equipe-formulario" onSubmit={salvar} noValidate>
            {avisoEdicao && <p className="equipe-nota-edicao">{avisoEdicao}</p>}
            {definicao.campos.map((campo) => {
              const valor = janela.item ? campo.valor(janela.item) : undefined;
              const campoId = formularioId + '-' + campo.nome;
              if (campo.tipo === 'checkbox') {
                return (
                  <label className="equipe-checkbox" key={campo.nome}>
                    <input name={campo.nome} type="checkbox" defaultChecked={valor === true} disabled={ocupado} />
                    {campo.rotulo}
                  </label>
                );
              }

              return (
                <div key={campo.nome} className="equipe-campo">
                  <label htmlFor={campoId}>{campo.rotulo}</label>
                  {campo.tipo === 'select' ? (
                    <select
                      id={campoId}
                      name={campo.nome}
                      defaultValue={String(valor ?? campo.inicial ?? '')}
                      disabled={ocupado}
                      required={campo.obrigatorio}
                    >
                      {!campo.opcoes && <option value="">Selecione</option>}
                      {(campo.opcoes ?? opcoes[campo.nome] ?? []).map((opcao) => (
                        <option key={opcao.valor} value={opcao.valor}>{opcao.texto}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={campoId}
                      name={campo.nome}
                      type={campo.tipo}
                      step={campo.tipo === 'number' ? campo.passo : undefined}
                      defaultValue={String(valor ?? '')}
                      disabled={ocupado}
                      required={campo.obrigatorio}
                    />
                  )}
                </div>
              );
            })}
            <ErrosEquipe erros={errosModal} />
            <footer className="equipe-rodape-modal">
              <button type="button" className="equipe-botao equipe-secundario" disabled={ocupado} onClick={() => setJanela(null)}>Cancelar</button>
              <button type="submit" className="equipe-botao equipe-primario" disabled={ocupado}>
                {ocupado ? 'Salvando…' : 'Salvar'}
              </button>
            </footer>
          </form>
        </ModalEquipe>
      )}

      {janela?.tipo === 'remover' && (
        <ModalEquipe titulo="Excluir registro?" fechar={() => setJanela(null)} ocupado={ocupado}>
          <p className="equipe-texto-modal">Você quer excluir <strong>{definicao.nome(janela.item)}</strong>?</p>
          <ErrosEquipe erros={errosModal} />
          <footer className="equipe-rodape-modal">
            <button type="button" className="equipe-botao equipe-secundario" disabled={ocupado} onClick={() => setJanela(null)}>Cancelar</button>
            <button type="button" className="equipe-botao equipe-perigo" disabled={ocupado} onClick={remover}>
              {ocupado ? 'Excluindo…' : 'Excluir'}
            </button>
          </footer>
        </ModalEquipe>
      )}
    </section>
  );
}
