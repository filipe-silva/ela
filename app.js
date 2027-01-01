"use strict";
const $ = s => document.querySelector(s);
const CHAVE = "plano-2027"; // diferente de outras apps no mesmo endereço, para os registos nunca se misturarem

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const DESENHOS = {
  dia: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  ano: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  cozinha: '<path d="M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM2 11h20M9 7V4M15 7V4"/>',
  arquivo: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>',
  evolucao: '<path d="M3 20h18M5 16l5-5 4 3 6-8M15 6h5v5"/>',
  eu: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  antes: '<path d="m15 5-7 7 7 7"/>', depois: '<path d="m9 5 7 7-7 7"/>',
  play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', pausa: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
  certo: '<path d="m4 12 6 6L20 6"/>', fechar: '<path d="M6 6l12 12M18 6 6 18"/>',
  costas: '<circle cx="9" cy="5" r="2"/><path d="M10 9c4 2 4 5 2 8M12 17l-3 4M12 17l4 4M10 11l5 2"/>',
  dificil: '<circle cx="12" cy="12" r="9"/><path d="M8.5 16.5a4.5 4.5 0 0 1 7 0M9 9.5v.5M15 9.5v.5"/>',
  lua: '<path d="M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z"/>',
  voltar: '<path d="M4 9h10a6 6 0 0 1 0 12h-3M4 9l5-5M4 9l5 5"/>',
  naogosto: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  guardar: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>', abrir: '<path d="M12 15V3M7 8l5-5 5 5M4 21h16"/>',
  mexer: '<circle cx="12" cy="4.5" r="2"/><path d="M12 8v6M6 10l6-1 6 1M12 14l-4 7M12 14l4 7"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${DESENHOS[n]}</svg>`;

/* ---------- Dados guardados neste browser ---------- */
const vazio = () => ({ v: 1, app: CHAVE, perfil: {}, dias: {}, pesos: {}, medidas: {}, gosto: {}, naoPrato: {}, coz: {}, compras: {}, opc: {} });
let E = vazio();
try { E = Object.assign(vazio(), JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch { /* começa de novo */ }
function guardar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch { avisar("Este browser não deixa guardar o progresso."); }
}
const marcar = (parte, chave, dados) => {
  E[parte][chave] = Object.assign({}, E[parte][chave], dados, { t: Date.now() });
  guardar();
};
let relogioAviso;
function avisar(txt) {
  $("#aviso").textContent = txt;
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => { $("#aviso").textContent = ""; }, 3500);
}

/* ---------- Datas ---------- */
function hoje() {
  const teste = new URLSearchParams(location.search).get("hoje"); // só para experimentar outros dias
  if (/^\d{4}-\d\d-\d\d$/.test(teste || "")) return teste;
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const fmt = (d, o) => new Intl.DateTimeFormat("pt-PT", Object.assign({ timeZone: "UTC" }, o)).format(new Date(d + "T12:00:00Z"));
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
const longa = d => maiuscula(fmt(d, { weekday: "long", day: "numeric", month: "long" }));
const curta = d => fmt(d, { weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
const num = (n, c = 0) => n.toLocaleString("pt-PT", { minimumFractionDigits: c, maximumFractionDigits: c });

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

/* ---------- Perfil: nunca vai no código, só fica guardado neste browser ---------- */
const PERFIL = {
  inicio: ["Peso no início (kg)", 40, 250], meta: ["Peso que queres (kg)", 40, 250],
  altura: ["Altura (cm)", 130, 220], idade: ["Idade", 18, 99],
};
function lerPerfil(x) {
  const r = {};
  for (const [k, [, min, max]] of Object.entries(PERFIL)) {
    const n = parseFloat(String(x[k] ?? "").replace(",", "."));
    if (!(n >= min && n <= max)) return null;
    r[k] = Math.round(n * 10) / 10;
  }
  r.insp = String(x.insp || "").trim().slice(0, 60);
  return r.meta < r.inicio ? r : null;
}
const pesoMinimo = altura => Math.ceil(18.5 * (altura / 100) ** 2); // abaixo disto já é peso a menos
const perfil = () => E.perfil.eu || null;
function etapas(eu) { // de 5 em 5 kg até à meta
  const l = [];
  for (let kg = eu.inicio - 5; kg > eu.meta; kg -= 5) l.push(kg);
  return l.concat(eu.meta);
}
const pesagens = () => Object.entries(E.pesos).filter(x => x[1].v).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, x]) => [d, x.v]);
// Calorias do dia, pelo peso mais recente. Sem dados, a base de 1500.
function alvo() {
  const eu = perfil(), ps = pesagens();
  return eu ? Evolucao.alvo(ps.length ? ps[ps.length - 1][1] : eu.inicio, eu) : Plano.BASE;
}
const pedirPerfil = () => `<section class="cartao faixa"><h2>Faltam os teus dados</h2><p>Quatro números, uma vez só, para acertar as doses da comida. Ficam guardados neste aparelho e não vão para a internet.</p><a class="btn forte" href="#eu">${ic("eu")}Preencher</a></section>`;

/* ---------- Feito, não deu e o nível do treino ---------- */
const fez = d => ["sim", "curto"].includes(E.dias[d]?.feito);
const naoDeu = d => E.dias[d]?.feito === "nao";
const atraso = d => Plano.atraso(d, hoje(), fez);
const dificil = d => !!E.dias[d]?.dificil;
const folga = d => Plano.folga(d, fez, dificil);
const treinoDe = d => Plano.treino(d, atraso(d), folga(d).passos);

/* ---------- Gostos e escolhas ---------- */
const gosta = (id, r) => !E.naoPrato[id]?.v && Plano.ingredientes(r).every(k => E.gosto[k]?.v !== false);
// Cozinhar 1 ou 2 vezes por semana. A escolha fica guardada na segunda-feira a partir da qual vale,
// para a semana que já está cozinhada não mudar a meio.
const segunda = d => Plano.somar(d, -Plano.diaSemana(d));
const vezes = d => E.opc[Object.keys(E.opc).filter(x => x <= segunda(d)).sort().pop()]?.v === 1 ? 1 : 2;
// Os blocos que se cozinham juntos: um, ou os dois da semana. A ementa de cada dia é a mesma.
const periodo = d => vezes(d) === 2 ? [Plano.bloco(d)] : [0, 3].map(n => Plano.bloco(Plano.somar(segunda(d), n))).filter(b => b.dias.length);
// Cozinhado ao domingo, aguenta no frigorífico até quarta (o peixe até terça). O resto congela-se.
const congelado = (d, id) => vezes(d) === 1 && !!COZINHADOS[id] && Plano.diaSemana(d) >= (COZINHADOS[id][4] ? 2 : 3);
function cozinhaDe(b) {
  const p = Plano.pratos(b, gosta), g = E.coz[b.id] || {};
  const valido = (ref) => {
    const ids = (Array.isArray(g[ref]) ? g[ref] : []).filter(x => p[ref].includes(x));
    const bom = id => !(congelado(b.id, id) && NAO_CONGELA.includes(id));
    return ids.length ? ids : [p[ref].find(bom) || p[ref][0]];
  };
  return { opcoes: p, al: valido("al"), ja: valido("ja") };
}
function escolhas(d) {
  const c = Plano.comida(d, gosta), b = Plano.bloco(d), coz = cozinhaDe(b), n = b.dias.indexOf(d);
  const feitas = E.dias[d]?.ref || {}, r = {};
  for (const { id } of REFEICOES) {
    const pre = id === "al" || id === "ja" ? coz[id][n % coz[id].length] : c[id][0];
    r[id] = c[id].includes(feitas[id]) ? feitas[id] : pre;
  }
  return { opcoes: c, escolha: r, coz };
}
function quantidade(k, g) {
  const [nome, , , , peso, unidade] = INGREDIENTES[k];
  if (!peso) return `${num(g)} g de ${nome.toLowerCase()}`;
  const n = Math.max(0.5, Math.round(g / peso * 2) / 2);
  if (g < peso / 2) return `um pouco de ${unidade}`;
  return `${num(n, n % 1 ? 1 : 0)} ${n > 1 ? unidade.replace(/^\S+/, "$&s") : unidade} (${num(g)} g)`;
}

/* ---------- Ecrãs ---------- */
const MENU = [["dia", "Dia"], ["ano", "Ano"], ["cozinha", "Cozinha"], ["evolucao", "Evolução"], ["arquivo", "Arquivo"], ["eu", "Eu"]];
let desenhado = "", abertos = new Set();

function rota() {
  const [ecra, arg] = location.hash.replace(/^#/, "").split("/");
  return { ecra: MENU.some(m => m[0] === ecra) ? ecra : "dia", arg };
}
const limitar = d => d < Plano.INICIO ? Plano.INICIO : d > Plano.FIM ? Plano.FIM : d;

function desenhar() {
  const { ecra, arg } = rota();
  desenhado = hoje();
  Plano.doses(alvo());
  $("#menu").innerHTML = MENU.map(([id, nome]) =>
    `<a href="#${id}" ${id === ecra ? 'aria-current="page"' : ""}>${ic(id)}${nome}</a>`).join("");
  const data = /^\d{4}-\d\d-\d\d$/.test(arg || "") && !isNaN(Date.parse(arg)) ? limitar(arg) : null;
  $("#ecra").innerHTML = { dia: verDia, ano: verAno, cozinha: verCozinha, evolucao: verEvolucao, arquivo: verArquivo, eu: verEu }[ecra](data);
}

const opcao = (acao, dados, marcada, titulo, nota, extra = "", quadrado = false) =>
  `<button class="opcao" role="${quadrado ? "checkbox" : "radio"}" aria-checked="${marcada}" data-a="${acao}" ${dados}>
    <span class="bola ${quadrado ? "quad" : ""}"></span><span class="t">${titulo}${nota ? `<small>${nota}</small>` : ""}</span>${extra}</button>`;

function verDia(data) {
  const h = hoje(), d = data || limitar(h), t = treinoDe(d), reg = E.dias[d] || {}, atras = atraso(d);
  const n = t.opcoes[reg.ex] ? reg.ex : 0, op = t.opcoes[n];
  const falta = Plano.indice(Plano.INICIO) - Plano.indice(h);
  const seguinte = Plano.somar(d, 1), cozinhaHoje = Plano.dentro(seguinte) && periodo(seguinte)[0].cozinhar === d;
  let faixa = "";
  if (h < Plano.INICIO && d === Plano.INICIO) {
    faixa = `<section class="cartao faixa"><h2>${falta === 1 ? "Começas amanhã" : `Faltam ${falta} dias`}</h2>
      <p>Só tens uma coisa a fazer antes: as compras e a cozinha de ${fmt(Plano.bloco(d).cozinhar, { weekday: "long", day: "numeric", month: "long" })}.</p>
      <a class="btn forte" href="#cozinha">${ic("cozinha")}Ver a cozinha</a></section>`;
  } else if (h > Plano.FIM && d === Plano.FIM) {
    faixa = `<section class="cartao faixa"><h2>O ano acabou</h2><p>Está tudo guardado no arquivo.</p><a class="btn forte" href="#arquivo">${ic("arquivo")}Ver o arquivo</a></section>`;
  } else if (d < h) {
    faixa = `<p class="cartao faixa">Este dia está no arquivo. Ainda podes marcá-lo como feito.</p>`;
  }
  if (!perfil()) faixa += pedirPerfil();
  return `<header class="topo">
      <button class="icone" data-a="ir" data-d="${Plano.somar(d, -1)}" ${d === Plano.INICIO ? "disabled" : ""} aria-label="Dia anterior" title="Dia anterior">${ic("antes")}</button>
      <div><h1>${longa(d)}</h1><p class="suave">Dia ${Plano.indice(d) + 1} de ${Plano.TOTAL}${d === h ? ", hoje" : ` <a href="#dia">ir para ${h < Plano.INICIO ? "o início" : "hoje"}</a>`}</p></div>
      <button class="icone" data-a="ir" data-d="${seguinte}" ${d === Plano.FIM ? "disabled" : ""} aria-label="Dia seguinte" title="Dia seguinte">${ic("depois")}</button>
    </header>${faixa}
    <div class="duas"><div>
      <section class="cartao"><h2>${t.foco}, ${op.minutos} minutos</h2>
        <div role="radiogroup" aria-label="Escolhe um treino">
        ${t.opcoes.map((o, i) => opcao("treino", `data-d="${d}" data-n="${i}"`, i === n, o.nome, o.desc)).join("")}</div>
        <p class="suave" style="margin-top:10px">Escolhe qualquer uma: têm os mesmos minutos. Esforço: ${t.esforco}.${t.semanaLeve ? " Esta semana é mais curta, para recuperares." : ""}</p>
        ${t.carga ? `<p><b>Nesta fase:</b> ${t.carga}</p>` : ""}
        ${atras && !t.leve ? `<p class="suave">O treino ajustou-se a ti: este é o nível de há ${plural(atras, "semana", "semanas")}. Avança outra vez quando fizeres pelo menos metade dos treinos da semana.</p>` : ""}
        ${folga(d).passos && !t.leve ? `<p class="suave">Como te custou, este treino tem um pouco mais de descanso. Volta ao normal aos poucos, quando deixar de custar.</p>` : ""}
        ${naoDeu(d) ? cartaoNaoDeu(d, t) : fez(d)
      ? `<p class="fila"><b>${ic("certo")} Feito${reg.feito === "curto" ? ", versão de 10 minutos" : ""}</b></p>${dificil(d) && !t.leve ? `<p>${textoDificil(d)}</p>` : ""}<div class="fila">${t.leve ? "" : `<button class="btn" data-a="dificil" data-d="${d}">${ic(dificil(d) ? "certo" : "dificil")}${dificil(d) ? "Afinal não custou" : "Foi difícil"}</button>`}<button class="btn" data-a="desfazer" data-d="${d}">${ic("voltar")}Desmarcar</button></div>`
      : `<button class="btn forte grande" data-a="comecar" data-d="${d}">${ic("play")}Começar</button>
        <div class="fila">${op.minutos > 10 ? `<button class="btn" data-a="curto" data-d="${d}">${ic("lua")}Dia mau: só 10 min</button>` : ""}
        ${t.leve ? "" : `<button class="btn" data-a="costas" data-d="${d}">${ic("costas")}Costas cansadas: 10 min suaves</button>`}
        <button class="btn" data-a="feito" data-d="${d}">${ic("certo")}Já fiz</button>
        ${d <= h ? `<button class="btn" data-a="naodeu" data-d="${d}">${ic("fechar")}Não consegui</button>` : ""}</div>`}
        <details data-k="exs" ${abertos.has("exs") ? "open" : ""}><summary>Ver os exercícios</summary>${listaExercicios(op)}</details>
      </section>
      ${cozinhaHoje ? `<section class="cartao faixa"><h2>É dia de cozinha</h2><p>${vezes(seguinte) === 1 ? "Conta com cerca de 2 horas e ficas com a comida da semana toda." : "Cerca de 50 minutos e ficas com a comida dos próximos dias."}</p><a class="btn forte" href="#cozinha/${seguinte}">${ic("cozinha")}Ver o que preparar</a></section>` : ""}
      ${descongelar(seguinte)}
      ${d === limitar(h) ? pergunta() : ""}
    </div>${verComida(d)}</div>`;
}

function descongelar(amanha) {
  if (!Plano.dentro(amanha) || vezes(amanha) === 2) return "";
  const e = escolhas(amanha).escolha, l = [...new Set([e.al, e.ja])].filter(id => congelado(amanha, id));
  return l.length ? `<section class="cartao faixa"><h2>Para amanhã</h2><p>Passa do congelador para o frigorífico:</p><ul class="lista">${l.map(id => `<li>${COZINHADOS[id][0]}</li>`).join("")}</ul></section>` : "";
}

function textoDificil(d) {
  const { passos, faltam } = folga(Plano.somar(d > hoje() ? d : hoje(), 1));
  return faltam < 3 ? `Anotado. Com mais ${plural(faltam, "treino difícil", "treinos difíceis")}, o descanso aumenta um bocadinho.`
    : passos ? "Anotado. Os próximos treinos têm um pouco mais de descanso."
      : "Anotado. Os treinos seguintes já correram bem, por isso o plano fica igual.";
}

function cartaoNaoDeu(d, t) {
  const treinos = Plano.treinosDaSemana(d), falhados = treinos.filter(naoDeu).length;
  const txt = t.leve ? "Era um dia leve, não muda nada no plano."
    : falhados * 2 > treinos.length ? "Esta semana foi difícil. A próxima fica no mesmo nível, para não te custar mais."
      : "Um dia não muda o plano. Não tentes compensar amanhã nem comas menos por isso: faz só o treino do dia.";
  return `<p><b>Não deu, e não faz mal.</b> ${txt}</p><div class="fila"><button class="btn" data-a="desfazer" data-d="${d}">${ic("voltar")}Afinal consigo</button></div>`;
}

function listaExercicios(op) {
  const ids = [...new Set(op.passos.filter(p => p.tipo === "trabalho").map(p => p.ex))];
  return `<ul class="exs">${ids.map(id => {
    const [nome, como, video, img] = EXERCICIOS[id];
    const link = video ? `https://www.youtube.com/watch?v=${video}` : `https://www.youtube.com/results?search_query=${encodeURIComponent(nome + " exercício em casa como fazer")}`;
    return `<li>${img ? `<img src="imagens/${video}.jpg" alt="" loading="lazy">` : `<span class="semimg">${ic("mexer")}</span>`}
      <span><b>${nome}</b><small>${como}</small><a href="${link}" target="_blank" rel="noopener">${video ? "Ver vídeo" : "Procurar vídeo"}</a></span></li>`;
  }).join("")}</ul>`;
}

function pergunta() {
  const h = hoje();
  if (Object.values(E.gosto).some(g => g.d === h)) return "";
  const k = PERGUNTAS.find(x => !E.gosto[x]);
  if (!k) return "";
  return `<section class="cartao"><h2>Gostas de ${INGREDIENTES[k][0].toLowerCase()}?</h2>
    <p class="suave">Uma pergunta por dia. Se disseres que não, sai do plano.</p>
    <div class="fila"><button class="btn" data-a="gosto" data-k="${k}" data-v="1">${ic("certo")}Gosto</button>
    <button class="btn" data-a="gosto" data-k="${k}" data-v="">${ic("naogosto")}Não gosto</button></div></section>`;
}

function verComida(d) {
  const { opcoes, escolha, coz } = escolhas(d);
  const total = REFEICOES.reduce((a, m) => a + Plano.kcal(Plano.receita(m.id, escolha[m.id])), 0);
  const prot = REFEICOES.reduce((a, m) => a + Plano.proteina(Plano.receita(m.id, escolha[m.id])), 0);
  return `<section class="cartao"><h2>Comida: ${num(Math.round(total / 50) * 50)} kcal e ${num(Math.round(prot / 5) * 5)} g de proteína</h2>
    ${REFEICOES.map(m => `<div class="refeicao"><h3>${m.nome}<span class="suave">${num(Math.round(m.kcal * alvo() / Plano.BASE / 10) * 10)} kcal</span></h3>
      ${m.nota ? `<p class="suave">${m.nota}</p>` : ""}
      <div role="radiogroup" aria-label="${m.nome}">
      ${opcoes[m.id].map(id => {
    const r = Plano.receita(m.id, id), sim = escolha[m.id] === id, pronto = coz[m.id]?.includes(id);
    return opcao("prato", `data-d="${d}" data-m="${m.id}" data-id="${id}"`, sim, r[0], "", `<span class="etiqueta">${pronto ? "preparado" : `${r[1]} min`}</span>`) +
      (sim ? `<div class="detalhe"><details data-k="r-${m.id}" ${abertos.has("r-" + m.id) ? "open" : ""}><summary>Quantidades e preparação</summary>
        <ul>${Object.entries(r[2]).map(([k, g]) => `<li>${quantidade(k, g)}</li>`).join("")}</ul>
        <ol>${r[3].map(x => `<li>${x}</li>`).join("")}</ol></details>
        <button class="nao" data-a="naoprato" data-id="${id}">${ic("naogosto")}Não gosto deste prato</button></div>` : "");
  }).join("")}</div></div>`).join("")}
    <p class="suave">Quantidades em cru, para uma pessoa. Água, café e chá sem açúcar à vontade.</p></section>`;
}

function verAno() {
  const h = hoje();
  return `<header class="topo"><div><h1>O ano de 2027</h1><p class="suave">Os dias cheios são os treinos feitos. Os tracejados são os que não deram.</p></div></header>
  <div class="meses">${MESES.map((nome, m) => {
    const p = `2027-${String(m + 1).padStart(2, "0")}-`, total = new Date(Date.UTC(2027, m + 1, 0)).getUTCDate();
    const dias = Array.from({ length: total }, (_, i) => p + String(i + 1).padStart(2, "0"));
    return `<section class="cartao" id="mes-${m}"><h2>${nome}</h2><div class="grelha">
      ${["S", "T", "Q", "Q", "S", "S", "D"].map(x => `<abbr aria-hidden="true">${x}</abbr>`).join("")}
      ${dias.map((d, i) => `<a class="dia ${d < h ? "passado" : ""} ${d === h ? "hoje" : ""} ${fez(d) ? "feito" : naoDeu(d) ? "falhou" : ""}" href="#dia/${d}"
        ${i ? "" : `style="grid-column:${Plano.diaSemana(d) + 1}"`} aria-label="${longa(d)}${fez(d) ? ", feito" : naoDeu(d) ? ", não deu" : ""}">${i + 1}</a>`).join("")}</div></section>`;
  }).join("")}</div>`;
}

function verCozinha(data) {
  const h = hoje();
  // Sem data: o bloco que se cozinha hoje ou a seguir.
  let d = data;
  if (!d) {
    d = limitar(h);
    const p0 = periodo(d), prox = Plano.somar(p0[p0.length - 1].dias.slice(-1)[0], 1);
    if (h > p0[0].cozinhar && Plano.dentro(prox)) d = prox;
  }
  const bs = periodo(d), semanal = vezes(d) === 1, dias = bs.flatMap(b => b.dias), cs = bs.map(cozinhaDe);
  const soma = {}, doses = {}, gelo = {}, lista = (semanal ? "s-" : "") + bs[0].id;
  for (const dia of dias) {
    const e = escolhas(dia).escolha;
    for (const m of REFEICOES) {
      for (const [k, g] of Object.entries(Plano.receita(m.id, e[m.id])[2])) soma[k] = (soma[k] || 0) + g;
      doses[e[m.id]] = (doses[e[m.id]] || 0) + (m.id === "al" || m.id === "ja" ? 1 : 0);
      if (congelado(dia, e[m.id])) gelo[e[m.id]] = (gelo[e[m.id]] || 0) + 1;
    }
  }
  const antes = Plano.somar(dias[0], -1), depois = Plano.somar(dias[dias.length - 1], 1);
  const fazer = [...new Set(cs.flatMap(c => c.al.concat(c.ja)))].filter(id => COZINHADOS[id] && doses[id]);
  const corredores = [...new Set(Object.values(INGREDIENTES).map(x => x[3]))];
  const feitas = E.compras[lista] || {};
  // A mudança vale a partir do próximo domingo de cozinha.
  const aPartir = Plano.somar(segunda(h), 7), escolhida = vezes(aPartir);
  return `<header class="topo">
      <button class="icone" data-a="irc" data-d="${antes}" ${Plano.dentro(antes) ? "" : "disabled"} aria-label="Cozinha anterior" title="Cozinha anterior">${ic("antes")}</button>
      <div><h1>Cozinhar ${fmt(bs[0].cozinhar, { weekday: "long", day: "numeric", month: "long" })}</h1><p class="suave">Comida de ${curta(dias[0])} a ${curta(dias[dias.length - 1])}</p></div>
      <button class="icone" data-a="irc" data-d="${depois}" ${Plano.dentro(depois) ? "" : "disabled"} aria-label="Cozinha seguinte" title="Cozinha seguinte">${ic("depois")}</button>
    </header>
    <div class="duas"><div>${Plano.dentro(aPartir) ? `<section class="cartao"><h2>Quantas vezes cozinhas?</h2><div role="radiogroup" aria-label="Quantas vezes cozinhas por semana">
      ${opcao("vezes", `data-d="${aPartir}" data-n="2"`, escolhida === 2, "Duas vezes por semana", "Domingo e quarta, cerca de 50 minutos de cada vez")}
      ${opcao("vezes", `data-d="${aPartir}" data-n="1"`, escolhida === 1, "Uma vez por semana", "Domingo, cerca de 2 horas. Parte vai para o congelador")}</div>
      ${escolhida !== vezes(d) && d < aPartir ? `<p class="suave" style="margin-top:10px">Esta semana fica como está. Muda a partir de ${fmt(Plano.somar(aPartir, -1), { weekday: "long", day: "numeric", month: "long" })}.</p>` : ""}</section>` : ""}
      <section class="cartao"><h2>1. Escolhe os pratos</h2>
      <p class="suave">Um por refeição chega. Se escolheres dois, os dias alternam.</p>
      ${bs.map((b, i) => [["al", "Almoços"], ["ja", "Jantares"]].map(([m, nome]) => `<h3>${nome}${semanal ? `, ${curta(b.dias[0])} a ${curta(b.dias[b.dias.length - 1])}` : ""}</h3>${cs[i].opcoes[m].map(id => {
    const r = Plano.receita(m, id);
    return opcao("cozinhar", `data-b="${b.id}" data-d="${b.dias[0]}" data-m="${m}" data-id="${id}"`, cs[i][m].includes(id), r[0], RAPIDOS[id] ? "Faz-se na hora, sem preparar" : congelado(b.id, id) && NAO_CONGELA.includes(id) ? "Não congela bem, é melhor escolher outro" : "", `<span class="etiqueta">${r[1]} min</span>`, true);
  }).join("")}`).join("")).join("")}</section>
      <section class="cartao"><h2>3. Cozinha</h2>
      ${fazer.map(id => { const r = Plano.receita("al", id), n = doses[id]; return `<h3>${r[0]}, ${n} ${n > 1 ? "doses" : "dose"}</h3>
        <ul class="lista suave">${Object.entries(r[2]).map(([k, g]) => `<li>${quantidade(k, g * n)}</li>`).join("")}</ul>
        <ol class="lista">${r[3].map(x => `<li>${x}</li>`).join("")}</ol>
        ${semanal ? textoGelo(id, n, gelo[id] || 0) : r[4] ? `<p class="suave">Leva peixe: o que não comeres nos 2 dias seguintes vai para o congelador.</p>` : ""}`; }).join("") || "<p>Nada para preparar: escolheste só pratos feitos na hora.</p>"}
      ${fazer.length ? `<p class="suave" style="margin-top:14px">${semanal ? "Deixa arrefecer e guarda tudo em menos de 2 horas. Escreve o prato e o dia nas caixas que vão para o congelador. A app lembra-te na véspera do que tens de passar para o frigorífico. Aquece até deitar fumo e não voltes a congelar." : "Guarda em caixas no frigorífico, até 3 dias. O que for para mais tarde congela e passa ao frigorífico na véspera. Aquece até deitar fumo."}</p>` : ""}</section></div>
    <section class="cartao"><h2>2. Compras</h2><p class="suave">Tudo para ${dias.length > 1 ? `estes ${dias.length} dias` : "este dia"}, já com as tuas escolhas. Risca o que já tens. Alho, sal e especiarias não estão na lista.</p>
      ${corredores.map(cor => {
    const itens = Object.keys(soma).filter(k => INGREDIENTES[k][3] === cor);
    return itens.length ? `<h3>${cor}</h3>${itens.map(k => `<label class="linha"><input type="checkbox" data-a="compra" data-b="${lista}" data-k="${k}" ${feitas[k] ? "checked" : ""}><span class="t">${INGREDIENTES[k][0]}</span><span class="suave">${compra(k, soma[k])}</span></label>`).join("")}` : "";
  }).join("")}</section></div>`;
}
function textoGelo(id, n, g) {
  const ovo = g && COZINHADOS[id][2].ovo >= 60 && !NAO_CONGELA.includes(id) ? " O ovo não se congela: faz-se no próprio dia." : "";
  return `<p class="suave"><b>${!g ? "Frigorífico." : g === n ? "Congelador." : `${n - g} no frigorífico, ${g} no congelador.`}</b>${ovo}</p>`;
}
function compra(k, g) {
  const [, , , , peso] = INGREDIENTES[k];
  if (peso) return String(Math.ceil(g / peso - 0.05));
  if (k === "leite") return `${num(Math.ceil(g / 100) / 10, 1)} l`;
  if (g < 50) return `${num(g)} g`;
  return g >= 1000 ? `${num(Math.ceil(g / 50) / 20, 2)} kg` : `${num(Math.ceil(g / 10) * 10)} g`;
}

function verArquivo() {
  const h = hoje(), fim = h > Plano.FIM ? Plano.TOTAL : Math.max(0, Plano.indice(h));
  const dias = Array.from({ length: fim }, (_, i) => Plano.somar(Plano.INICIO, i)).reverse();
  const topo = `<header class="topo"><div><h1>Arquivo</h1><p class="suave">Os dias passam para aqui sozinhos.</p></div></header>`;
  if (!dias.length) return `${topo}<section class="cartao"><p>Ainda não há dias passados. O primeiro chega a 2 de janeiro.</p><a class="btn forte" href="#dia">${ic("dia")}Ver o primeiro dia</a></section>`;
  return topo + MESES.map((nome, m) => {
    const l = dias.filter(d => +d.slice(5, 7) === m + 1);
    if (!l.length) return "";
    const feitos = l.filter(fez).length;
    return `<details class="cartao" data-k="m${m}" ${abertos.has("m" + m) || (+dias[0].slice(5, 7) === m + 1 && !abertos.has("f" + m)) ? "open" : ""}><summary>${nome}: ${feitos} de ${l.length} treinos</summary>
      ${l.map(d => {
      const r = E.dias[d] || {}, t = treinoDe(d);
      return `<a class="linha" href="#dia/${d}"><span class="t">${maiuscula(curta(d))}<small class="suave"> ${t.foco}${fez(d) ? `, ${t.opcoes[r.ex || 0].nome}` : ""}</small></span>${fez(d) ? ic("certo") : `<span class="suave">${naoDeu(d) ? "não deu" : "por marcar"}</span>`}</a>`;
    }).join("")}</details>`;
  }).reverse().join("");
}

let semana = 0; // semana escolhida no ecrã Evolução; 0 = ainda nenhuma
const SEMANAS = 52;
function semanasFeitas() { return Math.floor((Plano.indice(hoje()) - Plano.indice(Plano.INICIO)) / 7); }

function verEvolucao() {
  if (!semana) { const s = semanasFeitas(); semana = s < 1 ? 4 : Math.min(SEMANAS, s); }
  const eu = perfil();
  return `<header class="topo"><div><h1>O que esperar</h1><p class="suave">Escolhe a semana e vê como podes estar.</p></div></header>
  <div class="duas"><div>
    ${eu ? "" : pedirPerfil()}
    <section class="cartao"><div class="escolhe">
      <button class="icone" data-a="semana" data-n="-1" aria-label="Semana anterior" title="Semana anterior">${ic("antes")}</button>
      <input type="range" id="semana" min="1" max="${SEMANAS}" value="${semana}" aria-label="Número de semanas">
      <button class="icone" data-a="semana" data-n="1" aria-label="Semana seguinte" title="Semana seguinte">${ic("depois")}</button></div>
      <div id="previsao">${previsaoSemana()}</div></section>
    <section class="cartao"><h2>${eu?.insp ? `Inspiração: ${esc(eu.insp)}` : "O que é tonificar?"}</h2>
      <p>Tonificar é ter mais músculo e menos gordura por cima. Os treinos de força tratam do primeiro, a comida trata do segundo. Não se escolhe de onde sai a gordura.</p>
      <p>Só com o peso do corpo, pernas, glúteos e barriga ganham muita forma. Para as costas e os braços, lá para o verão, uma banda elástica barata ajuda. Não é preciso agora.</p>
      <p class="suave">Compara-te só com a tua foto de janeiro.</p></section></div>
    <div><section class="cartao"><h2>O ano por fases</h2>
      ${FASES_CORPO.map((f, i) => `<details data-k="c${i}" ${abertos.has("c" + i) ? "open" : ""}><summary>Semanas ${i ? FASES_CORPO[i - 1].ate + 1 : 1} a ${f.ate}: ${f.nome}</summary>
        <p><b>Aparência:</b> ${f.aparencia}</p><p><b>Físico:</b> ${f.fisico}</p></details>`).join("")}</section>
    <section class="cartao"><h2>Isto é uma estimativa</h2><p>Cada corpo é diferente e há semanas em que o peso não mexe. A foto e a cintura, uma vez por mês, mostram melhor a mudança.</p>
      <a class="btn" href="#eu">${ic("eu")}Registar medidas</a></section></div></div>`;
}
function previsaoSemana() {
  const eu = perfil(), feitas = semanasFeitas(), dia = Plano.somar(Plano.INICIO, semana * 7), atras = atraso(limitar(dia));
  const f = Evolucao.fase(Math.max(1, semana - atras));
  let numeros = "";
  if (eu) {
    // Parte da última pesagem até essa semana, para a conta seguir o que aconteceu mesmo.
    const ref = pesagens().filter(([d]) => d <= dia).pop();
    const kg = ref ? ref[1] : eu.inicio, p = Evolucao.previsao(ref ? semana - Plano.indice(ref[0]) / 7 : semana, kg, eu);
    const de = num(kg - p.muito), ate = num(kg - p.pouco);
    const a = Math.round(eu.inicio - kg + p.pouco), b = Math.round(eu.inicio - kg + p.muito); // cerca de 1 cm de cintura por kg
    const cintura = b < 1 ? "quase igual" : a < 1 ? `até menos ${b} cm` : a === b ? `menos ${a} cm` : `menos ${a} a ${b} cm`;
    numeros = `<div class="previsto"><div><span class="suave">Peso</span><b>${de === ate ? de : `${de} a ${ate}`} kg</b></div>
      <div><span class="suave">Cintura</span><b>${cintura}</b></div></div>
      ${ref ? `<p class="suave">Conta feita a partir dos ${num(ref[1], 1)} kg que pesavas a ${fmt(ref[0], { day: "numeric", month: "long" })}.</p>` : ""}`;
  }
  return `<h2>Ao fim de ${semana} ${semana > 1 ? "semanas" : "semana"}${semana === feitas ? ", agora" : ""}</h2>
    <p class="suave">${longa(dia)}</p>${numeros}
    ${atras ? `<p class="suave">Aparência e físico contam com ${plural(atras, "semana", "semanas")} de atraso, pelos treinos que ficaram por fazer.</p>` : ""}
    <h3>Aparência</h3><p>${f.aparencia}</p><h3>Físico</h3><p>${f.fisico}</p>
    ${eu ? `<p class="suave">O valor mais baixo de peso é para quem cumpre quase todos os dias. O mais alto é para quem falha cerca de um terço.</p>` : ""}`;
}
function mudarSemana(n) {
  semana = Math.max(1, Math.min(SEMANAS, n));
  $("#semana").value = semana;
  $("#previsao").innerHTML = previsaoSemana();
}

function verEu() {
  const eu = perfil(), ps = pesagens(), atual = ps.length ? ps[ps.length - 1][1] : eu?.inicio;
  const pct = eu ? Math.max(0, Math.min(100, (eu.inicio - atual) / (eu.inicio - eu.meta) * 100)) : 0;
  const etapa = eu && etapas(eu).find(x => atual > x);
  const dados = `<form data-f="perfil">${Object.entries(PERFIL).map(([k, [nome]]) => `<label class="linha"><span class="t">${nome}</span><input class="campo" name="${k}" inputmode="decimal" required autocomplete="off" value="${eu ? String(eu[k]).replace(".", ",") : ""}"></label>`).join("")}
      <label class="linha"><span class="t">Físico que te inspira (se quiseres)</span><input class="campo" name="insp" maxlength="60" autocomplete="off" value="${esc(eu?.insp || "")}"></label>
      <div class="fila"><button class="btn forte">${ic("certo")}Guardar</button></div></form><p class="suave" style="margin-top:10px">Fica só neste aparelho. Não está no código da app nem vai para a internet.</p>`;
  const ms = Object.entries(E.medidas).filter(x => x[1].cintura).sort((a, b) => a[0] < b[0] ? 1 : -1);
  const naoG = Object.keys(E.gosto).filter(k => E.gosto[k].v === false && INGREDIENTES[k]);
  const nomePrato = id => (COZINHADOS[id] || RAPIDOS[id] || LANCHES[id] || PEQUENOS[id] || [])[0];
  const naoP = Object.keys(E.naoPrato).filter(id => E.naoPrato[id].v && nomePrato(id));
  return `<header class="topo"><div><h1>Eu</h1></div></header><div class="duas"><div>
    ${eu ? "" : `<section class="cartao faixa"><h2>Os meus dados</h2>${dados}</section>`}
    <section class="cartao"><h2>O corpo</h2><p>Mais firme e mais forte. Uma vez por mês, mede a barriga à altura do umbigo e conta as flexões seguidas na parede. A cintura a descer e as flexões a subir dizem mais do que a balança.</p>
      <form class="fila" data-f="medidas"><label for="cm">Cintura (cm)</label><input class="campo" id="cm" name="cm" inputmode="decimal" required autocomplete="off"><label for="fl">Flexões</label><input class="campo" id="fl" name="fl" inputmode="numeric" required autocomplete="off"><button class="btn forte">${ic("certo")}Guardar</button></form>
      <p class="suave" style="margin-top:10px">${eu ? `Meta da cintura: ${num(eu.altura / 2)} cm ou menos. ` : ""}Tira também uma foto por mês, na mesma luz, e guarda-a no telemóvel.</p>
      ${ms.slice(0, 12).map(([d, x]) => `<div class="linha"><span class="t">${maiuscula(curta(d))}</span><b>${num(x.cintura, 1)} cm, ${num(x.flexoes)} flexões</b></div>`).join("")}</section>
    <section class="cartao"><h2>Peso</h2>
      ${eu ? `<div class="barra"><i style="width:${pct}%"></i></div>
      <div class="numeros"><span>${num(eu.inicio, eu.inicio % 1 ? 1 : 0)} kg</span><b>${num(atual, 1)} kg agora</b><span>${num(eu.meta, eu.meta % 1 ? 1 : 0)} kg</span></div>
      <p style="margin-top:8px">${etapa ? `Próxima etapa: <b>${num(etapa, etapa % 1 ? 1 : 0)} kg</b>, faltam ${num(atual - etapa, 1)} kg.` : "Etapas todas feitas."}</p>` : ""}
      <form class="fila" data-a="peso"><label for="kg">Peso de hoje</label><input class="campo" id="kg" name="kg" inputmode="decimal" placeholder="kg" required autocomplete="off"><button class="btn forte">${ic("certo")}Guardar</button></form>
      <p style="margin-top:14px">${conselho(ps)}</p>
      ${eu ? `<p class="suave">As doses da comida estão feitas para ${num(alvo())} kcal por dia e acertam-se sozinhas quando te pesas.</p>` : ""}
      <p class="suave">Antes e durante o período é normal o peso subir 1 ou 2 kg de água. Não é gordura.</p>
      ${ps.slice(-8).reverse().map(([d, kg]) => `<div class="linha"><span class="t">${maiuscula(curta(d))}</span><b>${num(kg, 1)} kg</b></div>`).join("")}</section>
    <section class="cartao"><h2>As tuas costas</h2>
      <ul class="lista"><li>Se um exercício aumentar a dor nas costas, pára esse e passa ao seguinte.</li>
      <li>Num dia com dor, escolhe "Costas cansadas". Conta como feito.</li>
      <li>A pegar em pessoas ou pesos: chega-te perto, dobra a anca e os joelhos, não rodes as costas, e pede ajuda ou usa o equipamento sempre que houver.</li></ul>
      <p>Marca consulta se a dor durar mais de 2 semanas, descer pela perna ou vier com formigueiro. Se perderes força na perna, sensibilidade entre as pernas ou o controlo da urina ou das fezes, vai logo às urgências.</p></section>
    <section class="cartao"><h2>Quando parar</h2><p>Dor no peito, tonturas, falta de ar que não passa ou dor aguda numa articulação: pára. Se for no peito e não passar, liga 112.</p>
      <p class="suave">Se estás há muito tempo parada, marca uma consulta com o médico de família antes de aumentar o esforço, em fevereiro. Se engravidares ou estiveres a amamentar, não sigas as calorias deste plano. A app é uma ajuda, não substitui um médico.</p></section></div>
    <div><section class="cartao"><h2>O que saiu do plano</h2>
      ${naoG.map(k => `<div class="linha"><span class="t">${INGREDIENTES[k][0]}</span><button class="btn" data-a="volta" data-p="gosto" data-k="${k}">${ic("voltar")}Repor</button></div>`).join("")}
      ${naoP.map(k => `<div class="linha"><span class="t">${nomePrato(k)}</span><button class="btn" data-a="volta" data-p="naoPrato" data-k="${k}">${ic("voltar")}Repor</button></div>`).join("")}
      ${naoG.length + naoP.length ? "" : "<p>Ainda não tiraste nada.</p>"}</section>
    ${eu ? `<section class="cartao"><details data-k="perfil" ${abertos.has("perfil") ? "open" : ""}><summary>Mudar os meus dados</summary>${dados}</details></section>` : ""}
    <section class="cartao"><h2>Passar para outro aparelho</h2><p>O progresso fica guardado só neste browser. Guarda um ficheiro aqui e abre-o no outro aparelho: os registos juntam-se.</p>
      <div class="fila"><button class="btn" data-a="exportar">${ic("guardar")}Guardar ficheiro</button><button class="btn" data-a="importar">${ic("abrir")}Abrir ficheiro</button></div>
      <input type="file" id="ficheiro" accept=".json,application/json" hidden></section></div></div>`;
}

// Quantos cm a cintura desceu no último mês, perto do dia d. Sem medidas que cheguem, null.
function cinturaDesceu(d) {
  const ms = Object.entries(E.medidas).filter(x => x[1].cintura).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const dias = (a, b) => Plano.indice(a) - Plano.indice(b);
  const fim = ms.filter(x => Math.abs(dias(d, x[0])) <= 31).pop();
  const ini = fim && ms.filter(x => dias(fim[0], x[0]) >= 21 && dias(fim[0], x[0]) <= 70).pop();
  return ini ? ini[1].cintura - fim[1].cintura : null;
}

function conselho(ps) {
  if (!ps.length) return "Pesa-te uma vez por semana, de manhã, sempre no mesmo dia.";
  const [d1, k1] = ps[ps.length - 1];
  if (perfil() && k1 <= perfil().meta) return "Chegaste à meta. As doses já subiram um pouco, para manteres o peso.";
  // Compara com a pesagem mais recente que tenha pelo menos 4 semanas.
  const ref = ps.filter(([d]) => Plano.indice(d1) - Plano.indice(d) >= 28).pop();
  if (!ref) return "O peso sobe e desce de um dia para o outro. Só ao fim de 4 semanas é que diz alguma coisa.";
  const porSemana = (ref[1] - k1) / ((Plano.indice(d1) - Plano.indice(ref[0])) / 7);
  if (porSemana > 1) return "Estás a perder mais de 1 kg por semana, é depressa demais. Junta uma fatia de pão ou uma peça de fruta por dia.";
  if (porSemana < 0.1) {
    // Menos gordura e mais músculo podem dar o mesmo peso: quem decide é a cintura.
    const cm = cinturaDesceu(d1);
    if (cm === null) return "O peso não desce há um mês, mas pode ser músculo. Antes de mudares a comida, mede a cintura em \"O corpo\" e outra vez daqui a um mês. Se descer, está tudo bem.";
    if (cm >= 1) return `Vais bem: o peso não desce, mas a cintura desceu ${num(cm, 1)} cm. Estás a perder gordura e é provável que estejas a ganhar músculo. Não mudes nada.`;
    return "O peso não desce há um mês e a cintura também não. Antes de comer menos, pesa as quantidades durante uma semana e conta também o azeite, as bebidas e o que petiscas.";
  }
  return `Vais bem: cerca de ${num(porSemana, 1)} kg por semana. Não mudes nada.`;
}

/* ---------- Temporizador ---------- */
let T = null, som = null, luz = null;
const ROTULO = { aquecer: "Aquecer", acalmar: "Acalmar", trabalho: "Agora", pausa: "Descansa", agua: "Bebe água" };

function comecar(d, curto) {
  const t = treinoDe(d), n = E.dias[d]?.ex || 0, op = t.opcoes[n];
  T = { d, n, curto, passos: curto === "costas" ? Plano.costas().passos : curto ? op.curto : op.passos, i: 0, falta: 0, fim: 0, parado: false, dito: 0 };
  T.total = Plano.soma(T.passos);
  try { som = som || new AudioContext(); som.resume(); } catch { som = null; }
  acordado();
  $("#aviso").textContent = "";
  $("#temporizador").hidden = false;
  passo(0);
  T.ciclo = setInterval(tique, 200);
}
async function acordado() { try { luz = await navigator.wakeLock?.request("screen"); if (!T) { luz?.release(); luz = null; } } catch { luz = null; } }
function apito(hz, s) {
  if (!som) return;
  const o = som.createOscillator(), g = som.createGain();
  o.frequency.value = hz; g.gain.setValueAtTime(0.15, som.currentTime); g.gain.exponentialRampToValueAtTime(0.001, som.currentTime + s);
  o.connect(g).connect(som.destination); o.start(); o.stop(som.currentTime + s);
}
function passo(i, avanco = 0) {
  if (i >= T.passos.length) return acabar(true);
  T.i = Math.max(0, i);
  T.falta = T.passos[T.i].s * 1000 - avanco;
  T.fim = Date.now() + T.falta; T.dito = 0;
  const forte = T.passos[T.i].tipo === "trabalho";
  if (!T.parado) { apito(forte ? 880 : 440, 0.35); navigator.vibrate?.(forte ? 200 : 80); }
  desenharTempo();
}
function tique() {
  if (!T || T.parado) return;
  T.falta = T.fim - Date.now();
  // Se o ecrã esteve desligado, salta todos os passos que já passaram.
  if (T.falta <= 0) {
    let i = T.i + 1, atraso = -T.falta;
    while (i < T.passos.length && atraso >= T.passos[i].s * 1000) atraso -= T.passos[i++].s * 1000;
    return passo(i, atraso);
  }
  const s = Math.ceil(T.falta / 1000);
  if (s <= 3 && s !== T.dito) { T.dito = s; apito(600, 0.1); }
  numerosTempo();
}
function desenharTempo() {
  const p = T.passos[T.i], prox = T.passos.slice(T.i + 1).find(x => x.ex);
  const mostra = p.ex || prox?.ex, [nome, como, video, img] = EXERCICIOS[mostra];
  const cx = $("#temporizador");
  cx.className = p.tipo;
  cx.innerHTML = `<div class="tcima"><button class="icone" data-a="sair" aria-label="Sair do treino" title="Sair do treino">${ic("fechar")}</button><div class="barra"><i></i></div><span class="suave" id="resto"></span></div>
    <div class="tmeio">${video ? `<a class="tvideo" data-a="video" href="https://www.youtube.com/watch?v=${video}" target="_blank" rel="noopener" aria-label="Ver vídeo: ${nome}" title="Ver vídeo (o treino fica em pausa)">${img ? `<img src="imagens/${video}.jpg" alt="">` : ""}<span>${ic("play")}Ver vídeo</span></a>` : ""}
      <h1>${p.ex ? nome : ROTULO[p.tipo]}</h1><p>${p.ex ? como : `A seguir: ${nome}`}</p>
      <p class="suave">${p.ex ? (p.tipo === "trabalho" ? (prox ? `Depois: ${EXERCICIOS[prox.ex][0]}` : "É o último") : ROTULO[p.tipo]) : como}</p></div>
    <div class="conta" id="conta"></div>
    <div class="tbaixo"><button class="icone" data-a="tantes" aria-label="Anterior" title="Anterior">${ic("antes")}</button>
      <button class="icone principal" data-a="tpausa" aria-label="${T.parado ? "Continuar" : "Pausa"}" title="${T.parado ? "Continuar" : "Pausa"}">${ic(T.parado ? "play" : "pausa")}</button>
      <button class="icone" data-a="tdepois" aria-label="Saltar" title="Saltar">${ic("depois")}</button></div>`;
  numerosTempo();
}
function numerosTempo() {
  const s = Math.max(0, Math.ceil(T.falta / 1000)), resto = T.passos.slice(T.i + 1).reduce((a, x) => a + x.s, 0) + s, falta = Math.ceil(resto);
  $("#conta").textContent = s;
  $("#resto").textContent = `${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, "0")}`;
  $("#temporizador .barra i").style.width = `${100 - resto / T.total * 100}%`;
}
function acabar(feito) {
  const { d, n, curto } = T;
  clearInterval(T.ciclo); T = null;
  luz?.release(); luz = null;
  $("#temporizador").hidden = true;
  if (feito) { marcar("dias", d, { ex: n, feito: curto ? "curto" : "sim" }); avisar("Feito. Por hoje está ganho."); [523, 659, 784].forEach((h, i) => setTimeout(() => apito(h, 0.5), i * 180)); }
  desenhar();
}
function pausar() {
  T.parado = !T.parado;
  if (T.parado) T.falta = Math.max(0, T.fim - Date.now()); else T.fim = Date.now() + T.falta;
  desenharTempo();
}

/* ---------- Ações ---------- */
const ACOES = {
  ir: b => { location.hash = `dia/${b.d}`; },
  irc: b => { location.hash = `cozinha/${b.d}`; },
  treino: b => marcar("dias", b.d, { ex: +b.n }),
  comecar: b => { comecar(b.d, false); return true; },
  curto: b => { comecar(b.d, true); return true; },
  costas: b => { comecar(b.d, "costas"); return true; },
  feito: b => { marcar("dias", b.d, { ex: E.dias[b.d]?.ex || 0, feito: "sim" }); avisar("Feito. Por hoje está ganho."); },
  naodeu: b => { marcar("dias", b.d, { ex: E.dias[b.d]?.ex || 0, feito: "nao" }); },
  dificil: b => marcar("dias", b.d, { dificil: !dificil(b.d) }),
  desfazer: b => marcar("dias", b.d, { feito: "", dificil: false }),
  prato: b => marcar("dias", b.d, { ref: Object.assign({}, E.dias[b.d]?.ref, { [b.m]: b.id }) }),
  gosto: b => { marcar("gosto", b.k, { v: !!b.v, d: hoje() }); avisar(b.v ? "Fica no plano." : "Saiu do plano. Podes repor em Eu."); },
  naoprato: b => { marcar("naoPrato", b.id, { v: true }); avisar("Trocado. Podes repor em Eu."); },
  volta: b => marcar(b.p, b.k, { v: b.p === "gosto" }),
  cozinhar: b => {
    const c = cozinhaDe(Plano.bloco(b.d));
    const l = c[b.m].includes(b.id) ? c[b.m].filter(x => x !== b.id) : c[b.m].concat(b.id);
    if (!l.length) return avisar("Tem de ficar pelo menos um prato.");
    marcar("coz", b.b, { al: c.al, ja: c.ja, [b.m]: l });
  },
  vezes: b => marcar("opc", b.d, { v: +b.n }),
  compra: (b, el) => { marcar("compras", b.b, { [b.k]: el.checked }); return true; },
  semana: b => { mudarSemana(semana + +b.n); return true; },
  sair: () => { acabar(false); return true; },
  tpausa: () => { pausar(); return true; },
  // Só pausa depois de o browser abrir o vídeo, porque a pausa redesenha o ecrã.
  video: () => { setTimeout(() => { if (T && !T.parado) pausar(); }); return true; },
  tantes: () => { passo(T.i - 1); return true; },
  tdepois: () => { passo(T.i + 1); return true; },
  importar: () => { $("#ficheiro").click(); return true; },
  exportar: () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(E)], { type: "application/json" }));
    a.download = `${CHAVE}-${hoje()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return true;
  },
};

