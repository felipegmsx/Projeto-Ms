const timezone = 'America/Fortaleza';
const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const calendar = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long',
});

export function hoje() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts();
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((value) => value.type === type)?.value;
  return [part('year'), part('month'), part('day')].join('-');
}

function dataUtc(data: string) {
  return new Date(data + 'T12:00:00Z');
}

export function outroDia(data: string, dias: number) {
  const instance = dataUtc(data);
  instance.setUTCDate(instance.getUTCDate() + dias);
  return instance.toISOString().slice(0, 10);
}

export function dataInicial() {
  const agora = Number(new Intl.DateTimeFormat('pt-BR', {
    timeZone: timezone, hour: '2-digit', hourCycle: 'h23',
  }).format());
  return agora >= 18 ? outroDia(hoje(), 1) : hoje();
}

export function diaDescritivo(data: string) {
  const texto = calendar.format(dataUtc(data));
  return texto.charAt(0).toLocaleUpperCase('pt-BR') + texto.slice(1);
}

export function reais(valor: number) {
  return money.format(valor);
}

export function formatarDuracao(minutos: number) {
  if (minutos < 60) return minutos + ' min';

  const horas = Math.floor(minutos / 60);
  const restante = minutos % 60;
  return horas + ' h' + (restante ? ' ' + restante + ' min' : '');
}

export function mensagemDeErro(erro: unknown) {
  return erro instanceof Error ? erro.message : 'Ocorreu um erro. Tente novamente.';
}
