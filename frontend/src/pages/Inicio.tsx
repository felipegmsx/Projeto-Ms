import { Link } from 'react-router-dom';
import { reais } from '../lib/format';
import type { ReservaCatalogo } from '../types';
import '../inicio.css';

interface Props {
  catalogo?: ReservaCatalogo;
}

export default function Inicio({ catalogo }: Props) {
  return (
    <div className="inicio">
      <section className="inicio-hero" aria-labelledby="titulo-inicio">
        <div className="inicio-intro">
          <h1 id="titulo-inicio">Corte e barba <span>do seu jeito.</span></h1>
          <p>Escolha o serviço, seu barbeiro e um horário que encaixe no seu dia.</p>
          <div className="inicio-acoes">
            <Link to="/agendamento" className="button button-primary inicio-botao">Agendar horário</Link>
            <a className="inicio-link" href="#servicos">Ver serviços</a>
          </div>
        </div>
        <figure className="inicio-foto">
          <img src="/barbearia-capa.jpg" alt="Cadeira de barbearia em um ambiente com luz quente" fetchPriority="high" />
        </figure>
      </section>

      <section className="inicio-secao" id="servicos" aria-labelledby="titulo-servicos-inicio">
        <div className="inicio-cabecalho">
          <h2 id="titulo-servicos-inicio">Serviços</h2>
        </div>
        {catalogo?.servicos.length ? (
          <ul className="inicio-servicos">
            {catalogo.servicos.map((servico) => (
              <li className="inicio-servico" key={servico.id}>
                <h3>{servico.nome}</h3>
                <p>{servico.descricao}</p>
                <div className="inicio-servico-dados">
                  <strong>{reais(servico.preco)}</strong>
                  <span>{servico.duracao} min</span>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="inicio-ajuda">Consulte os serviços no <Link className="inicio-link" to="/agendamento">agendamento</Link>.</p>
        )}
      </section>

      <section className="inicio-secao" id="equipe" aria-labelledby="titulo-equipe">
        <div className="inicio-cabecalho">
          <h2 id="titulo-equipe">A equipe</h2>
          <Link to="/agendamento" className="inicio-link">Escolher barbeiro</Link>
        </div>
        {catalogo?.barbeiros.length ? (
          <ul className="inicio-equipe">
            {catalogo.barbeiros.map((barbeiro) => <li key={barbeiro.id}>{barbeiro.nome}</li>)}
          </ul>
        ) : (
          <p className="inicio-ajuda">Os barbeiros disponíveis aparecem na reserva.</p>
        )}
      </section>
    </div>
  );
}
