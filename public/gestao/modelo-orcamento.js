/*
 * Orçamento: os campos do editor e o texto de partida de cada orçamento novo.
 *
 * Tipos de campo: linha, texto, lista (um item por linha) e itens (blocos com campos próprios).
 * *asteriscos* num título viram destaque. Seção sem itens não aparece para o cliente.
 * Os nomes dos campos são os mesmos que public/orcamento/orcamento.js lê.
 */
const SECOES_ORCAMENTO = [
  { nome: "Capa", campos: [
    { id: "servico", tipo: "linha", rotulo: "Serviço", dica: "Ex.: Site com páginas de captura" },
    { id: "capaTitulo", tipo: "texto", rotulo: "Título", dica: "*Asteriscos* destacam um trecho." },
    { id: "capaTexto", tipo: "texto", rotulo: "Apresentação" },
    { id: "destaques", tipo: "lista", rotulo: "Destaques", dica: "Um por linha. Aparecem como etiquetas." }
  ] },
  { nome: "Investimento e condições", campos: [
    { id: "valor", tipo: "linha", rotulo: "Valor", dica: "Só o número, como 1.800, ou um texto, como Sem custo." },
    { id: "valorNota", tipo: "linha", rotulo: "O que o valor cobre" },
    { id: "condicoes", tipo: "itens", rotulo: "Condições", novo: "Adicionar condição", campos: [["nome", "linha", "Nome"], ["texto", "texto", "Texto"]] }
  ] },
  { nome: "Leitura do negócio", nota: "O que você observou e o que ainda é hipótese. É a parte que mostra que a proposta foi feita para a pessoa.", campos: [
    { id: "leituraTitulo", tipo: "linha", rotulo: "Título" },
    { id: "leituraIntro", tipo: "texto", rotulo: "Introdução" },
    { id: "leitura", tipo: "itens", rotulo: "Leituras", novo: "Adicionar leitura", campos: [["tipo", ["Observado", "Hipótese"], "Tipo"], ["titulo", "linha", "Título"], ["texto", "texto", "Texto"]] }
  ] },
  { nome: "O caminho do cliente", campos: [
    { id: "caminhoTitulo", tipo: "linha", rotulo: "Título" },
    { id: "caminhoIntro", tipo: "texto", rotulo: "Introdução" },
    { id: "caminho", tipo: "itens", rotulo: "Passos", novo: "Adicionar passo", campos: [["nome", "linha", "Nome"], ["onde", "linha", "Onde acontece"], ["texto", "texto", "Texto"]] }
  ] },
  { nome: "O que entregamos", campos: [
    { id: "entregasTitulo", tipo: "linha", rotulo: "Título" },
    { id: "entregasIntro", tipo: "texto", rotulo: "Introdução" },
    { id: "siteTitulo", tipo: "linha", rotulo: "Título do site" },
    { id: "siteTexto", tipo: "texto", rotulo: "Texto do site" },
    { id: "blocos", tipo: "itens", rotulo: "O que o site tem", novo: "Adicionar bloco", campos: [["titulo", "linha", "Título"], ["texto", "texto", "Texto"]] },
    { id: "paginas", tipo: "itens", rotulo: "Mapa das páginas", novo: "Adicionar página", campos: [["nome", "linha", "Página"], ["tipo", "linha", "Para que serve"]] },
    { id: "entregas", tipo: "itens", rotulo: "Outras entregas", novo: "Adicionar entrega", campos: [["canal", "linha", "Canal"], ["titulo", "linha", "Título"], ["texto", "texto", "Por que importa"], ["lista", "lista", "O que inclui (um por linha)"]] }
  ] },
  { nome: "Etapas", campos: [
    { id: "etapasTitulo", tipo: "linha", rotulo: "Título" },
    { id: "etapas", tipo: "itens", rotulo: "Etapas", novo: "Adicionar etapa", campos: [["nome", "linha", "Nome"], ["texto", "texto", "Texto"]] }
  ] },
  { nome: "Quem faz o quê", campos: [
    { id: "fazMove", tipo: "lista", rotulo: "A Move", dica: "Um por linha." },
    { id: "fazCliente", tipo: "lista", rotulo: "O cliente", dica: "Um por linha." },
    { id: "naoInclui", tipo: "lista", rotulo: "Não inclui", dica: "Um por linha." }
  ] },
  { nome: "Convite para a Gestão", nota: "Fecha a página apresentando a Gestão de Redes Sociais. Deixe o título vazio para tirar.", campos: [
    { id: "conviteTitulo", tipo: "linha", rotulo: "Título" },
    { id: "conviteTexto", tipo: "texto", rotulo: "Texto" },
    { id: "convitePontos", tipo: "lista", rotulo: "Pontos", dica: "Um por linha." }
  ] }
];

