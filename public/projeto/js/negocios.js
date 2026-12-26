/*
 * BRIEFING DE PROJETOS MOVE: tudo que muda fica neste arquivo.
 *
 * NEGOCIOS  = uma ficha por negócio (textos, cores do esboço e opções de resposta).
 * GERAL     = perguntas que valem para todos.
 * POR_TIPO  = o que muda em cada segmento.
 *
 * Para um negócio novo sem mexer em código, use a página /projeto/montar/.
 */

const CONTATO = { whatsapp: "559284135839", exibicao: "+55 92 8413-5839" };

/* Quanto um projeto como este vai custar. Aparece só para quem recebe o projeto sem custo (semCusto: true). */
const VALOR = "R$ 1.500";

const NEGOCIOS = {
  /* Versão geral: a primeira pergunta descobre o tipo do negócio. */
  geral: { tipo: "", chamada: "", nome: "", projeto: "o seu site", semCusto: false },

  leticia: {
    tipo: "saude",
    chamada: "Letícia",
    nome: "Dra. Letícia Sampaio",
    projeto: "um site com uma página para cada procedimento, pronta para ser encontrada no Google",
    semCusto: true,
    foto: "leticia-sampaio/foto.webp",
    arte: "curvas",
    paleta: "nude",
    opcoes: {
      itens: ["Preenchimento labial", "Toxina botulínica", "Perfiloplastia", "Preenchimento de olheiras"],
      gatilho: ["Uma foto em que não se reconheceu", "Um incômodo antigo com o rosto", "Um evento importante chegando", "Os primeiros sinais da idade", "Indicação de uma amiga", "Um resultado ruim em outro lugar"],
      trava: ["Medo de ficar artificial", "Medo da dor", "Preço", "Não saber em quem confiar", "Vergonha de perguntar", "Achar que ainda não precisa"],
      paleta: ["nude", "clara", "terrosa"]
    }
  },

  beatriz: {
    tipo: "moda",
    chamada: "Beatriz",
    nome: "",
    projeto: "o site da sua loja de moda praia",
    semCusto: true,
    arte: "ondas",
    paleta: "mar",
    opcoes: {
      itens: ["Biquínis", "Maiôs", "Saídas de praia", "Moda praia infantil", "Moda praia masculina", "Acessórios"],
      paleta: ["mar", "sol", "areia"]
    }
  },

  pipocaria: {
    tipo: "comida",
    chamada: "",
    nome: "",
    projeto: "um site imersivo para a sua pipocaria gourmet",
    semCusto: true,
    arte: "pipoca",
    paleta: "caramelo",
    opcoes: {
      itens: ["Pipocas doces", "Pipocas salgadas", "Caixas para presente", "Festas e eventos", "Combos"],
      gatilho: ["Filme ou série em casa", "Vontade de um doce no fim do dia", "Crianças pedindo", "Visita chegando", "Um presente ou lembrancinha", "Festa ou aniversário"],
      expansao: ["Vender mais no condomínio", "Chegar a outros condomínios e bairros", "Festas e eventos", "Presentes e empresas", "Um ponto físico"],
      paleta: ["caramelo", "cinema", "chocolate"],
      cena: ["O milho estourando", "O caramelo escorrendo", "Uma sessão de cinema", "Quero que a Move me surpreenda"]
    }
  }
};

/* Ponto de partida de cada tipo de negócio (usado pela versão geral e pela página montar). */
const TIPOS = {
  saude:    { rotulo: "Saúde e estética",       arte: "curvas", paleta: "clara",    paletas: ["clara", "nude", "terrosa"] },
  moda:     { rotulo: "Loja e moda",            arte: "ondas",  paleta: "areia",    paletas: ["areia", "mar", "sol"] },
  comida:   { rotulo: "Comida e bebida",        arte: "formas", paleta: "caramelo", paletas: ["caramelo", "cinema", "chocolate"] },
  servicos: { rotulo: "Serviços e consultoria", arte: "formas", paleta: "noite",    paletas: ["noite", "clara", "terrosa"] }
};