function atualizar() {
  const y = scrollY, foco = document.activeElement?.dataset ? Object.entries(document.activeElement.dataset) : [];
  desenhar();
  scrollTo(0, y);
  // Devolve o foco ao mesmo botão, para quem usa teclado.
  if (foco.length) [...document.querySelectorAll("[data-a]")].find(el => foco.every(([k, v]) => el.dataset[k] === v))?.focus({ preventScroll: true });
}
document.addEventListener("click", ev => {
  const el = ev.target.closest("[data-a]");
  if (!el || el.tagName === "FORM") return;
  if (!ACOES[el.dataset.a](el.dataset, el) && !el.dataset.a.startsWith("ir")) atualizar();
});
document.addEventListener("input", ev => { if (ev.target.id === "semana") mudarSemana(+ev.target.value); });
document.addEventListener("submit", ev => {
  ev.preventDefault();
  if (ev.target.dataset.f === "medidas") {
    const cm = parseFloat(ev.target.cm.value.replace(",", ".")), fl = parseInt(ev.target.fl.value, 10);
    if (!(cm >= 50 && cm <= 200) || !(fl >= 0 && fl <= 300)) return avisar("Escreve a cintura em cm e o número de flexões.");
    marcar("medidas", hoje(), { cintura: Math.round(cm * 10) / 10, flexoes: fl });
    atualizar(); return avisar("Medidas guardadas.");
  }
  if (ev.target.dataset.f === "perfil") {
    const x = lerPerfil(Object.fromEntries(new FormData(ev.target)));
    if (!x) return avisar("Vê os números: a altura é em cm e o peso que queres tem de ser menor do que o do início.");
    if (x.meta < pesoMinimo(x.altura)) return avisar(`Para a tua altura, a meta não deve ser menor do que ${pesoMinimo(x.altura)} kg.`);
    marcar("perfil", "eu", x); abertos.delete("perfil");
    atualizar(); return avisar("Dados guardados neste aparelho.");
  }
  const kg = parseFloat(ev.target.kg.value.replace(",", "."));
  if (!(kg >= 40 && kg <= 250)) return avisar("Escreve o peso em quilos, por exemplo 70,5.");
  marcar("pesos", hoje(), { v: Math.round(kg * 10) / 10 });
  atualizar(); avisar("Peso guardado.");
});
document.addEventListener("toggle", ev => {
  const k = ev.target.dataset?.k;
  if (!k) return;
  if (ev.target.open) { abertos.add(k); abertos.delete("f" + k.slice(1)); }
  else { abertos.delete(k); if (/^m\d/.test(k)) abertos.add("f" + k.slice(1)); }
}, true);

