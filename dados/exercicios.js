// Exercícios sem material: só parede, cadeira, sofá e um tapete ou toalha grossa. Sem saltos.
// chave: [nome, como se faz, id do vídeo no YouTube, tem imagem em imagens/<id>.jpg]
const EXERCICIOS = {
  // Pernas e glúteos, de pé ou com apoio
  agachamento: ["Agachamento", "Rabo para trás, como quem se senta. Desce só até onde for confortável.", "ajzahtQpPAg", 1],
  sumo: ["Agachamento de pernas abertas", "Pés afastados e virados para fora. Desce com o tronco direito, joelhos na direção dos pés.", "EYf4RiPl-OE", 1],
  passada: ["Passada atrás", "Um passo atrás, joelho a descer. Apoia a mão na parede se precisares. Alterna.", "xcQSR4h-SjA", 1],
  passadalateral: ["Passada para o lado", "Passo largo para o lado, dobra esse joelho e mantém a outra perna esticada. Alterna.", "z0zYuMPJS4g", 1],
  dobradica: ["Dobrar pela anca", "Joelhos soltos, rabo para trás, costas direitas. Sobe a apertar os glúteos. Dobra-te assim também quando pegas em pesos.", "LuHSgZEFQ0k", 1],
  kickback: ["Perna atrás em pé", "Mãos na parede, perna esticada para trás, sem arquear as costas. Troca de perna a meio.", "ey-ZCfnm4E0", 1],
  abducao: ["Perna ao lado em pé", "Mão numa cadeira, sobe a perna para o lado sem tombar o tronco. Troca a meio.", "9-XUx041ioE", 1],
  hipthrust: ["Elevação de anca no sofá", "Costas no sofá, pés no chão, sobe a anca e aperta os glúteos.", "GX3Dt-jO-PI", 1],
  paredesentar: ["Sentar na parede", "Costas na parede, desce como numa cadeira e fica. Quanto mais alto, mais fácil.", "p1KsWs_SNjg", 1],
  gemeos: ["Elevação de calcanhares", "Mão na parede, sobe na ponta dos pés, desce devagar.", "9kNX7HsfTfg", 1],
  // Braços, peito e costas
  parede: ["Flexão na parede", "Mãos na parede à altura do peito, aproxima e empurra.", "-eDl1dcGc8s", 1],
  flexao: ["Flexão inclinada", "Mãos numa bancada ou cadeira encostada à parede, corpo direito. Se custar muito, faz na parede.", "1cydXqE5Bro", 1],
  triceps: ["Flexão na parede, mãos juntas", "Mãos mais juntas do que os ombros, cotovelos perto do corpo.", "dBHE_IdCbeM", 1],
  toqueombro: ["Toque no ombro na parede", "Inclina-te com as mãos na parede. Leva uma mão ao ombro contrário sem rodar a anca. Alterna.", "1wY0EZIkJWQ", 1],
  omoplatas: ["Braços em Y, T e W", "Em pé, faz as três letras com os braços, devagar, a juntar as omoplatas.", "8dR0jM2ldB0", 1],
  anjoparede: ["Anjo na parede", "Costas e braços na parede, sobe e desce os braços sem descolar.", "5Dh0Juhj-o0", 1],
  // Barriga, de pé
  abdominal: ["Abdominal em pé", "Braços em cima. Sobe um joelho e puxa as mãos até ele, a encolher a barriga. Alterna, devagar.", "EPoGPz1URW4", 1],
  pranchaparede: ["Prancha na parede", "Antebraços na parede, empurra com força.", "u8UMUmQXxNA", 1],
  rotacao: ["Rotações de tronco", "Mãos no peito, bacia quieta, roda devagar e só até onde não doer.", "zVfrEmjNJLQ", 1],
  equilibrio: ["Joelho acima com equilíbrio", "Sobe um joelho, segura um segundo, troca.", "_JnnWRGY7kg", 1],
  // Cardio sem saltos
  polichinelo: ["Polichinelo sem salto", "Um pé para o lado de cada vez, braços acima.", "K8YKyoe_zo4", 1],
  cotovelo: ["Joelho ao cotovelo", "Em pé, cotovelo ao joelho contrário, alterna.", "2n2z4r3ZlQI", 1],
  lateral: ["Passo lateral com toque", "Passo largo para o lado, toca com o outro pé, braços a acompanhar.", "1ew43U1UMzM", 1],
  calcanhar: ["Calcanhar ao rabo", "Alterna os calcanhares, sem saltar, braços a puxar.", "sVs_w-iAS3A", 1],
  agachasoco: ["Agachamento com socos", "Agacha um pouco, sobe e dá dois socos em frente.", "BrVyPd4iRsc", 1],
  cordafalsa: ["Corda imaginária, sem saltar", "Roda os pulsos e levanta um calcanhar de cada vez.", "s21x8bkOz1o", 1],
  // Pilates, no chão
  ponte: ["Ponte de glúteos", "Deitada, joelhos dobrados. Sobe a anca a apertar os glúteos, desce devagar.", "Z-dSAVAkC-8", 1],
  birddog: ["Braço e perna contrários", "De gatas, estica um braço e a perna contrária. Costas quietas, como uma mesa. Alterna.", "S1MnVpY8KuE", 1],
  deadbug: ["Braço e perna, deitada", "De costas, braços e joelhos no ar. Baixa um braço e a perna contrária, com a lombar sempre no chão.", "uQfzuKBMJeE", 1],
  concha: ["Concha", "De lado, joelhos dobrados e pés juntos. Abre o joelho de cima sem rodar a anca. Troca a meio. No vídeo usam uma banda, tu fazes sem ela.", "02Q9OKAjGNA", 1],
  pernalado: ["Perna ao lado, deitada", "De lado, sobe a perna de cima esticada e desce devagar. Troca a meio.", "DA4FVJH2PnU", 1],
  pranchajoelhos: ["Prancha com joelhos no chão", "Antebraços e joelhos no chão, corpo direito. Respira. Pousa e volta sempre que precisares.", "mUdVjQatAbo", 1],
  pranchalado: ["Prancha de lado, com joelhos", "Antebraço e joelhos no chão, sobe a anca. Troca a meio.", "gnSzKBEoPGo", 1],
  // Costas, com calma
  bascula: ["Encostar a lombar ao chão", "Deitada, joelhos dobrados. Aperta a barriga e encosta a lombar ao chão, solta.", "44D6Xc2Fkek", 1],
  joelhopeito: ["Joelho ao peito", "Deitada, puxa um joelho ao peito com as mãos e fica. Troca a meio.", "1UVIT5G1R2k", 1],
  gatovaca: ["Gato e vaca", "De gatas, arredonda as costas e depois deixa-as descer, devagar.", "fRmgchMhvzU", 1],
  crianca: ["Postura da criança", "De joelhos, senta-te nos calcanhares e estica os braços à frente. Respira.", "rekW50NweqY", 1],
  // Leves
  ombros: ["Círculos de ombros", "Grandes e lentos, para trás.", "X7NtgY9kCCM", 1],
  bracos: ["Círculos de braços", "Pequenos, depois maiores.", "paAbNYEs3us", 1],
  anca: ["Círculos de anca", "Mãos na cintura, muda de sentido a meio.", "s-HV5tVA5n4", 1],
  agachalento: ["Meio agachamento lento", "Só até meio, a respirar.", "0YAFlev6AYg", 1],
  torax: ["Rotação de tronco sentada", "Sentada, roda devagar para cada lado.", "fBQ1nMmf3b0", 1],
  flexor: ["Alongar a frente da anca", "Um pé atrás, bacia para a frente. Troca a meio.", "IIxWwh0nmAE", 1],
  figura4: ["Figura 4 sentada", "Tornozelo sobre o joelho, inclina-te à frente. Troca a meio.", "mIvZ8McHraY", 1],
  gemeosalongar: ["Alongar os gémeos", "Mãos na parede, calcanhar de trás no chão. Troca a meio.", "ltH2dnWUnPY", 1],
  posterior: ["Alongar atrás da coxa", "Calcanhar à frente, inclina-te com as costas direitas. Troca a meio.", "T_l0AyZywjU", 1],
  peito: ["Alongar o peito na porta", "Antebraços nos dois lados da porta, à altura dos ombros. Dá um passo em frente e fica.", "B9uY01NoqBg", 1],
  gato: ["Gato em pé", "Mãos na mesa, arredonda e estica as costas.", "hUJb5DfomX4", 1],
  pescoco: ["Pescoço", "Orelha ao ombro, devagar, sem forçar.", "A9S943jMPkg", 1],
  tornozelos: ["Tornozelos", "Mão na parede, roda cada pé.", "uGFIUlF88PA", 1],
  respirar: ["Respirar fundo", "Inspira 4 segundos, expira 6.", "sru3edbLiNQ", 1],
};

