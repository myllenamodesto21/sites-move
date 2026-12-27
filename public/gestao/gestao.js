/* Gestão do site da Move: formulários, orçamentos e sites. Os dados vêm do Sistema Move, só com o login do admin. */
(() => {
  const API = "/api/site/gestao/";
  const SITE = "https://www.moveagencia.com.br";
  const raiz = document.getElementById("gestao");
  let dados = null;
  let sujo = false; // orçamento aberto com mudança não salva

  /* ---------- utilidades ---------- */
  const el = (tag, props = {}, ...filhos) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k in n && k !== "list") n[k] = v;
      else n.setAttribute(k, v);
    }
    n.append(...filhos.filter(f => f !== null && f !== undefined && f !== false));
    return n;
  };
  const botao = (rotulo, onclick, className = "leve") => el("button", { type: "button", className, onclick }, rotulo);
  const quando = iso => iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).replace(", ", " às ") : "";
  const hoje = () => new Date().toLocaleDateString("sv-SE");

  let somar;
  function avisar(t) {
    document.querySelector(".aviso")?.remove();
    const a = el("div", { className: "aviso", role: "status" }, t);
    document.body.append(a);
    clearTimeout(somar);
    somar = setTimeout(() => a.remove(), 3500);
  }
  async function copiar(t, feito) {
    try { await navigator.clipboard.writeText(t); avisar(feito); }
    catch { avisar("Não deu para copiar. Selecione o texto e copie."); }
  }
  function confirmar(titulo, nota, rotulo) {
    return new Promise(ok => {
      const d = el("dialog", { onclose: () => { ok(d.returnValue === "sim"); d.remove(); } },
        el("h2", {}, titulo), el("p", {}, nota),
        el("div", { className: "acoes" }, botao(rotulo, () => d.close("sim"), "botao"), botao("Cancelar", () => d.close(""))));
      document.body.append(d);
      d.showModal();
    });
  }

  async function chamar(corpo) {
    let r;
    try { r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) }); }
    catch { throw new Error("Sem conexão. Tente de novo."); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(d.erro || "Não foi possível agora. Tente de novo em instantes."), { entrar: d.entrar });
    if (d.formularios) dados = d;
    return d;
  }
  /* Faz a ação e redesenha. O erro vira aviso, sem perder a tela. */
  async function agir(corpo, feito) {
    try { const d = await chamar(corpo); desenhar(); avisar(feito); return d; }
    catch (e) { if (e.entrar) telaEntrar(e.message); else avisar(e.message); return null; }
  }

  /* ---------- endereço: ?aba=, ?formulario=, ?orcamento= ---------- */
  const lugar = () => {
    const p = new URLSearchParams(location.search);
    if (p.has("formulario")) return { aba: "formularios", id: p.get("formulario") };
    if (p.has("orcamento")) return { aba: "orcamentos", id: p.get("orcamento"), de: p.get("de") };
    return { aba: ["orcamentos", "sites"].includes(p.get("aba")) ? p.get("aba") : "formularios", id: null };
  };
  async function ir(busca) {
    if (sujo && !await confirmar("Sair sem salvar?", "As mudanças neste orçamento serão perdidas.", "Sair sem salvar")) return;
    sujo = false;
    history.pushState(null, "", busca);
    desenhar();
    scrollTo(0, 0);
  }
  const link = (busca, props, ...f) => el("a", { href: busca, ...props, onclick: e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); ir(busca); } }, ...f);
  let busca = location.search;
  addEventListener("popstate", async () => {
    if (sujo) {
      const alvo = location.search;
      history.pushState(null, "", busca);
      if (!await confirmar("Sair sem salvar?", "As mudanças neste orçamento serão perdidas.", "Sair sem salvar")) return;
      sujo = false;
      history.replaceState(null, "", alvo || location.pathname);
    }
    if (dados) desenhar();
  });
  addEventListener("beforeunload", e => { if (sujo) e.preventDefault(); });

  /* ---------- entrar ---------- */
  function telaEntrar(erro = "") {
    const aviso = el("p", { className: "erro", role: "alert", hidden: !erro }, erro);
    const enviar = el("button", { className: "botao" }, "Entrar");
    const form = el("form", {
      onsubmit: async e => {
        e.preventDefault();
        enviar.disabled = true;
        const f = new FormData(form);
        try { await chamar({ acao: "entrar", email: f.get("email"), senha: f.get("senha") }); desenhar(); }
        catch (x) { aviso.textContent = x.message; aviso.hidden = false; enviar.disabled = false; }
      }
    },
      el("img", { src: "/marca/move-claro.webp", alt: "Move" }),
      el("h1", {}, "Gestão do site"),
      el("p", { className: "nota" }, "Use o mesmo e-mail e senha do Sistema Move."),
      el("label", { className: "campo" }, el("span", {}, "E-mail"), el("input", { type: "email", name: "email", autocomplete: "username", required: true })),
      el("label", { className: "campo" }, el("span", {}, "Senha"), el("input", { type: "password", name: "senha", autocomplete: "current-password", required: true })),
      aviso, enviar);
    raiz.replaceChildren(el("main", { className: "entrar", style: "max-width:none" }, form));
  }

  /* ---------- estrutura ---------- */
  function desenhar() {
    const l = lugar();
    busca = location.search;
    const abas = [["formularios", "Formulários"], ["orcamentos", "Orçamentos"], ["sites", "Sites"]].map(([id, nome]) => {
      const a = link(`?aba=${id}`, {}, nome);
      if (l.aba === id) a.setAttribute("aria-current", "page");
      return a;
    });
    const tela = l.aba === "sites" ? telaSites()
      : l.aba === "orcamentos" ? (l.id ? telaOrcamento(l) : telaOrcamentos())
      : l.id === "novo" ? telaNovoFormulario() : l.id ? telaFormulario(l.id) : telaFormularios();
    raiz.replaceChildren(
      el("header", { className: "topo" },
        el("div", { className: "topo__linha" }, el("img", { src: "/marca/move-claro.webp", alt: "Move" }),
          botao("Sair", async () => { if (sujo && !await confirmar("Sair sem salvar?", "As mudanças neste orçamento serão perdidas.", "Sair sem salvar")) return; sujo = false; try { await chamar({ acao: "sair" }); } catch { /* a tela de entrada aparece de todo jeito */ } dados = null; telaEntrar(); }, "")),
        el("nav", { className: "abas" }, ...abas)),
      el("main", {}, ...tela));
  }
  const cabeca = (t, ...acoes) => el("div", { className: "cabeca" }, el("h1", {}, t), el("div", { className: "acoes" }, ...acoes));
  const naoExiste = (aba, t) => [el("div", { className: "vazio" }, el("p", {}, t)), link(`?aba=${aba}`, { className: "volta" }, "Ver todos")];

  /* ---------- formulários ---------- */
  const linkFormulario = f => `${SITE}/projeto/#${f.token}`;
  function conviteFormulario(f) {
    const { chamada, projeto, semCusto, convite } = f.ficha;
    return `Oi${chamada ? `, ${chamada}` : ""}! ${semCusto
      ? `Escolhi o seu negócio para abrir o portfólio de sites da Move. Vamos criar ${projeto || "o seu site"}, com estratégia, textos e visual feitos para você. Projetos como este vão custar a partir de ${VALOR}, e o seu será sem custo. Em retorno, quero o seu feedback sincero.`
      : `Vamos criar ${projeto || "o seu site"}.`}\n\n${convite ? `${convite}\n\n` : ""}` +
      "Em vez de marcar reunião, preparei uma conversa para você responder no seu tempo. São perguntas diretas, sobre o que só você sabe do negócio. A estratégia, os textos e o visual ficam com a gente. Dá para fazer em partes, e as respostas ficam salvas.\n\n" +
      `Este link é só seu:\n${linkFormulario(f)}`;
  }
  function estadoFormulario(f) {
    if (!f.ativo) return ["Link desligado", "fora", ""];
    if (f.enviado_em && f.respondido_em > f.enviado_em) return ["Mudando respostas", "meio", `Recebido em ${quando(f.enviado_em)}, mexeu em ${quando(f.respondido_em)}`];
    if (f.enviado_em) return ["Recebido", "novo", `Chegou em ${quando(f.enviado_em)}`];
    if (f.comecou_em) return [`${f.respondidas} de ${f.total}`, "meio", `Parou em ${f.parte}, ${quando(f.respondido_em)}`];
    if (f.aberto_em) return ["Abriu", "meio", `Abriu em ${quando(f.aberto_em)}, sem respostas ainda`];
    return ["Ainda não abriu", "", `Criado em ${quando(f.criado_em)}`];
  }
  function telaFormularios() {
    const novo = botao("Novo formulário", () => ir("?formulario=novo"), "botao");
    if (!dados.formularios.length) return [cabeca("Formulários", novo), el("p", { className: "vazio" }, "Crie um formulário para cada negócio. Cada um tem um link privado.")];
    return [cabeca("Formulários", novo), el("div", { className: "lista" }, ...dados.formularios.map(f => {
      const [t, tom, nota] = estadoFormulario(f);
      return link(`?formulario=${f.id}`, { className: "linha" }, el("b", {}, f.negocio), el("small", {}, nota),
        el("span", { className: `estado estado--${tom}` }, t),
        f.comecou_em && !f.enviado_em && f.total ? el("span", { className: "trilho" }, el("i", { style: `width:${Math.round(100 * f.respondidas / f.total)}%` })) : null);
    }))];
  }
  function acoesDoLink(tipo, x, previa, nomeItem) {
    const um = { tipo, id: x.id };
    return el("div", { className: "acoes" },
      el("a", { className: "texto", style: "display:inline-flex;align-items:center", href: previa, target: "_blank", rel: "noopener" }, "Ver como a pessoa vê"),
      x.ativo && botao("Trocar o link", async () => { if (await confirmar("Trocar o link?", "O link atual para de funcionar na hora. Você precisa enviar o novo.", "Trocar")) agir({ acao: "trocar_link", ...um }, "Link novo pronto para enviar"); }, "texto"),
      botao(x.ativo ? "Desligar o link" : "Ligar o link", async () => {
        if (x.ativo && !await confirmar("Desligar o link?", "Quem tem o link não consegue mais abrir. Você pode ligar de novo quando quiser.", "Desligar")) return;
        agir({ acao: "ativar", ativo: !x.ativo, ...um }, x.ativo ? "Link desligado" : "Link ligado");
      }, "texto"),
      botao("Excluir", async () => {
        if (!await confirmar(`Excluir ${nomeItem}?`, "Sai de vez, com o link e tudo o que foi preenchido. Não dá para desfazer.", "Excluir")) return;
        history.replaceState(null, "", tipo === "formulario" ? "?aba=formularios" : "?aba=orcamentos");
        sujo = false;
        agir({ acao: "excluir", ...um }, "Excluído");
      }, "texto perigo"));
  }
  function painelDoLink(tituloPainel, convite, endereco, acoes) {
    return el("section", { className: "painel" }, el("h2", {}, tituloPainel), el("div", { className: "convite" }, convite),
      el("div", { className: "acoes" }, botao("Copiar convite", () => copiar(convite, "Convite copiado"), "botao"), botao("Copiar só o link", () => copiar(endereco, "Link copiado"))), acoes);
  }
  function telaFormulario(id) {
    const f = dados.formularios.find(x => x.id === id);
    if (!f) return naoExiste("formularios", "Este formulário não existe mais.");
    const [t, tom, nota] = estadoFormulario(f);
    const partes = [];
    for (const r of f.resumo || []) {
      if (partes.at(-1)?.nome !== r.parte) partes.push({ nome: r.parte, itens: [] });
      partes.at(-1).itens.push(r);
    }
    const tudo = `Formulário: ${f.negocio}\n\n${partes.map(p => `${p.nome.toUpperCase()}\n${p.itens.map(r => `${r.pergunta}: ${r.resposta}`).join("\n")}`).join("\n\n")}`;
    const respostas = partes.length ? el("section", { className: "respostas" },
      ...partes.flatMap(p => [el("h2", {}, p.nome), el("dl", {}, ...p.itens.map(r => el("div", {}, el("dt", {}, r.pergunta), el("dd", {}, r.resposta))))])) : null;
    const painel = f.ativo ? painelDoLink("Enviar para a pessoa", conviteFormulario(f), linkFormulario(f), acoesDoLink("formulario", f, `/projeto/#${f.token}.previa`, "o formulário"))
      : el("section", { className: "painel" }, el("p", {}, "O link está desligado. Ninguém consegue abrir este formulário."), acoesDoLink("formulario", f, `/projeto/#${f.token}.previa`, "o formulário"));
    const topo = cabeca(f.negocio, el("span", { className: `estado estado--${tom}` }, t));
    const barra = respostas && el("div", { className: "acoes", style: "margin-top:20px" },
      botao("Copiar respostas", () => copiar(tudo, "Respostas copiadas"), "botao"),
      botao("Criar orçamento", () => ir(`?orcamento=novo&de=${f.id}`)),
      botao("Atualizar", () => agir({ acao: "listar" }, "Atualizado")));
    return [link("?aba=formularios", { className: "volta" }, "Formulários"), topo, el("p", { className: "nota" }, nota),
      ...(respostas ? [barra, respostas, painel] : [painel])];
  }
  function telaNovoFormulario() {
    const campo = (nome, rotulo, dica, extra = {}) => el("label", { className: "campo" }, el("span", {}, rotulo), el("input", { name: nome, maxLength: 80, ...extra }), dica && el("small", {}, dica));
    const enviar = el("button", { className: "botao" }, "Criar formulário");
    const form = el("form", {
      className: "painel grade", onsubmit: async e => {
        e.preventDefault();
        enviar.disabled = true;
        const f = new FormData(form), v = n => String(f.get(n) || "").trim();
        const itens = v("itens").split(/[,;\n]/).map(s => s.trim()).filter(Boolean).slice(0, 12);
        const ficha = { tipo: v("tipo"), chamada: v("chamada"), nome: v("nome"), projeto: v("projeto"), semCusto: f.has("semCusto"), opcoes: itens.length ? { itens } : {} };
        try {
          const d = await chamar({ acao: "criar_formulario", negocio: v("nome"), ficha });
          history.replaceState(null, "", `?formulario=${d.novo}`);
          desenhar();
          avisar("Formulário criado");
        } catch (x) { enviar.disabled = false; if (x.entrar) telaEntrar(x.message); else avisar(x.message); }
      }
    },
      el("div", { className: "grade grade--duas" }, campo("nome", "Nome do negócio", "", { required: true }), campo("chamada", "Primeiro nome de quem responde", "", { maxLength: 40 })),
      el("fieldset", {}, el("legend", {}, "Segmento"), el("div", { className: "escolhas" },
        ...[...Object.entries(TIPOS).map(([k, t]) => [k, t.rotulo]), ["", "A pessoa escolhe"]].map(([k, r], i) => el("label", {}, el("input", { type: "radio", name: "tipo", value: k, checked: i === 0 }), r)))),
      campo("projeto", "O que vamos criar", "Completa a frase \"Vamos criar...\". Ex.: um site com uma página para cada serviço", { maxLength: 160 }),
      campo("itens", "Serviços ou produtos que você já conhece", "Separe por vírgula. Viram opções prontas no formulário.", { maxLength: 600 }),
      el("label", { className: "marcar" }, el("input", { type: "checkbox", name: "semCusto" }), `Projeto de presente: mostra que custaria a partir de ${VALOR} e pede feedback em retorno`),
      el("div", { className: "acoes" }, enviar));
    return [link("?aba=formularios", { className: "volta" }, "Formulários"), cabeca("Novo formulário"), form];
  }

  /* ---------- orçamentos ---------- */
  const linkOrcamento = o => `${SITE}/orcamento/#${o.token}`;
  const conviteOrcamento = o => `Oi! A proposta da Move para ${o.negocio} está pronta. Preparei uma página com o que pensamos para o seu negócio, o que você recebe e o investimento.\n\nEste link é só seu:\n${linkOrcamento(o)}\n\nSe fizer sentido, dá para aprovar por lá mesmo. Qualquer dúvida, me chama.`;
  const preco = o => /^\d/.test(o.conteudo.valor || "") ? `R$ ${o.conteudo.valor}` : o.conteudo.valor || "Sem valor";
  function estadoOrcamento(o) {
    if (o.aprovado_em) return ["Aprovado", "novo", `Aprovado em ${quando(o.aprovado_em)}`];
    if (!o.ativo) return ["Link desligado", "fora", ""];
    if (o.valido_ate && o.valido_ate < hoje()) return ["Venceu", "fora", `Venceu em ${o.valido_ate.split("-").reverse().join("/")}`];
    if (o.visto_em) return ["Visto", "meio", `Abriu em ${quando(o.visto_em)}`];
    return ["Ainda não abriu", "", `Criado em ${quando(o.criado_em)}`];
  }
  function telaOrcamentos() {
    const novo = botao("Novo orçamento", () => ir("?orcamento=novo"), "botao");
    if (!dados.orcamentos.length) return [cabeca("Orçamentos", novo), el("p", { className: "vazio" }, "Cada orçamento vira uma página da Move, com link privado e botão de aprovar.")];
    return [cabeca("Orçamentos", novo), el("div", { className: "lista" }, ...dados.orcamentos.map(o => {
      const [t, tom, nota] = estadoOrcamento(o);
      return link(`?orcamento=${o.id}`, { className: "linha" }, el("b", {}, o.negocio), el("small", {}, [o.conteudo.servico, preco(o), nota].filter(Boolean).join(" · ")), el("span", { className: `estado estado--${tom}` }, t));
    }))];
  }

  const linhas = t => t.split("\n").map(s => s.trim()).filter(Boolean);
  /* Um campo do editor, que grava direto no objeto. */
  function campoEditavel(alvo, id, tipo, rotulo, dica) {
    let entrada;
    const mudou = () => { sujo = true; alvo[id] = tipo === "lista" ? linhas(entrada.value) : entrada.value; };
    if (Array.isArray(tipo)) {
      entrada = el("select", { onchange: mudou }, ...tipo.map(t => el("option", { value: t }, t)));
      entrada.value = alvo[id] || tipo[0];
    } else {
      entrada = el(tipo === "linha" ? "input" : "textarea", { oninput: mudou });
      entrada.value = tipo === "lista" ? (alvo[id] || []).join("\n") : alvo[id] || "";
    }
    return el("label", { className: "campo" }, el("span", {}, rotulo), entrada, dica && el("small", {}, dica));
  }
  function campoDeItens(c, campo) {
    const lista = c[campo.id] || (c[campo.id] = []);
    const caixa = el("div");
    const pintar = foco => {
      caixa.replaceChildren(...lista.map((item, i) => el("div", { className: "item" },
        ...campo.campos.map(([id, tipo, rotulo]) => campoEditavel(item, id, tipo, rotulo)),
        el("div", { className: "acoes" },
          i > 0 && botao("Subir", () => { sujo = true; lista.splice(i - 1, 0, lista.splice(i, 1)[0]); pintar(); }, "texto"),
          botao("Tirar", () => { sujo = true; lista.splice(i, 1); pintar(); }, "texto perigo")))));
      if (foco) caixa.lastChild.querySelector("input, textarea, select").focus();
    };
    pintar();
    return el("fieldset", {}, el("legend", {}, campo.rotulo), caixa, botao(campo.novo, () => {
      sujo = true;
      lista.push(Object.fromEntries(campo.campos.map(([id, tipo]) => [id, Array.isArray(tipo) ? tipo[0] : tipo === "lista" ? [] : ""])));
      pintar(true);
    }));
  }

  function telaOrcamento(l) {
    const o = l.id === "novo" ? null : dados.orcamentos.find(x => x.id === l.id);
    if (l.id !== "novo" && !o) return naoExiste("orcamentos", "Este orçamento não existe mais.");
    const volta = link("?aba=orcamentos", { className: "volta" }, "Orçamentos");
    const duplicar = o && botao("Duplicar", () => ir(`?orcamento=novo&de=${o.id}`));
    const painel = o && (o.ativo
      ? painelDoLink("Enviar para a pessoa", conviteOrcamento(o), linkOrcamento(o), acoesDoLink("orcamento", o, `/orcamento/#${o.token}.previa`, "o orçamento"))
      : el("section", { className: "painel" }, el("p", {}, "O link está desligado. Ninguém consegue abrir este orçamento."), acoesDoLink("orcamento", o, `/orcamento/#${o.token}.previa`, "o orçamento")));
    const [t, tom, nota] = o ? estadoOrcamento(o) : ["", "", ""];
    const topo = cabeca(o ? o.negocio : "Novo orçamento", o && el("span", { className: `estado estado--${tom}` }, t), duplicar);
    if (o?.aprovado_em) {
      return [volta, topo, el("p", { className: "nota" }, `${nota}. O conteúdo fica como foi aprovado. Para mudar algo, duplique e envie um novo.`), painel];
    }

    const base = o || dados.orcamentos.find(x => x.id === l.de);
    const c = { ...structuredClone(ORCAMENTO_INICIAL), ...structuredClone(base?.conteudo || {}) };
    const geral = { negocio: base?.negocio || dados.formularios.find(x => x.id === l.de)?.negocio || "", valido_ate: o?.valido_ate || "" };
    const validade = el("label", { className: "campo" }, el("span", {}, "Válido até"), el("input", { type: "date", value: geral.valido_ate, oninput: e => { sujo = true; geral.valido_ate = e.target.value; } }), el("small", {}, "Opcional. Depois da data, o botão de aprovar some."));
    const salvar = el("button", { className: "botao" }, o ? "Salvar" : "Criar orçamento");
    const form = el("form", {
      onsubmit: async e => {
        e.preventDefault();
        if (!geral.negocio.trim() || !c.valor.trim()) return avisar("Preencha o nome do negócio e o valor.");
        salvar.disabled = true;
        try {
          const d = await chamar({ acao: "salvar_orcamento", id: o?.id, negocio: geral.negocio, conteudo: c, valido_ate: geral.valido_ate });
          sujo = false;
          if (!o) { history.replaceState(null, "", `?orcamento=${d.novo}`); desenhar(); scrollTo(0, 0); avisar("Orçamento criado. O link está pronto para enviar."); }
          else { salvar.disabled = false; avisar("Salvo. O link já mostra a versão nova."); }
        } catch (x) {
          salvar.disabled = false;
          avisar(x.entrar ? "Seu acesso expirou. Abra a gestão em outra aba, entre e salve de novo aqui." : x.message);
        }
      }
    },
      el("div", { className: "grade grade--duas painel" }, campoEditavel(geral, "negocio", "linha", "Nome do negócio"), validade),
      ...SECOES_ORCAMENTO.map((s, i) => el("details", { className: "secao", open: i < 2 }, el("summary", {}, s.nome),
        el("div", { className: "grade" }, s.nota && el("p", { className: "nota" }, s.nota),
          ...s.campos.map(k => k.tipo === "itens" ? campoDeItens(c, k) : campoEditavel(c, k.id, k.tipo, k.rotulo, k.dica))))),
      el("div", { className: "barra acoes" }, salvar));
    return [volta, topo, nota && el("p", { className: "nota" }, nota), painel, form].filter(Boolean);
  }

  /* ---------- sites ---------- */
  const telaSites = () => [cabeca("Sites da Move"), el("div", { className: "lista" }, ...SITES_DA_MOVE.map(([nome, nota, url]) =>
    el("div", { className: "linha" }, el("b", {}, nome), el("small", {}, nota),
      el("div", { className: "acoes", style: "grid-column:2;grid-row:1/span 2" },
        el("a", { className: "leve", href: url, target: "_blank", rel: "noopener" }, "Abrir"), botao("Copiar link", () => copiar(url, "Link copiado"))))))];

  /* ---------- começar ---------- */
  (async () => {
    raiz.replaceChildren(el("main", {}, el("p", { className: "nota", role: "status" }, "Abrindo...")));
    try { await chamar({ acao: "listar" }); desenhar(); }
    catch (e) {
      if (e.entrar) return telaEntrar();
      raiz.replaceChildren(el("main", {}, el("h1", {}, "Não foi possível abrir a gestão"), el("p", { className: "nota", style: "margin:12px 0 20px" }, e.message), botao("Tentar de novo", () => location.reload(), "botao")));
    }
  })();
})();