/* [fundo, texto, destaque, apoio] */
const PALETAS = {
  nude:      { nome: "Preto e nude",      cores: ["#1B1817", "#F6EDE5", "#D9B79C", "#3A302C"] },
  clara:     { nome: "Claro e sereno",    cores: ["#F5F2EC", "#26332F", "#7F9C8D", "#DFE5DC"] },
  terrosa:   { nome: "Terroso e quente",  cores: ["#F1E3D3", "#4A2A1C", "#B8623C", "#E2C6AA"] },
  mar:       { nome: "Mar aberto",        cores: ["#0E5C6B", "#F4FBF8", "#FFC58A", "#2B8C98"] },
  sol:       { nome: "Fim de tarde",      cores: ["#F2643D", "#FFF6E9", "#FFD166", "#D8452F"] },
  areia:     { nome: "Areia e linho",     cores: ["#F3E9DA", "#33405A", "#D98E63", "#E3D0B4"] },
  caramelo:  { nome: "Caramelo e creme",  cores: ["#FFF1D6", "#5A2A0C", "#D9791E", "#F6D08F"] },
  cinema:    { nome: "Sessão de cinema",  cores: ["#A31621", "#FFF4E0", "#FFC93C", "#7A0F18"] },
  chocolate: { nome: "Chocolate intenso", cores: ["#2E1710", "#FBEBD5", "#E8A24A", "#4F2B1E"] },
  noite:     { nome: "Azul profundo",     cores: ["#14213D", "#F4F1EA", "#E0B36A", "#26375F"] }
};

const ESTILOS = {
  elegante:  { nome: "Elegante",  nota: "Letra fina, muito respiro",      fonte: '"Cormorant Garamond", Georgia, serif', peso: 600, raio: "2px" },
  moderno:   { nome: "Moderno",   nota: "Limpo, direto, atual",           fonte: '"Outfit", system-ui, sans-serif',      peso: 600, raio: "12px" },
  divertido: { nome: "Divertido", nota: "Cheio de cor e movimento",       fonte: '"Baloo 2", "Outfit", sans-serif',      peso: 800, raio: "22px" },
  artesanal: { nome: "Artesanal", nota: "Com cara de feito à mão",        fonte: '"Caveat", cursive',                    peso: 700, raio: "18px 6px 18px 6px" }
};

/*
 * Formatos: texto, longo, uma (uma opção), varias, paleta, estilo.
 * t = pergunta   d = ajuda   r = nome curto que vai na mensagem
 * op = opções    max = limite de escolhas   outro = abre campo livre
 * obrig = precisa responder   audio = pode responder por áudio no WhatsApp
 *
 * As partes seguem o Método Move: a realidade do negócio (Diagnosticar), quem escolhe (Investigar),
 * o lugar que a marca quer ocupar (Definir percepção) e só então o site (Traduzir).
 * Em cada tipo: "opcoes" preenche as escolhas das perguntas gerais, "ajustes" troca os textos delas
 * e "negocio", "pessoas", "posicao" e "site" somam perguntas próprias àquela parte.
 */
const PARTES = [
  { id: "negocio",   nome: "Seu negócio" },
  { id: "pessoas",   nome: "Quem escolhe você" },
  { id: "posicao",   nome: "Seu posicionamento" },
  { id: "site",      nome: "Seu site" },
  { id: "visual",    nome: "Seu visual" },
  { id: "combinado", nome: "Nosso combinado" }
];

const PERGUNTA_TIPO = { id: "tipo", f: "uma", r: "Tipo", obrig: true, t: "Para começar: o que mais se parece com o seu negócio?", d: "As próximas perguntas mudam de acordo com a resposta.",
  op: Object.values(TIPOS).map(t => t.rotulo) };