// Os que se fazem no chão: num treino ficam todos seguidos, no fim.
const CHAO = ["ponte", "birddog", "deadbug", "concha", "pernalado", "pranchajoelhos", "pranchalado"];

const GRUPOS = {
  pernas: ["agachamento", "hipthrust", "abducao", "sumo", "dobradica", "passada", "kickback", "paredesentar", "passadalateral", "gemeos"],
  tronco: ["parede", "omoplatas", "flexao", "anjoparede", "toqueombro", "triceps", "pranchaparede", "abdominal"],
  corpo: ["agachamento", "flexao", "hipthrust", "omoplatas", "sumo", "toqueombro", "dobradica", "abdominal"],
  centro: ["pranchaparede", "rotacao", "equilibrio", "toqueombro", "abdominal"],
  cardio: ["polichinelo", "agachasoco", "lateral", "cotovelo", "cordafalsa", "calcanhar"],
  pilates: CHAO,
  aquecer: ["ombros", "lateral", "anca", "agachalento", "gato", "bracos"],
  acalmar: ["gemeosalongar", "posterior", "peito", "respirar", "flexor", "ombros"],
  mobilidade: ["ombros", "torax", "anca", "gato", "equilibrio", "tornozelos", "agachalento", "bracos", "omoplatas", "respirar"],
  alongar: ["gemeosalongar", "posterior", "flexor", "peito", "figura4", "gato", "pescoco", "torax", "ombros", "respirar"],
  costas: ["respirar", "bascula", "joelhopeito", "ponte", "gatovaca", "birddog", "crianca", "flexor", "omoplatas", "respirar"],
};

