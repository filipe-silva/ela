// Calorias por dia e o que esperar ao fim de x semanas. São estimativas, não promessas.
const Evolucao = (() => {
  const ATIVIDADE = 1.4, CORTE = 400, MINIMO = 1350, MAXIMO = 2200, KCAL_POR_KG = 7700;
  // Gasto diário por Mifflin-St Jeor, para mulher. Quanto mais leve estás, menos gastas.
  const gasto = (kg, eu) => ATIVIDADE * (10 * kg + 6.25 * eu.altura - 5 * eu.idade - 161);
  // O que comer por dia: um corte moderado até à meta, e depois o suficiente para manter.
  const alvo = (kg, eu) => {
    const k = gasto(kg, eu) - (kg > eu.meta ? CORTE : 0);
    return Math.max(MINIMO, Math.min(MAXIMO, Math.round(k / 50) * 50));
  };
  function perda(semanas, inicio, eu) {
    let kg = inicio;
    for (let d = 0; d < Math.round(semanas * 7) && kg > eu.meta; d++) kg -= Math.max(0, gasto(kg, eu) - alvo(kg, eu)) / KCAL_POR_KG;
    return inicio - kg;
  }
  // Seguir o plano quase sempre dá a perda toda; falhar cerca de um terço dá 65%.
  const previsao = (semanas, inicio, eu) => {
    const p = perda(semanas, inicio, eu);
    return { muito: p, pouco: p * 0.65 };
  };
  return { alvo, previsao, fase: s => FASES_CORPO.find(f => s <= f.ate) };
})();

// ate = última semana da fase
const FASES_CORPO = [
  { ate: 2, nome: "Arranque",
    aparencia: "Ao espelho, quase nada. Podes sentir a barriga menos inchada.",
    fisico: "Músculos doridos um ou dois dias depois de treinar. É normal e passa. O que ganhas aqui é o hábito." },
  { ate: 4, nome: "Primeiros sinais",
    aparencia: "As calças começam a ficar mais soltas. Os outros ainda não reparam.",
    fisico: "Os agachamentos já saem mais direitos e subir escadas custa menos." },
  { ate: 8, nome: "Mais força",
    aparencia: "Vês diferença na cintura se comparares com a foto do primeiro dia.",
    fisico: "Glúteos e barriga mais fortes, que é o que ajuda a aliviar as costas quando pegas em pesos." },
  { ate: 13, nome: "Já se nota",
    aparencia: "Cintura mais marcada e pernas mais firmes. Quem não te vê há meses pode reparar.",
    fisico: "Aguentas 17 minutos e a postura melhora." },
  { ate: 20, nome: "Muda a roupa",
    aparencia: "Provavelmente um número abaixo. Glúteos e coxas com mais forma.",
    fisico: "Chegas ao fim do dia de trabalho menos cansada. As flexões na parede já são fáceis." },
  { ate: 30, nome: "Outra silhueta",
    aparencia: "Braços e ombros mais firmes, cintura mais fina. A gordura das ancas e da barriga costuma ser a última a sair.",
    fisico: "Passas dos 20 minutos. A perda de peso abranda e é normal, porque gastas menos." },
  { ate: 40, nome: "Mais tonificada",
    aparencia: "Pernas e glúteos firmes, braços definidos.",
    fisico: "Flexões com as mãos numa cadeira. Fazes coisas que em janeiro pareciam impossíveis." },
  { ate: 52, nome: "Forte e em forma",
    aparencia: "Um corpo mais firme da cabeça aos pés. Quanto se nota depende de onde partiste.",
    fisico: "30 minutos de treino com controlo. Tens a base para o ano seguinte." },
];