const GERAL = {
  negocio: [
    { id: "nome", f: "texto", r: "Nome", obrig: true, t: "Como o nome do seu negócio deve aparecer no site?", d: "Escreva do jeitinho que você usa, com maiúsculas e tudo.", ph: "Nome do negócio" },
    { id: "historia", f: "longo", r: "História", audio: true, t: "Conte o seu negócio como você contaria para uma amiga.", d: "Como começou, o que você faz hoje e o que não pode se perder no caminho. Pode escrever como fala.", ph: "Tudo começou quando..." },
    { id: "momento", f: "uma", outro: true, r: "Momento", t: "Em que momento o negócio está?", op: ["Começando agora", "Já vende e quer crescer", "Está cheio e quer escolher melhor quem atende", "Mudando de fase ou de público"] },
    { id: "meta", f: "longo", r: "Meta de um ano", audio: true, t: "Daqui a um ano, o que faria você dizer que o site valeu a pena?", d: "Pense no que mudaria na sua rotina, nas vendas ou em quem chega até você.", ph: "Eu saberia que valeu a pena se..." },
    { id: "chegada", f: "varias", outro: true, r: "Como chegam hoje", t: "Como as pessoas chegam até você hoje?", op: ["Indicação", "Instagram", "Google", "WhatsApp ou grupos", "Passando na frente", "Anúncios"] },
    { id: "contatos", f: "uma", r: "Contatos por semana hoje", t: "E quantas procuram você por semana?", d: "Pode ser no olho. É o nosso ponto de partida para enxergar, lá na frente, o que o site mudou.",
      op: ["Até 5", "De 5 a 20", "De 20 a 50", "Mais de 50", "Não faço ideia"] }
  ],
  pessoas: [
    { id: "publico", f: "longo", r: "Público prioritário", audio: true, t: "Pense na pessoa que você mais gosta de atender. Quem é ela?", d: "A vida que leva, o que valoriza e por que é bom atender alguém assim. Se puder, pense em alguém de verdade.", ph: "É alguém que..." },
    { id: "gatilho", f: "varias", max: 3, outro: true, r: "O que faz procurar", t: "O que costuma estar acontecendo quando ela procura você?", d: "Escolha até três. É por esse momento que o site vai começar a conversa." },
    { id: "trava", f: "varias", max: 3, outro: true, r: "O que faz desistir", t: "E o que faz alguém quase fechar e desistir?", d: "Escolha até três. O site precisa responder a isso antes do primeiro contato." },
    { id: "concorrencia", f: "longo", r: "Com quem compara", t: "Quem ela compara com você antes de decidir?", d: "Pode ser outro negócio, uma solução caseira ou simplesmente deixar para depois. Se tiver o @, melhor ainda.", ph: "Ela costuma olhar também..." },
    { id: "elogio", f: "longo", r: "O que dizem de você", audio: true, t: "O que as pessoas dizem quando indicam ou elogiam você?", d: "Se lembrar das palavras exatas, use as palavras delas. Prints podem ir depois, no WhatsApp.", ph: "Sempre me dizem que..." }
  ],
  posicao: [
    { id: "diferencial", f: "longo", r: "Diferencial", audio: true, t: "O que você faz que quase ninguém do seu ramo faz?", d: "Um cuidado, uma etapa a mais, uma escolha que dá trabalho. Conte um exemplo real.", ph: "Eu faço questão de..." },
    { id: "hoje", f: "longo", r: "Percepção atual", t: "Hoje, quem vê o seu perfil de fora pensa o quê?", d: "E o que essa pessoa ainda não percebe, mas deveria?", ph: "Acham que eu sou... mas não sabem que..." },
    { id: "percepcao", f: "varias", max: 3, outro: true, r: "Percepção desejada", t: "O que a pessoa precisa sentir nos primeiros segundos do site?", d: "Escolha até três. Elas guiam os textos e o visual." },
    { id: "evitar", f: "varias", max: 3, outro: true, r: "Não quer parecer", t: "E o que você não quer parecer de jeito nenhum?", d: "Saber o limite ajuda tanto quanto saber o caminho." },
    { id: "preco", f: "uma", r: "Posição de preço", t: "Perto de quem faz algo parecido, o seu preço é...", d: "O site precisa fazer o preço parecer justo antes de a pessoa perguntar.",
      op: ["Mais acessível", "Parecido", "Mais alto, e vale", "Quero passar a cobrar mais", "Não sei comparar"] },
    { id: "voz", f: "varias", max: 2, outro: true, r: "Jeito de falar", t: "Se o site falasse com a sua voz, como ele falaria?", d: "Escolha até dois.",
      op: ["Próximo e informal", "Calmo e acolhedor", "Didático, explicando tudo", "Divertido", "Sofisticado e discreto", "Direto ao ponto"] }
  ],
  site: [
    { id: "acao", f: "uma", outro: true, r: "Ação principal", t: "Se a pessoa fizer uma coisa só no site, qual deve ser?", d: "É ela que vira o botão principal." },
    { id: "canais", f: "longo", r: "Contatos e endereços", t: "Quais contatos e links entram no site?", d: "WhatsApp que vai receber as mensagens, Instagram, endereço, horário e o domínio, se já tiver.", ph: "WhatsApp, @, endereço, horário..." }
  ],
  visual: [
    { id: "paleta", f: "paleta", r: "Cores", t: "Quais cores têm a cara do seu negócio?", d: "Toque para vestir o esboço. É um ponto de partida, a gente refina depois." },
    { id: "estilo", f: "estilo", r: "Estilo", t: "E qual jeito combina mais?", d: "Repare como o mesmo site muda de personalidade." },
    { id: "referencias", f: "longo", r: "Referências", t: "Tem algum site ou perfil que você acha lindo?", d: "Cole os links e diga o que chamou a sua atenção. Vale até de outro segmento.", ph: "@perfil ou link, e o que você gosta nele" },
    { id: "materiais", f: "varias", r: "Já tem pronto", t: "O que você já tem pronto?", d: "O que faltar, a gente conversa. Nada aqui impede de começar.",
      op: ["Logo", "Fotos profissionais", "Fotos boas de celular", "Vídeos", "Textos", "Depoimentos", "Domínio (o endereço do site)", "Ainda não tenho nada disso"] }
  ],
  combinado: [
    { id: "feedback", f: "uma", obrig: true, r: "Feedback inicial", t: "Quando o site ficar pronto, você nos conta o que achou?", d: "É assim que você retribui o projeto. Conte o que achou do resultado e do processo, com sinceridade.", dPago: "Pode ser curto, só precisa ser sincero.",
      op: ["Combinado, conto por escrito", "Combinado, prefiro gravar um áudio ou vídeo", "Quero conversar sobre isso antes"] },
    { id: "portfolio", f: "uma", obrig: true, r: "Portfólio", t: "Podemos mostrar o seu projeto no portfólio da Move?", d: "Mostraríamos o site, o nome do negócio e o que você contar no feedback.",
      op: ["Podem mostrar", "Podem, mas quero ver antes", "Quero conversar sobre isso antes"] },
    { id: "efeito", f: "uma", r: "Efeito a longo prazo", t: "E daqui a alguns meses, podemos perguntar o que mudou?", d: "Sem compromisso. A gente adoraria saber o efeito do site no seu dia a dia.",
      op: ["Podem me chamar", "Talvez, me perguntem na época", "Prefiro que não"] },
    { id: "extra", f: "longo", r: "Recado", audio: true, t: "Ficou alguma coisa que a gente precisa saber?", d: "Uma data importante, algo que você não quer de jeito nenhum, um sonho para o site.", ph: "Aqui vale tudo" }
  ]
};