// Índice 0 = segunda-feira
const FOCOS = [
  { nome: "Pernas e glúteos", grupo: "pernas" },
  { nome: "Cardio", grupo: "cardio" },
  { nome: "Dia leve", grupo: null },
  { nome: "Braços, peito e costas", grupo: "tronco" },
  { nome: "Cardio e barriga", grupo: "centro" },
  { nome: "Corpo inteiro", grupo: "corpo" },
  { nome: "Dia leve", grupo: null },
];

// Por mês: bloco principal, em segundos, e aquecimento/calma. Cresce devagar, de 10 para 30 min no total.
// Sem pesos, o exercício fica mais difícil pela lentidão, pelas pausas e pela posição.
const MESES_TREINO = [
  { fase: 0, principal: 360, leve: 360, ponta: 120, carga: "Só o peso do corpo. Aprende o movimento, sem pressa." },
  { fase: 1, principal: 420, leve: 210, ponta: 120, carga: "Desce em 2 segundos." },
  { fase: 1, principal: 630, leve: 420, ponta: 120, carga: "Desce em 3 segundos, sobe em 1." },
  { fase: 1, principal: 630, leve: 420, ponta: 120, carga: "Pára 1 segundo no ponto mais difícil." },
  { fase: 2, principal: 720, leve: 540, ponta: 120, carga: "Flexões inclinadas com as mãos numa bancada, se na parede já for fácil." },
  { fase: 2, principal: 720, leve: 540, ponta: 120, carga: "Pára 2 segundos no ponto mais difícil." },
  { fase: 2, principal: 900, leve: 720, ponta: 180, carga: "Desce um pouco mais do que no mês passado, sem dor." },
  { fase: 2, principal: 900, leve: 720, ponta: 180, carga: "Flexões inclinadas com as mãos numa cadeira encostada à parede." },
  { fase: 2, principal: 1080, leve: 900, ponta: 180, carga: "Movimento e meio: desce, sobe até meio, desce outra vez e sobe." },
  { fase: 2, principal: 1080, leve: 900, ponta: 180, carga: "Nas elevações de anca, sobe com as duas pernas e desce só com uma, se as costas não se queixarem." },
  { fase: 2, principal: 1260, leve: 1080, ponta: 180, carga: "Desce em 4 segundos e pára 1." },
  { fase: 2, principal: 1260, leve: 1080, ponta: 180, carga: "Junta o que aprendeste: devagar, fundo e com pausa." },
];

// Cada fase tem a mesma proporção trabalho/pausa nas 3 opções: é isso que as torna equivalentes.
// bloco = segundos seguidos antes de 1 min para beber água (múltiplo comum dos três ritmos).
const FASES = [
  { bloco: 360, esforco: "5 em 10: falas sem dificuldade", tabata: [20, 20], forca: [30, 30], pilates: [45, 45] },
  { bloco: 210, esforco: "6 em 10: falas com frases curtas", tabata: [20, 15], forca: [40, 30], pilates: [60, 45] },
  { bloco: 360, esforco: "7 em 10: custa falar, mas ainda controlas", tabata: [20, 10], forca: [40, 20], pilates: [60, 30] },
];
