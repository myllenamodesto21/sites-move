/*
 * BRIEFING DE PROJETOS MOVE: as perguntas e os textos que mudam ficam neste arquivo.
 *
 * GERAL     = perguntas que valem para todos.
 * POR_TIPO  = o que muda em cada segmento.
 *
 * A ficha de cada negócio (nome, opções próprias, presente ou não) NÃO fica aqui, porque este
 * arquivo é público: ela é criada em /gestao/ e só abre pelo link daquele negócio.
 */

const CONTATO = { whatsapp: "559284135839", exibicao: "+55 92 8413-5839" };

/* Quanto um projeto como este vai custar. Aparece só para quem recebe o projeto sem custo (semCusto: true). */
const VALOR = "R$ 1.500";

/* Ponto de partida de cada tipo de negócio (usado pelo formulário e pela gestão). */
const TIPOS = {
  saude:    { rotulo: "Saúde e estética",       arte: "curvas", paleta: "clara" },
  moda:     { rotulo: "Loja e moda",            arte: "ondas",  paleta: "areia" },
  comida:   { rotulo: "Comida e bebida",        arte: "formas", paleta: "caramelo" },
  servicos: { rotulo: "Serviços e consultoria", arte: "formas", paleta: "noite" }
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

/*
 * Só entra aqui o que a pessoa sabe responder sobre o próprio negócio. Posicionamento, tom de voz,
 * cores, estilo e cena de abertura são trabalho da Move, a partir das respostas.
 *
 * Formatos: texto, longo, uma (uma opção), varias, info (só explica, não conta como pergunta).
 * t = pergunta   d = ajuda   r = nome curto que aparece na gestão   ph = exemplo no campo
 * op = opções    max = limite de escolhas   outro = abre campo livre (ol = texto desse campo)
 * obrig = precisa responder   audio = pode responder por áudio no WhatsApp   nota = aviso em destaque
 * de = as opções vêm das escolhas de outra pergunta   arte = só para fichas com esse desenho ("!x" = as outras)
 *
 * Em cada tipo, "ajustes" troca os textos de uma pergunta geral e "site" soma as perguntas próprias.
 */
const PARTES = [
  { id: "negocio",   nome: "O negócio" },
  { id: "posicao",   nome: "Posicionamento" },
  { id: "site",      nome: "O site" },
  { id: "combinado", nome: "Nosso combinado" }
];

const PERGUNTA_TIPO = { id: "tipo", f: "uma", r: "Tipo", obrig: true, t: "Para começar: o que mais se parece com o seu negócio?", d: "As próximas perguntas mudam de acordo com a resposta.",
  op: Object.values(TIPOS).map(t => t.rotulo) };

const GERAL = {
  negocio: [
    { id: "nome", f: "texto", r: "Nome", obrig: true, t: "Qual é o nome do negócio, do jeito que deve aparecer no site?", ph: "Nome do negócio" },
    { id: "oferta", f: "longo", r: "O que faz e há quanto tempo", audio: true, t: "O que você vende ou faz, e há quanto tempo?", ph: "Eu faço..." },
    { id: "whatsapp", f: "texto", tel: true, r: "WhatsApp do site", t: "Qual WhatsApp vai receber os contatos do site?", d: "Os botões do site vão abrir uma conversa direto nesse número.", ph: "(00) 00000-0000" },
    { id: "onde", f: "varias", outro: true, ol: "Quais cidades ou bairros?", r: "Onde atende", t: "Onde você atende?", op: ["Em um local físico", "Online", "Com entrega", "Vou até o cliente"] },
    { id: "chegada", f: "varias", outro: true, r: "Como chegam hoje", t: "Como os clientes chegam até você hoje?", op: ["Indicação", "Instagram", "Google", "WhatsApp ou grupos", "Passando na frente", "Anúncios"] },
    { id: "contatos", f: "uma", r: "Procura por semana", t: "Quantas pessoas procuram você por semana, mais ou menos?", op: ["Até 5", "De 5 a 20", "De 20 a 50", "Mais de 50", "Não sei dizer"] }
  ],
  posicao: [
    { id: "definicao", f: "longo", r: "Como define o negócio", audio: true, nota: "É a partir daqui que vamos construir a sua camada de autoridade e posicionamento.", t: "Fale sobre o seu negócio: como você o define?", d: "Do seu jeito, como você contaria em uma conversa.", ph: "O meu negócio é..." },
    { id: "experiencia", f: "longo", r: "Experiência que quer passar", audio: true, t: "Que tipo de experiência você mais quer passar para o cliente?", ph: "Quero que a pessoa..." }
  ],
  site: [
    { id: "canais", f: "longo", r: "Instagram, endereço e horários", t: "Qual Instagram, endereço e horários entram no site?", d: "Se não tiver endereço aberto ao público, é só pular essa parte.", ph: "@perfil, endereço, dias e horários" },
    { id: "materiais", f: "varias", outro: true, r: "Já tem pronto", t: "O que você já tem pronto?", d: "O que faltar não impede de começar.", op: ["Logo", "Cores da marca", "Fotos", "Vídeos", "Textos", "Depoimentos", "Ainda não tenho nada disso"] },
    { id: "dominio", f: "info", t: "O seu site vai precisar de um domínio.", d: "Aqui não precisa responder nada, é só para você saber como funciona.",
      pontos: [
        ["O que é", "É o endereço do seu site, como seunegocio.com.br."],
        ["Quanto custa", "Cerca de R$ 40 por ano, pagos direto a quem faz o registro."],
        ["Onde ver", "Indicamos o Registro.br. Lá você vê se o nome está livre e registra com o seu CPF ou CNPJ."]
      ], link: ["Abrir o Registro.br", "https://registro.br/"] }
  ],
  combinado: [
    { id: "feedback", f: "uma", obrig: true, r: "Feedback inicial", t: "Quando o site ficar pronto, você nos conta o que achou?", d: "É assim que você retribui o projeto. Conte o que achou do resultado e do processo, com sinceridade.", dPago: "Pode ser curto, só precisa ser sincero.",
      op: ["Combinado, conto por escrito", "Combinado, prefiro gravar um áudio ou vídeo", "Quero conversar sobre isso antes"] },
    { id: "portfolio", f: "uma", obrig: true, r: "Portfólio", t: "Podemos mostrar o projeto no portfólio da Move?", d: "Mostraríamos o site, o nome do negócio e o que você contar no feedback.",
      op: ["Podem mostrar", "Podem, mas quero ver antes", "Quero conversar sobre isso antes"] },
    { id: "efeito", f: "uma", r: "Efeito a longo prazo", t: "Podemos perguntar, daqui a alguns meses, o que mudou?", d: "A gente adoraria saber o efeito do site no seu dia a dia.",
      op: ["Podem me chamar", "Talvez, me perguntem na época", "Prefiro que não"] }
  ]
};

const POR_TIPO = {
  saude: {
    site: [
      { id: "itens", f: "varias", outro: true, r: "Procedimentos no site", t: "Quais procedimentos você faz e quer mostrar no site?" },
      { id: "prioridade", f: "varias", max: 3, de: "itens", r: "Mais importantes agora", t: "Quais são os três mais importantes para você vender agora?" },
      { id: "jeito", f: "longo", r: "Jeito de atender", audio: true, t: "Nesses três procedimentos, o que você faz do seu jeito, da avaliação ao acompanhamento?", d: "A parte técnica a gente pesquisa. Aqui queremos o que só você pode contar.", ph: "Antes de indicar, eu sempre..." },
      { id: "consulta", f: "longo", r: "Primeira consulta", audio: true, t: "Como funciona a primeira consulta, e ela é cobrada?", ph: "A pessoa marca e..." },
      { id: "duvidas", f: "longo", r: "Dúvidas frequentes", audio: true, t: "O que mais perguntam antes de marcar?", d: "Use as palavras das pessoas. São as mesmas que elas digitam no Google.", ph: "Dói? Quanto tempo dura? ..." },
      { id: "formacao", f: "longo", r: "Formação e registro", t: "Qual é a sua formação e o seu registro profissional?", ph: "Formação, especializações, conselho, estado e número" },
      { id: "resultados", f: "uma", r: "Fotos de resultados", t: "Você tem fotos de resultados com autorização de quem aparece?", op: ["Tenho, com autorização por escrito", "Tenho, mas falta a autorização", "Ainda não tenho", "Prefiro não mostrar resultados"] },
      { id: "google", f: "uma", r: "Google hoje", t: "Você já tem perfil no Google ou faz anúncios por lá?", op: ["Tenho perfil e faço anúncios", "Só tenho o perfil", "Só faço anúncios", "Ainda não tenho nenhum dos dois", "Não sei dizer"] }
    ]
  },

  moda: {
    ajustes: {
      onde: { r: "Loja", t: "A loja é física, online ou as duas coisas?", d: "Se for física, conte quantas são e onde ficam.", op: ["Loja física", "Mais de uma loja física", "Online"], ol: "Quantas lojas e onde ficam?" }
    },
    site: [
      { id: "origem", f: "uma", r: "Origem das peças", t: "As peças são de produção própria, de outras marcas ou as duas coisas?", op: ["Produção própria", "De outras marcas", "As duas coisas"] },
      { id: "itens", f: "varias", outro: true, r: "Categorias", t: "Quais categorias você vende?" },
      { id: "tamanhos", f: "texto", r: "Tamanhos", t: "E em quais tamanhos?", ph: "Do P ao GG, do 36 ao 46..." },
      { id: "campeas", f: "longo", r: "Mais vendidas e preços", t: "Quais são as peças mais vendidas e a faixa de preço?", ph: "As que mais saem e os preços" },
      { id: "cadastro", f: "info", t: "Como as peças entram no site.", d: "Aqui não precisa responder nada.",
        pontos: [
          ["A Move", "Colocamos 5 peças de cada categoria para criar as capas e os banners."],
          ["Você", "O cadastro das outras peças e as atualizações ficam com você."]
        ] },
      { id: "pagamento", f: "uma", r: "Como quer vender", t: "Você quer receber o pagamento no site ou fechar o pedido pelo WhatsApp?", op: ["Receber o pagamento no site", "Fechar o pedido pelo WhatsApp", "Ainda não sei"] },
      { id: "politica", f: "longo", r: "Entrega, troca e pagamento", t: "Como funcionam entrega, troca e formas de pagamento?", ph: "Entrego em... Troco em até... Aceito..." }
    ]
  },

  comida: {
    site: [
      { id: "cardapio", f: "longo", r: "Sabores, tamanhos e preços", audio: true, t: "Quais são os sabores, tamanhos e preços?", d: "Se já tiver um cardápio pronto, escreva “mando a foto” e envie depois no WhatsApp.", ph: "Sabor, tamanho e preço" },
      { id: "vendem", f: "texto", r: "Mais vendidos", t: "Quais sabores vendem mais?", ph: "Os que mais saem" },
      { id: "compra", f: "varias", outro: true, r: "Como pedem hoje", t: "Como as pessoas fazem o pedido hoje?", op: ["WhatsApp", "Pessoalmente", "Aplicativo de entrega", "Grupo do condomínio"] },
      { id: "horario", f: "longo", r: "Dias, horários e entrega", t: "Em quais dias e horários você atende, e até onde entrega?", ph: "Sexta a domingo, das... Entrego em..." },
      { id: "pagamento", f: "longo", r: "Pagamento e prazo", t: "Quais são as formas de pagamento e o prazo de cada pedido?", ph: "Pix, cartão... Fica pronto em..." },
      { id: "encomendas", f: "varias", outro: true, r: "Encomendas", t: "Você aceita encomendas para festas, presentes ou empresas?", op: ["Festas", "Presentes", "Empresas", "Ainda não aceito"] },
      { id: "avisos", f: "varias", outro: true, r: "Alergias", t: "Quais ingredientes podem causar alergia?", d: "Marque o que entra nas receitas.", op: ["Leite", "Amendoim", "Castanhas", "Glúten", "Soja", "Ovo", "Nenhum deles"] },
      { id: "calda", arte: "pipoca", f: "longo", r: "Calda extra", t: "Você já vende calda extra?", d: "É um adicional simples, que aumenta o valor de cada pedido. Quais sabores e preços você ofereceria?", ph: "Sabores e preços" },
      { id: "adicional", arte: "!pipoca", f: "longo", r: "Adicionais", t: "Você já vende algum adicional?", d: "Um extra simples aumenta o valor de cada pedido. Quais opções e preços você ofereceria?", ph: "Cobertura, porção extra, bebida..." }
    ]
  },

  servicos: {
    site: [
      { id: "itens", f: "varias", outro: true, r: "Serviços no site", t: "Quais serviços você faz e quer mostrar no site?" },
      { id: "prioridade", f: "varias", max: 3, de: "itens", r: "Mais importantes agora", t: "Quais são os três mais importantes para você vender agora?" },
      { id: "processo", f: "longo", r: "Como trabalha", audio: true, t: "Como é trabalhar com você, do primeiro contato à entrega?", d: "As etapas, os prazos e o que a pessoa recebe no final.", ph: "Primeiro a gente conversa, depois..." },
      { id: "duvidas", f: "longo", r: "Dúvidas frequentes", audio: true, t: "O que mais perguntam antes de contratar?", ph: "Quanto tempo leva? Como funciona o pagamento? ..." },
      { id: "provas", f: "varias", outro: true, r: "Provas", t: "O que você já tem para mostrar o seu trabalho?", op: ["Fotos de trabalhos", "Depoimentos", "Clientes conhecidos", "Certificados", "Ainda não organizei"] }
    ]
  }
};
