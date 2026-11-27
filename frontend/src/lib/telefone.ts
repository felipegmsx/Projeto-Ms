function formatarDigitos(digitos: string) {
  if (!digitos) return '';
  if (digitos.length < 3) return '(' + digitos;

  const ddd = digitos.slice(0, 2);
  const numero = digitos.slice(2);
  const tamanhoPrefixo = numero.length === 9 ? 5 : 4;
  const prefixo = numero.slice(0, tamanhoPrefixo);
  const final = numero.slice(tamanhoPrefixo);
  return `(${ddd}) ${prefixo}${final ? '-' + final : ''}`;
}

export function editarTelefone(valor: string, cursor: number, anterior: string, tipo: string) {
  const prefixoPais = /^\s*\+\s*55/.test(valor) ? 2 : 0;
  let digitos = valor.replace(/\D/g, '').slice(prefixoPais, prefixoPais + 11);
  let antesDoCursor = Math.max(0, valor.slice(0, cursor).replace(/\D/g, '').length - prefixoPais);

  const apagouParaTras = tipo === 'deleteContentBackward';
  const apagouParaFrente = tipo === 'deleteContentForward';
  if ((apagouParaTras || apagouParaFrente) && digitos === anterior.replace(/\D/g, '')) {
    // Ao apagar um separador da máscara, remova o dígito vizinho.
    const indice = antesDoCursor - Number(apagouParaTras);
    if (indice >= 0 && indice < digitos.length) {
      digitos = digitos.slice(0, indice) + digitos.slice(indice + 1);
      antesDoCursor = indice;
    }
  }

  const telefone = formatarDigitos(digitos);
  let posicao = 0;
  while (posicao < telefone.length && antesDoCursor > 0) {
    if (/\d/.test(telefone[posicao])) antesDoCursor--;
    posicao++;
  }
  return { telefone, posicao };
}
