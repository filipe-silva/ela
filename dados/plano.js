// Transforma uma data num dia completo: 3 treinos equivalentes e 3 opções por refeição.
// Sem sorteios: a mesma data dá sempre o mesmo dia, em qualquer aparelho.
const Plano = (() => {
  const DIA = 86400000;
  const INICIO = "2027-01-01", FIM = "2027-12-31", TOTAL = 365;
  const ms = iso => Date.parse(iso + "T12:00:00Z");
  const iso = t => new Date(t).toISOString().slice(0, 10);
  const somar = (d, n) => iso(ms(d) + n * DIA);
  const indice = d => Math.round((ms(d) - ms(INICIO)) / DIA);
  const diaSemana = d => (new Date(ms(d)).getUTCDay() + 6) % 7; // 0 = segunda
  const semana = d => Math.floor((indice(d) + 4) / 7) + 1;
  const dentro = d => d >= INICIO && d <= FIM;

  const rodar = (lista, n, inicio) => Array.from({ length: n }, (_, i) => lista[(inicio + i) % lista.length]);

  function sequencia(foco, estilo, n, sem) {
    const forca = foco.grupo === "cardio" ? GRUPOS.corpo : GRUPOS[foco.grupo];
    const poucos = (l, k, s) => rodar(l, Math.min(k, l.length), s);
    let a, b;
    if (estilo === "forca") {
      const mistura = foco.grupo === "cardio" || foco.grupo === "centro";
      a = poucos(forca, mistura ? 3 : 6, sem);
      b = mistura ? poucos(GRUPOS.cardio, 3, sem) : null;
    } else if (estilo === "tabata") {
      a = foco.grupo === "cardio" ? poucos(GRUPOS.cardio, 2, sem + 3) : poucos(forca, 3, sem + 1);
      b = poucos(GRUPOS.cardio, 3, sem);
    } else {
      a = poucos(GRUPOS.pilates, 3, sem);
      b = foco.grupo === "cardio" ? poucos(GRUPOS.cardio, 2, sem + 1) : poucos(forca, 3, sem + 2);
    }
    // Dias de músculo: 2 em cada 3 séries são de força, seja qual for a opção.
    if (estilo !== "forca" && (foco.grupo === "pernas" || foco.grupo === "tronco" || foco.grupo === "corpo")) {
      const [f, c] = estilo === "tabata" ? [a, b] : [b, a];
      const vez = estilo === "pilates" ? Math.min(2, n - 1) : 2; // numa semana curta, o Pilates também entra
      return Array.from({ length: n }, (_, i) => i % 3 === vez ? c[Math.floor(i / 3) % c.length] : f[(i - Math.floor(i / 3)) % f.length]);
    }
    return Array.from({ length: n }, (_, i) =>
      !b ? a[i % a.length] : i % 2 ? b[(i >> 1) % b.length] : a[(i >> 1) % a.length]);
  }

  // No Pilates, primeiro tudo o que é de pé e depois tudo o que é no chão, para não andar a subir e a descer.
  const chaoNoFim = seq => seq.filter(x => !CHAO.includes(x)).concat(seq.filter(x => CHAO.includes(x)));

  const curtos = (chaves, total, tipo) => rodar(chaves, total / 30, 0).map(ex => ({ ex, s: 30, tipo }));

  // Cada passo de folga passa 5% do tempo a mexer para descanso. Os minutos não mudam e a
  // percentagem é igual nas 3 opções, por isso continuam equivalentes.
  const ritmo = ([t, p], folga) => [t - t * folga / 20, p + t * folga / 20];

  function passosTreino(foco, estilo, fase, principal, ponta, sem, pausasAgua, folga) {
    const [t, p] = ritmo(FASES[fase][estilo], folga);
    const seq = chaoNoFim(sequencia(foco, estilo, principal / (t + p), sem));
    const passos = curtos(GRUPOS.aquecer, ponta, "aquecer");
    let feito = 0;
    seq.forEach(ex => {
      if (pausasAgua && feito && feito % FASES[fase].bloco === 0) passos.push({ s: 60, tipo: "agua" });
      passos.push({ ex, s: t, tipo: "trabalho" }, { s: p, tipo: "pausa" });
      feito += t + p;
    });
    return passos.concat(curtos(GRUPOS.acalmar, ponta, "acalmar"));
  }

  const soma = passos => passos.reduce((a, x) => a + x.s, 0);

  const segunda = d => somar(d, -diaSemana(d));
  // Os dias de treino a sério da semana de d (os leves não contam).
  const treinosDaSemana = d => FOCOS.map((f, i) => f.grupo && somar(segunda(d), i)).filter(x => x && dentro(x));

  // Quantas semanas o nível do treino vai atrás do calendário. Um dia falhado não conta: só atrasa
  // uma semana já acabada com menos de metade dos treinos. A partir da segunda semana seguida sem
  // nenhum, recua mais uma, porque o corpo perde forma.
  function atraso(d, hoje, fez) {
    const fim = segunda(d < hoje ? d : hoje);
    let total = 0, vazias = 0, passadas = 0;
    for (let s = segunda(INICIO); s < fim; s = somar(s, 7)) {
      const dias = treinosDaSemana(s);
      if (!dias.length) continue;
      const n = dias.filter(fez).length;
      vazias = n ? 0 : vazias + 1;
      if (n * 2 < dias.length) total += vazias > 1 ? 2 : 1;
      total = Math.min(total, ++passadas); // nunca recua para antes do início
    }
    return total;
  }

  // "Foi difícil" baixa muito devagar: só ao terceiro é que há um passo de folga, até 5 passos.
  // Dez treinos feitos de seguida sem custar tiram um passo. Só contam os dias antes de d.
  const DIFICEIS = 3, FACEIS = 10, MAX_FOLGA = 5;
  function folga(d, fez, dificil) {
    let passos = 0, custaram = 0, seguidos = 0;
    for (let x = INICIO; x < d && dentro(x); x = somar(x, 1)) {
      if (!FOCOS[diaSemana(x)].grupo || !fez(x)) continue;
      if (dificil(x)) {
        seguidos = 0;
        if (++custaram === DIFICEIS) { custaram = 0; passos = Math.min(MAX_FOLGA, passos + 1); }
      } else if (++seguidos === FACEIS) { seguidos = custaram = 0; passos = Math.max(0, passos - 1); }
    }
    return { passos, faltam: DIFICEIS - custaram };
  }

  const leve = (nome, desc, grupo) => {
    const passos = GRUPOS[grupo].flatMap(ex => [{ ex, s: 50, tipo: "trabalho" }, { s: 10, tipo: "pausa" }]);
    passos[passos.length - 2].s += passos.pop().s; // acaba a mexer, não numa pausa
    return { nome, desc, passos, minutos: 10 };
  };
  // Para os dias em que as costas se queixam: 10 minutos suaves, em vez do treino.
  const costas = () => leve("Costas", "Aliviar e soltar, no chão", "costas");

  function treino(d, semanasAtras = 0, folgado = 0) {
    const foco = FOCOS[diaSemana(d)], sem = semana(d);
    // O dia que dá o nível: minutos e dificuldade. Os exercícios continuam a rodar pelo calendário.
    const recuo = somar(d, -7 * semanasAtras), nivel = recuo < INICIO ? INICIO : recuo;
    if (!foco.grupo) {

      return {
        foco: foco.nome, leve: true, esforco: "3 em 10: só para soltar o corpo", opcoes: [
          leve("Mobilidade", "Soltar articulações, de pé e sentada", "mobilidade"),
          leve("Alongar", "Esticar com calma, de pé e sentada", "alongar"),
          costas()],
      };
    }
    const mes = MESES_TREINO[+nivel.slice(5, 7) - 1], fase = FASES[mes.fase];

    const semanaLeve = semana(nivel) % 4 === 0 && mes.leve < mes.principal;
    const principal = semanaLeve ? mes.leve : mes.principal;
    const fazer = (nome, estilo, desc) => {
      const passos = passosTreino(foco, estilo, mes.fase, principal, mes.ponta, sem, true, folgado);
      // Versão de dia mau: sempre 10 minutos.
      const c = mes.fase === 1 ? [420, 90] : [360, 120];
      const curto = passosTreino(foco, estilo, mes.fase, c[0], c[1], sem, false, folgado);
      const [a, b] = fase[estilo], t = Math.round(ritmo([a, b], folgado)[0]), p = a + b - t;
      return { nome, desc: `${desc}, ${t} s a mexer e ${p} s a descansar`, passos, curto, minutos: Math.round(soma(passos) / 60) };
    };
    return {
      foco: foco.nome, semanaLeve, carga: foco.grupo === "cardio" ? "" : mes.carga, esforco: fase.esforco, opcoes: [
        fazer("Força", "forca", "De pé, calmo"),
        fazer("Tabata", "tabata", "De pé, rápido"),
        fazer("De pé e Pilates", "pilates", "Acaba no chão")],
    };
  }

  // Blocos de cozinha: domingo cozinha seg–qua, quarta cozinha qui–dom.
  function bloco(d) {
    const ds = diaSemana(d), tarde = ds >= 3;
    const primeiro = somar(d, -(tarde ? ds - 3 : ds));
    const dias = Array.from({ length: tarde ? 4 : 3 }, (_, i) => somar(primeiro, i)).filter(dentro);
    return { n: 2 * (semana(d) - 1) + (tarde ? 1 : 0), cozinhar: somar(primeiro, -1), dias, id: primeiro };
  }

  const ingredientes = r => Object.keys(r[2]);
  const kcal = r => Object.entries(r[2]).reduce((a, [k, g]) => a + INGREDIENTES[k][1] * g / 100, 0);
  const proteina = r => Object.entries(r[2]).reduce((a, [k, g]) => a + INGREDIENTES[k][2] * g / 100, 0);

  // Parte sempre do mesmo sítio e só salta o que não gostas, para o resto do plano não mudar.
  function escolher(fonte, inicio, usados, gosta) {
    const ids = Object.keys(fonte);
    const ordem = rodar(ids, ids.length, ((inicio % ids.length) + ids.length) % ids.length);
    const id = ordem.find(x => !usados.has(x) && gosta(x, fonte[x])) || ordem.find(x => !usados.has(x));
    usados.add(id);
    return id;
  }

  function pratos(b, gosta) {
    const usados = new Set(), volta = Math.floor(b.n / 6);
    const c = j => escolher(COZINHADOS, b.n * 4 + j + volta, usados, gosta);
    const r = j => escolher(RAPIDOS, b.n * 2 + j + volta, usados, gosta);
    return { al: [c(0), c(1), r(0)], ja: [c(2), c(3), r(1)] };
  }

  function comida(d, gosta) {
    const i = indice(d), p = pratos(bloco(d), gosta);
    const lanches = new Set(), pequenos = new Set();
    const la = [0, 1, 2].map(j => escolher(LANCHES, i * 3 + j + Math.floor(i / 4), lanches, gosta));
    // O lanche com mais proteína vem primeiro.
    la.sort((x, y) => proteina(LANCHES[y]) - proteina(LANCHES[x]));
    const pa = [escolher(PEQUENOS, 0, pequenos, gosta)];
    pa.push(escolher(PEQUENOS, 1 + (i % 5), pequenos, gosta), escolher(PEQUENOS, 1 + ((i + 2) % 5), pequenos, gosta));
    return { pa, al: p.al, la, ja: p.ja };
  }

  // As receitas são para 1500 kcal por dia; o fator ajusta as doses a cada pessoa.
  const BASE = REFEICOES.reduce((a, m) => a + m.kcal, 0);
  let fator = 1;
  const doses = kcal => { fator = kcal / BASE; };
  function dose(k, g) {
    const cada = INGREDIENTES[k][4];
    if (cada) return Math.max(0.5, Math.round(g * fator / cada * 2) / 2) * cada; // de meia em meia unidade
    return g < 30 ? Math.max(1, Math.round(g * fator)) : Math.round(g * fator / 5) * 5;
  }
  function receita(ref, id) {
    const r = ref === "pa" ? PEQUENOS[id] : ref === "la" ? LANCHES[id] : COZINHADOS[id] || RAPIDOS[id];
    if (!r || fator === 1) return r;
    const s = r.slice();
    s[2] = Object.fromEntries(Object.entries(r[2]).map(([k, g]) => [k, dose(k, g)]));
    return s;
  }

  return { INICIO, FIM, TOTAL, somar, indice, diaSemana, semana, dentro, treinosDaSemana, atraso, folga, treino, costas, doses, BASE, bloco, pratos, comida, receita, kcal, proteina, ingredientes, soma };
})();
