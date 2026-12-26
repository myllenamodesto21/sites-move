/**
 * OFERTA DO PLANEJAMENTO ESTRATÉGICO MOVE
 * ---------------------------------------
 * Preço e escopo ficam aqui. A venda acontece no WhatsApp (contatos em site.ts).
 * As três páginas (site, /planejamento e /links) leem deste arquivo.
 *
 * Instruções completas: COMO-ATUALIZAR.md na raiz do projeto.
 */

export const oferta = {
  produto: "Planejamento Estratégico Move",

  regular: {
    preco: 1800,
  },

  pagamento: "A forma de pagamento é combinada com você no WhatsApp.",

  /** Entrega (ficha da oferta, 24/11/2026). */
  entrega: [
    { item: "Diagnóstico", texto: "Formulário e leitura do seu negócio, público, perfil e caminho até a contratação." },
    { item: "Briefing", texto: "Reunião online de 60 minutos para aprofundar as informações." },
    { item: "Estratégia", texto: "Posicionamento, público, percepções, narrativa e territórios de conteúdo pelo Método Move." },
    { item: "Calendário", texto: "24 pautas em oito semanas, na referência de três publicações por semana, com data sugerida." },
    { item: "Texto e orientação", texto: "Ideia central, formato, texto-base, orientação de captação e chamada para ação em cada pauta." },
    { item: "Entrega", texto: "Reunião online de 30 minutos para apresentar o trabalho." },
    { item: "Acompanhamento", texto: "WhatsApp durante os dois meses de execução do calendário." },
  ],

  papelMove: ["Estudar seu negócio", "Planejar a estratégia", "Escrever as 24 pautas", "Orientar a produção", "Acompanhar a execução"],
  papelCliente: [
    "Participar do diagnóstico e do briefing",
    "Validar as informações",
    "Reunir os materiais",
    "Gravar, produzir as artes e editar",
    "Publicar e atender",
  ],
  naoInclui: "Design, edição e publicação não estão incluídos. Se precisar de ajuda pontual, peça um orçamento separado.",

  prazo:
    "Em até sete dias úteis depois do formulário e da reunião de briefing concluídos. O agendamento segue a ordem de contratação.",

  /** Bloco da equipe. O texto é editável. */
  equipe: {
    titulo: "Quem constrói a Move",
    texto:
      "A Move trabalha com uma equipe de colaboradores que participam da estratégia, da produção e do acompanhamento de cada cliente. Cada entrega passa por mais de uma pessoa antes de chegar até você.",
    foto: "A14",
  },
} as const;