const EH = {
  perfil: lerPerfil,
  dias: x => ({ ex: [0, 1, 2].includes(x.ex) ? x.ex : 0, feito: ["sim", "curto", "nao"].includes(x.feito) ? x.feito : "", dificil: !!x.dificil, ref: x.ref && typeof x.ref === "object" ? x.ref : {} }),
  pesos: x => (x.v >= 40 && x.v <= 250 ? { v: +x.v } : null),
  medidas: x => (x.cintura >= 50 && x.cintura <= 200 && x.flexoes >= 0 && x.flexoes <= 300 ? { cintura: +x.cintura, flexoes: +x.flexoes } : null),
  gosto: x => ({ v: !!x.v, d: String(x.d || "") }), naoPrato: x => ({ v: !!x.v }),
  coz: x => ({ al: x.al, ja: x.ja }), compras: x => x, opc: x => ({ v: x.v === 1 ? 1 : 2 }),
};
document.addEventListener("change", async ev => {
  if (ev.target.id !== "ficheiro" || !ev.target.files[0]) return;
  try {
    const novo = JSON.parse(await ev.target.files[0].text());
    if (novo?.v !== 1 || novo.app !== CHAVE) throw 0;
    for (const parte of Object.keys(EH)) for (const [k, x] of Object.entries(novo[parte] || {})) {
      if (!x || typeof x !== "object" || k === "__proto__") continue;
      if (["dias", "pesos", "medidas", "opc"].includes(parte) && !/^\d{4}-\d\d-\d\d$/.test(k)) continue;
      const limpo = EH[parte](x), t = Number(x.t) || 0;
      if (limpo && t > (E[parte][k]?.t || 0)) E[parte][k] = Object.assign({}, limpo, { t }); // ganha o registo mais recente
    }
    guardar(); desenhar(); avisar("Registos juntos.");
  } catch { avisar("Esse ficheiro não é desta app."); }
});
document.addEventListener("keydown", ev => {
  if (T) {
    if (ev.key === "Escape") acabar(false);
    if (ev.key === " " && ev.target.tagName !== "BUTTON") { ev.preventDefault(); pausar(); }
    return;
  }
  if (ev.target.tagName === "INPUT" || ev.altKey || ev.ctrlKey || ev.metaKey) return;
  if (rota().ecra === "dia" && (ev.key === "ArrowLeft" || ev.key === "ArrowRight")) $(`[aria-label="Dia ${ev.key === "ArrowLeft" ? "anterior" : "seguinte"}"]`)?.click();
});
addEventListener("hashchange", () => { if (T) acabar(false); desenhar(); scrollTo(0, 0); });
// À meia-noite, ou ao voltar à app noutro dia, o dia anterior arquiva-se sozinho.
const virarDia = () => { if (!T && desenhado !== hoje()) desenhar(); };
setInterval(virarDia, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { virarDia(); if (T) acordado(); } });
// Outro separador da mesma app mudou os dados.
addEventListener("storage", ev => { if (ev.key === CHAVE && ev.newValue) { E = Object.assign(vazio(), JSON.parse(ev.newValue)); if (!T) atualizar(); } });

desenhar();
if ("serviceWorker" in navigator && isSecureContext && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