const ORCAMENTO_INICIAL = {
  servico: "Site sob medida",
  capaTitulo: "Um site que mostra o valor do seu negócio e *leva até a conversa.*",
  capaTexto: "Esta proposta organiza o caminho entre o primeiro interesse e o contato, com estratégia, textos e visual feitos para você.",
  destaques: ["Estratégia", "Textos", "Visual", "Construção"],
  valor: "", valorNota: "Investimento único pelo projeto completo.",
  condicoes: [
    { nome: "Prazo estimado", texto: "Combinado depois do recebimento dos materiais e acessos" },
    { nome: "Ajustes", texto: "Uma rodada de ajustes após a apresentação" },
    { nome: "Pagamento", texto: "Condições combinadas no aceite da proposta" }
  ],
  leituraTitulo: "O que lemos no *seu posicionamento*",
  leituraIntro: "Antes de propor, aplicamos o primeiro passo do Método Move: diagnosticar. Separamos o que observamos do que ainda é hipótese, para confirmarmos com você.",
  leitura: [],
  caminhoTitulo: "O caminho que vamos *construir para você*",
  caminhoIntro: "Cada etapa tem uma função. Juntas, elas levam a pessoa do interesse até a conversa certa.",
  caminho: [
    { nome: "Encontrar", onde: "Google e Instagram", texto: "A pessoa conhece o seu negócio ou pesquisa pelo que você oferece." },
    { nome: "Entender", onde: "Site", texto: "Descobre quem é você, o que oferece e como trabalha." },
    { nome: "Confiar", onde: "Páginas do site", texto: "Encontra as respostas e os detalhes que faltavam para decidir." },
    { nome: "Conversar", onde: "WhatsApp", texto: "Chama com uma mensagem pronta, sabendo o que quer." }
  ],
  entregasTitulo: "O que você *recebe*",
  entregasIntro: "A Move escreve, desenha e constrói tudo a partir do seu posicionamento.",
  siteTitulo: "Uma estrutura completa, *não uma página solta*",
  siteTexto: "Um site no seu domínio e na sua identidade, para a pessoa encontrar o que procura e chamar você.",
  blocos: [
    { titulo: "Textos com estratégia", texto: "Escritos a partir do que faz o seu cliente escolher você." },
    { titulo: "Visual da sua marca", texto: "Cores, fontes e imagens que combinam com o que você quer transmitir." },
    { titulo: "Feito para o celular", texto: "Leitura fácil e caminho curto até o WhatsApp." }
  ],
  paginas: [{ nome: "Início", tipo: "Página principal" }, { nome: "Sobre", tipo: "Quem está por trás" }, { nome: "Contato", tipo: "WhatsApp e localização" }],
  entregas: [],
  etapasTitulo: "Como o projeto *acontece*",
  etapas: [
    { nome: "Formulário", texto: "Você conta sobre o negócio, no seu tempo, sem precisar de reunião." },
    { nome: "Estratégia e textos", texto: "Definimos o posicionamento, a estrutura e escrevemos o site." },
    { nome: "Visual e construção", texto: "Desenhamos e construímos as páginas." },
    { nome: "Conferência e entrega", texto: "Testamos cada clique e entregamos o site no ar." }
  ],
  fazMove: ["Estratégia, estrutura e textos", "Visual e construção do site", "Conferência final"],
  fazCliente: ["Responder o formulário", "Enviar logo, fotos e informações", "Aprovar dentro do prazo combinado"],
  naoInclui: ["Criação de conteúdo recorrente", "Anúncios e mídia paga"],
  conviteTitulo: "O caminho pronto. *E quem mantém tudo em movimento?*",
  conviteTexto: "A Gestão de Redes Sociais da Move cuida do que faz as pessoas quererem chegar: um perfil com estratégia, constância e intenção em cada post.",
  convitePontos: ["Estratégia e calendário mensal guiados pelo Método Move", "Roteiros, legendas, design e edição, conforme o escopo", "Programação, publicação e leitura de resultados com reunião mensal"]
};

/* O que aparece na aba Sites. */
const SITES_DA_MOVE = [
  ["Site oficial", "Apresenta a Move e os serviços", "https://www.moveagencia.com.br/"],
  ["Sites e apps sob medida", "Para mandar a quem quer um site", "https://www.moveagencia.com.br/sob-medida/"],
  ["Planejamento", "Página do Planejamento", "https://www.moveagencia.com.br/planejamento/"],
  ["Jornada do Cliente", "Página da Jornada", "https://www.moveagencia.com.br/jornada/"],
  ["Método Move", "Como a Move trabalha", "https://www.moveagencia.com.br/metodo/"],
  ["Links da bio", "O link do Instagram", "https://www.moveagencia.com.br/links/"],
  ["Sistema Move", "Clientes, posts e equipe", "https://sistema.moveagencia.com.br/"]
];