const POR_TIPO = {
  saude: {
    opcoes: {
      gatilho: ["Um incômodo antigo", "Um sintoma novo", "Uma data importante chegando", "Indicação de alguém de confiança", "Uma experiência ruim em outro lugar"],
      trava: ["Medo da dor", "Preço", "Não saber em quem confiar", "Vergonha de perguntar", "Falta de tempo", "Achar que ainda não precisa"],
      percepcao: ["Confiança", "Naturalidade", "Acolhimento", "Sofisticação", "Segurança", "Leveza", "Autoridade", "Clareza"],
      evitar: ["Exagero", "Frieza", "Promoção o tempo todo", "Técnico demais", "Vaidade vazia", "Igual a todo mundo"],
      acao: ["Agendar uma avaliação", "Tirar dúvidas no WhatsApp", "Conhecer os procedimentos"]
    },
    ajustes: {
      diferencial: { t: "O que acontece no seu atendimento que quase ninguém faz?", d: "Na avaliação, durante o procedimento ou no acompanhamento depois. Conte um exemplo real." }
    },
    posicao: [
      { id: "limite", f: "longo", r: "Critério profissional", audio: true, t: "O que você se recusa a fazer, mesmo quando pedem?", d: "Dizer não mostra critério, e critério gera confiança. Conte uma vez em que isso aconteceu, sem citar nomes.", ph: "Quando alguém me pede..." },
      { id: "formacao", f: "longo", r: "Formação e registro", t: "Que formação e experiência sustentam o seu trabalho?", d: "Cursos, especializações, anos de prática e o seu registro (conselho, estado e número), para aparecer corretamente no site.", ph: "Formação, especializações e registro" }
    ],
    site: [
      { id: "itens", f: "varias", outro: true, r: "Páginas de serviço", t: "Quais procedimentos merecem uma página só deles?", d: "Cada um ganha uma página própria, feita para quem pesquisa exatamente aquilo." },
      { id: "prioridade", f: "uma", de: "itens", r: "Prioridade", t: "E qual deles você mais quer que cresça?", d: "Começamos por ele." },
      { id: "detalhe", f: "longo", r: "Procedimento prioritário", audio: true, t: "Explique esse procedimento como você explica no consultório.", d: "Para quem é, para quem não é, como acontece, quanto dura e os cuidados depois. Se quiser, grave um áudio para cada procedimento.", ph: "Eu começo explicando que..." },
      { id: "duvidas", f: "longo", r: "Dúvidas frequentes", audio: true, t: "O que mais perguntam antes de marcar?", d: "Escreva com as palavras que as pessoas usam. São as mesmas que elas digitam no Google.", ph: "Dói? Quanto tempo dura? Fica natural? ..." },
      { id: "avaliacao", f: "longo", r: "Primeiro atendimento", audio: true, t: "Como funciona o primeiro atendimento com você?", d: "Como a pessoa marca, quanto tempo dura, o que acontece e se a avaliação é cobrada.", ph: "A pessoa chama no WhatsApp e..." },
      { id: "valores", f: "uma", r: "Valores no site", t: "Como você quer tratar os valores no site?", op: ["Só no atendimento", "Explicar o que influencia o valor, sem números", "Mostrar a partir de quanto", "Quero a recomendação da Move"] },
      { id: "resultados", f: "uma", r: "Fotos de resultados", t: "Você tem fotos de resultados que podemos usar?", d: "Só usamos com autorização de quem aparece e dentro das regras do seu conselho.",
        op: ["Tenho, com autorização por escrito", "Tenho, mas falta a autorização", "Ainda não tenho", "Prefiro não mostrar resultados"] },
      { id: "google", f: "uma", r: "Google hoje", t: "Como você está no Google hoje?", d: "É por ele que muita gente vai chegar às páginas dos procedimentos.",
        op: ["Já apareço, com perfil atualizado", "Tenho perfil, mas está parado", "Ainda não tenho perfil", "Não sei dizer"] },
      { id: "anuncios", f: "uma", r: "Anúncios no Google", t: "Você pensa em anunciar essas páginas no Google?", d: "O anúncio é pago direto ao Google e não faz parte deste projeto. Saber disso muda o jeito de montar cada página.",
        op: ["Já anuncio", "Quero começar", "Prefiro só aparecer na busca", "Não sei a diferença, me expliquem"] },
      { id: "regiao", f: "texto", r: "Região atendida", t: "De quais bairros ou cidades vêm as pessoas que você atende?", d: "E de onde você gostaria que viessem mais.", ph: "Bairros e cidades" }
    ]
  },

  moda: {
    opcoes: {
      gatilho: ["Uma viagem marcada", "O calor chegando", "Um evento ou uma festa", "Vontade de se sentir bem com o corpo", "Um presente", "Renovar as peças antigas"],
      trava: ["Dúvida no tamanho", "Insegurança com o corpo", "Preço", "Medo de não poder trocar", "Frete ou prazo", "Não poder provar antes", "Ainda não conhecer a loja"],
      percepcao: ["Desejo", "Liberdade", "Alegria", "Autoestima", "Conforto", "Exclusividade", "Leveza", "Confiança"],
      evitar: ["Loja de atacado", "Vulgar", "Inacessível", "Só para um tipo de corpo", "Sem graça", "Igual às outras"],
      acao: ["Comprar uma peça", "Ver a coleção", "Pedir pelo WhatsApp", "Visitar a loja"]
    },
    ajustes: {
      diferencial: { t: "O que a sua peça tem que a da loja ao lado não tem?", d: "Tecido, caimento, estampa, atendimento, curadoria. Conte um exemplo real." }
    },
    posicao: [
      { id: "origem", f: "uma", outro: true, r: "Origem das peças", t: "De onde vêm as suas peças?", d: "Isso muda a história que o site vai contar.", op: ["Produção própria", "Escolho peças de outras marcas", "Um pouco dos dois"] },
      { id: "corpos", f: "longo", r: "Para quem veste bem", audio: true, t: "Quem se sente bem vestindo a sua loja?", d: "Os tamanhos que você tem, os modelos que dão mais sustentação e o que você costuma indicar para cada pessoa.", ph: "Quem veste 46 costuma amar..." },
      { id: "mundo", f: "uma", outro: true, r: "Universo da marca", t: "Se a sua marca fosse um lugar, qual seria?", d: "Desse lugar saem a luz, o ritmo e as cenas do site.", op: ["Praia vazia logo cedo", "Beach club no fim da tarde", "Piscina cheia de amigas", "Viagem dos sonhos", "Barco em mar aberto"] }
    ],
    site: [
      { id: "itens", f: "varias", outro: true, r: "O que vende", t: "O que não pode faltar na vitrine?", d: "Cada escolha vira uma seção do site." },
      { id: "campea", f: "longo", r: "Peça campeã", t: "Qual peça mais sai, e o que as pessoas falam dela?", d: "E qual você gostaria que saísse mais?", ph: "O modelo que mais vende é..." },
      { id: "venda", f: "uma", r: "Venda pelo site", t: "Como você imagina vender por ele?", d: "Se não souber, tudo bem. A gente recomenda o melhor caminho.",
        op: ["Catálogo, com o pedido chegando no WhatsApp", "Loja completa, com pagamento no site", "Vitrine que leva para a loja física", "Quero a recomendação da Move"] },
      { id: "onde", f: "varias", outro: true, r: "Onde vende hoje", t: "Onde você vende hoje?", op: ["Loja física", "Mais de uma loja física", "Instagram", "WhatsApp", "Marketplace", "Feiras e eventos"] },
      { id: "quantidade", f: "uma", r: "Peças no site", t: "Quantas peças entrariam no site para começar?", d: "Conte por modelo, sem contar cor e tamanho.", op: ["Até 20", "De 20 a 60", "De 60 a 150", "Mais de 150"] },
      { id: "duvidas", f: "longo", r: "Dúvidas frequentes", audio: true, t: "O que mais perguntam antes de comprar?", d: "Tamanho, tecido, transparência, bojo. O site pode responder antes de a pessoa precisar perguntar.", ph: "Esse modelo veste bem 44? ..." },
      { id: "politica", f: "longo", r: "Trocas e pagamento", t: "Como funcionam as trocas e o pagamento?", d: "Prazo de troca, formas de pagamento, parcelamento e desconto, se houver.", ph: "Troco em até..." },
      { id: "entrega", f: "varias", outro: true, r: "Entrega", t: "Como a peça chega até a pessoa?", op: ["Retirada na loja", "Entrega na cidade", "Correios ou transportadora", "Ainda não faço entregas"] },
      { id: "calendario", f: "texto", r: "Coleções e temporada", t: "Quando chega coleção nova e quando você mais vende?", d: "Para o site estar pronto na hora certa.", ph: "Meses de coleção e de pico" },
      { id: "cuidar", f: "uma", r: "Quem atualiza", t: "Quem vai colocar peças novas e tirar as esgotadas?", op: ["Eu", "Alguém da equipe", "Ainda não sei"] }
    ]
  },

  comida: {
    opcoes: {
      gatilho: ["Vontade de um mimo", "Fome na hora", "Visita chegando", "Um presente", "Festa ou evento", "Não querer cozinhar"],
      trava: ["Preço", "Não lembrar que existe", "Não saber os dias e horários", "Demora na resposta", "Entrega", "Achar que é igual às outras"],
      percepcao: ["Água na boca", "Diversão", "Afeto", "Nostalgia", "Capricho", "Surpresa", "Sofisticação", "Praticidade"],
      evitar: ["Industrializado", "Caro sem motivo", "Infantil demais", "Improvisado", "Sério demais", "Igual às outras"],
      acao: ["Fazer um pedido", "Montar a própria caixa", "Encomendar para uma festa", "Ver o cardápio"]
    },
    ajustes: {
      diferencial: { t: "O que a sua receita tem que a do mercado não tem?", d: "Ingrediente, ponto, tempo, cuidado na embalagem. Conte como você faz, sem entregar o segredo." }
    },
    posicao: [
      { id: "ocasiao", f: "longo", r: "Ocasião ideal", audio: true, t: "Descreva a cena perfeita de alguém comendo o que você faz.", d: "Onde a pessoa está, com quem, que horas são, o que está passando na TV. É essa cena que o site vai vender.", ph: "É sexta à noite e..." },
      { id: "mundo", f: "uma", outro: true, r: "Universo da marca", t: "Se a sua marca fosse um lugar, qual seria?", d: "Desse lugar saem a luz, o ritmo e os sons do site.", op: ["Um cinema antigo", "Uma feira de rua colorida", "Uma confeitaria francesa", "A cozinha da avó", "Um parque de diversões"] },
      { id: "expansao", f: "uma", outro: true, r: "Para onde crescer", t: "Para onde você quer que o negócio cresça?", d: "O site já nasce falando com esse próximo público.", op: ["Vender mais para quem já compra", "Chegar a outros bairros", "Festas e eventos", "Presentes e empresas", "Um ponto físico"] }
    ],
    site: [
      { id: "itens", f: "varias", outro: true, r: "O que vende", t: "O que entra no cardápio do site?", d: "Cada escolha vira uma seção." },
      { id: "cardapio", f: "longo", r: "Sabores e preços", audio: true, t: "Quais são os sabores, os tamanhos e os preços?", d: "Se já tiver um cardápio pronto, escreva só “mando a foto” e envie depois no WhatsApp.", ph: "Caramelo com flor de sal, P, M e G..." },
      { id: "estrela", f: "longo", r: "A estrela da casa", audio: true, t: "Qual é o sabor que faz a pessoa voltar?", d: "Descreva a primeira mordida: o cheiro, o som, a textura. É daqui que nasce a experiência do site.", ph: "Quando você abre a caixa..." },
      { id: "cena", f: "uma", outro: true, r: "Cena de abertura", t: "Se o site começasse com uma cena, qual seria?", d: "A primeira tela vai ter movimento de verdade.", op: ["O preparo de perto", "O produto pronto, em destaque", "As pessoas aproveitando", "Quero que a Move me surpreenda"] },
      { id: "compra", f: "varias", outro: true, r: "Como compram hoje", t: "Como as pessoas fazem o pedido hoje?", op: ["WhatsApp", "Pessoalmente", "Aplicativo de entrega", "Encomenda para festas", "Grupo do condomínio"] },
      { id: "horario", f: "longo", r: "Dias, entrega e pagamento", t: "Em quais dias e horários você atende, e como entrega?", d: "Inclua até onde você entrega, com quanto tempo de antecedência e as formas de pagamento.", ph: "Sexta a domingo, das 17h às 22h, entrego em..." },
      { id: "capacidade", f: "uma", r: "Capacidade por dia", t: "Quantos pedidos você consegue atender em um dia bom?", d: "Para o site trazer movimento no tamanho certo.", op: ["Até 10", "De 10 a 30", "De 30 a 60", "Mais de 60", "Ainda não sei"] },
      { id: "avisos", f: "varias", outro: true, r: "Ingredientes com aviso", t: "Algum destes ingredientes entra nas receitas?", d: "Quem tem alergia precisa saber antes de pedir.", op: ["Leite", "Amendoim", "Castanhas", "Glúten", "Soja", "Ovo", "Nenhum deles"] }
    ]
  },

  servicos: {
    opcoes: {
      gatilho: ["Um problema urgente", "Um projeto novo", "Uma experiência ruim com outra pessoa", "Indicação", "O negócio cresceu", "Falta de tempo para resolver"],
      trava: ["Preço", "Não entender o que está incluso", "Medo de não dar certo", "Falta de prazo claro", "Precisar convencer outra pessoa", "Achar que consegue fazer por conta própria"],
      percepcao: ["Confiança", "Clareza", "Proximidade", "Autoridade", "Agilidade", "Sofisticação", "Criatividade", "Segurança"],
      evitar: ["Amador", "Complicado", "Distante", "Vendedor demais", "Caro sem motivo", "Igual a todo mundo"],
      acao: ["Pedir um orçamento", "Agendar uma conversa", "Conhecer os serviços", "Chamar no WhatsApp"]
    },
    posicao: [
      { id: "limite", f: "longo", r: "Critério profissional", audio: true, t: "Que tipo de trabalho você recusa, e por quê?", d: "Dizer não mostra critério, e critério gera confiança.", ph: "Eu não aceito quando..." }
    ],
    site: [
      { id: "itens", f: "varias", outro: true, r: "Serviços", t: "Quais serviços entram no site?", d: "Cada um pode ganhar uma página própria." },
      { id: "prioridade", f: "uma", de: "itens", r: "Prioridade", t: "E qual deles você mais quer vender?", d: "Começamos por ele." },
      { id: "processo", f: "longo", r: "Como trabalha", audio: true, t: "Como é trabalhar com você, do primeiro contato à entrega?", d: "As etapas, os prazos e o que a pessoa recebe no final.", ph: "Primeiro a gente conversa, depois..." },
      { id: "duvidas", f: "longo", r: "Dúvidas frequentes", audio: true, t: "O que mais perguntam antes de contratar?", d: "Escreva com as palavras que as pessoas usam.", ph: "Quanto tempo leva? Como funciona o pagamento? ..." },
      { id: "caso", f: "longo", r: "Caso real", audio: true, t: "Conte um trabalho de que você se orgulha.", d: "Como a pessoa chegou, o que você fez e o que mudou para ela.", ph: "Uma vez, chegou alguém que..." },
      { id: "provas", f: "varias", outro: true, r: "Provas", t: "O que você já tem para mostrar o seu trabalho?", op: ["Fotos de trabalhos", "Depoimentos", "Clientes conhecidos", "Certificados", "Números e resultados", "Ainda não organizei"] },
      { id: "regiao", f: "texto", r: "Região atendida", t: "Onde você atende?", d: "Cidades, bairros ou só online.", ph: "Cidades, bairros ou online" }
    ]
  }
};
