/* Briefing de projetos Move: uma pergunta por tela, esboço ao vivo e respostas salvas no link privado do negócio. */

const Briefing = (() => {
  const API = "/api/site/visitante/";
  let negocio, chave, base, respostas, passos, atual, esboco, cartaz, app, relogio;
  let token, previa, versao, enviado; // versao: a última gravada no servidor

  /* ---------- Ficha do negócio ---------- */

  function texto(v, max) { return typeof v === "string" ? v.trim().slice(0, max) : ""; }

  /* A ficha vem do servidor, só para quem tem o link (#<código>). */
  function lerFicha(f) {
    const listas = f.opcoes && typeof f.opcoes === "object" ? f.opcoes : {};
    const opcoes = {};
    Object.keys(listas).forEach(k => {
      if (!Array.isArray(listas[k])) return;
      const v = listas[k].map(x => texto(x, 80)).filter(x => x && (k !== "paleta" || Object.hasOwn(PALETAS, x))).slice(0, 12);
      if (v.length) opcoes[k] = v;
    });
    return {
      tipo: Object.hasOwn(TIPOS, f.tipo) ? f.tipo : "", chamada: texto(f.chamada, 40), nome: texto(f.nome, 80),
      projeto: texto(f.projeto, 160) || "o seu site", semCusto: f.semCusto === true, opcoes,
      foto: /^fotos\/[\w-]+\.webp$/.test(f.foto) ? f.foto : "", arte: texto(f.arte, 20),
      paleta: Object.hasOwn(PALETAS, f.paleta) ? f.paleta : ""
    };
  }

  async function chamar(corpo) {
    const resposta = await fetch(API, {
      method: "POST", headers: { "Content-Type": "application/json" }, referrerPolicy: "no-referrer",
      keepalive: !!corpo.saindo, body: JSON.stringify({ ...corpo, saindo: undefined, token })
    });
    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw Object.assign(new Error(dados.erro || "Não foi possível agora."), { status: resposta.status });
    return dados;
  }

  function tipoAtual() {
    if (negocio.tipo) return negocio.tipo;
    const r = respostas.tipo && respostas.tipo.v[0];
    return Object.keys(TIPOS).find(k => TIPOS[k].rotulo === r) || "";
  }

  function montarPassos() {
    const tipo = tipoAtual();
    const lista = [];
    if (!negocio.tipo) lista.push({ ...PERGUNTA_TIPO, cap: 0 });
    if (tipo) {
      const t = POR_TIPO[tipo];
      PARTES.forEach((parte, cap) => {
        const gerais = GERAL[parte.id].map(p => ({ ...p, ...(t.ajustes || {})[p.id], cap }));
        const proprias = (t[parte.id] || []).map(p => ({ ...p, cap }));
        // No site, primeiro o que é próprio do segmento; nas outras partes, o que é próprio vem logo depois da primeira pergunta.
        if (parte.id === "site") lista.push(...proprias, ...gerais);
        else lista.push(gerais[0], ...proprias, ...gerais.slice(1));
      });
    }
    passos = lista;
  }

  function opcoes(p) {
    const proprias = (negocio.opcoes || {})[p.id];
    if (proprias) return proprias;
    if (p.de) return escolhidos(p.de);
    return p.op || POR_TIPO[tipoAtual()].opcoes[p.id] || [];
  }

  /* ---------- Respostas ---------- */

  const r = id => respostas[id] || {};

  function escolhidos(id) {
    const x = r(id);
    const p = passos.find(q => q.id === id);
    // Quem depende de outra resposta perde a escolha que deixou de existir lá.
    const v = p && p.de ? (x.v || []).filter(o => escolhidos(p.de).includes(o)) : x.v || [];
    return [...v, ...(x.outro || "").split(/[,;\n]/).map(s => s.trim()).filter(Boolean)];
  }

  function respondida(p) {
    const x = r(p.id);
    if (x.audio) return true;
    if (p.f === "texto" || p.f === "longo") return !!(x.v || "").trim();
    return escolhidos(p.id).length > 0;
  }

  /* Pergunta que depende de outra só aparece quando há o que escolher. */
  const visivel = p => !p.de || escolhidos(p.de).length > 1;

  function mostrar(p) {
    const x = r(p.id);
    if (x.audio) return x.v && x.v.trim() ? `${x.v.trim()} (completa por áudio)` : "Vai responder por áudio";
    if (p.f === "texto" || p.f === "longo") return (x.v || "").trim();
    if (p.f === "paleta") return [...(x.v || []).map(k => k === "move" ? "A Move escolhe" : PALETAS[k].nome), ...(x.outro || "").trim() ? [`minhas cores: ${x.outro.trim()}`] : []].join(", ");
    if (p.f === "estilo") return (x.v || []).map(k => ESTILOS[k].nome).join(", ");
    return escolhidos(p.id).join(", ");
  }

  /* Cada mudança fica no aparelho na hora e vai para o servidor logo depois. */
  let mudou = false, salvando = null, esperaSalvar;

  function guardarNoAparelho() {
    if (previa) return;
    try { localStorage.setItem(chave, JSON.stringify({ respostas, atual, versao, mudou })); } catch { /* sem armazenamento, segue na memória */ }
  }

  function guardar(depois = 1200) {
    if (previa || !Object.keys(respostas).length) return;
    mudou = true;
    guardarNoAparelho();
    clearTimeout(esperaSalvar);
    esperaSalvar = setTimeout(() => salvar().catch(() => {}), depois);
  }

  function pacote(enviar) {
    const validos = passos.filter(visivel);
    const feitos = validos.filter(respondida);
    const p = passos[Math.min(Math.max(atual, 0), passos.length - 1)];
    return {
      respostas, posicao: Math.max(-2, Math.min(atual, passos.length)), respondidas: feitos.length, total: validos.length,
      parte: p ? PARTES[p.cap].nome : "", enviar,
      resumo: feitos.map(q => ({ parte: PARTES[q.cap].nome, pergunta: q.r, resposta: mostrar(q) }))
    };
  }

  /* Um salvamento por vez, para o mais antigo nunca chegar depois do mais novo. */
  async function salvar(enviar = false) {
    clearTimeout(esperaSalvar);
    while (salvando) await salvando.catch(() => {});
    if (!mudou && !enviar) return;
    mudou = false;
    salvando = chamar({ acao: "salvar_formulario", dados: pacote(enviar) });
    try {
      versao = (await salvando).versao;
      if (enviar) enviado = true;
      avisarSalvo("Salvo");
    } catch (erro) {
      mudou = true;
      avisarSalvo(erro.status === 404 ? "Este link foi desligado" : "Sem conexão, guardado neste aparelho");
      if (!enviar && erro.status !== 404) esperaSalvar = setTimeout(() => salvar().catch(() => {}), 15000);
      throw erro;
    } finally {
      salvando = null;
      guardarNoAparelho();
    }
  }

  function avisarSalvo(t) { if (app) app.salvo.textContent = t; }

  function responder(p, mudanca) {
    // Mudou o tipo do negócio: as respostas que dependiam dele deixam de valer.
    if (p.id === "tipo" && (r("tipo").v || [])[0] !== mudanca.v[0]) {
      const variam = ["paleta", ...Object.keys(POR_TIPO.servicos.opcoes)];
      const fixas = new Set(Object.values(GERAL).flat().map(q => q.id).filter(id => !variam.includes(id)));
      Object.keys(respostas).forEach(id => { if (!fixas.has(id)) delete respostas[id]; });
    }
    respostas[p.id] = { ...r(p.id), ...mudanca };
    guardar();
    desenharEsboco();
  }

  /* ---------- Esboço ---------- */

  function dadosDoEsboco() {
    const t = TIPOS[tipoAtual()] || TIPOS.servicos;
    const paleta = (r("paleta").v || [])[0];
    return {
      nome: (r("nome").v || negocio.nome || "").trim(),
      arte: negocio.arte || t.arte,
      foto: negocio.foto ? base + negocio.foto : "",
      paleta: PALETAS[paleta] ? paleta : negocio.paleta || t.paleta,
      estilo: (r("estilo").v || [])[0] || "",
      frases: escolhidos("percepcao").slice(0, 3),
      acao: escolhidos("acao")[0] || "",
      itens: escolhidos("itens")
    };
  }

  function desenharEsboco() { esboco.desenhar(dadosDoEsboco()); }

  /* ---------- Mensagem ---------- */

  function mensagem() {
    const nome = (r("nome").v || negocio.nome || negocio.chamada || "Novo projeto").trim();
    const linhas = [`*Briefing do site: ${nome}*`];
    const vazias = [];
    let cap = -1;
    passos.filter(visivel).forEach(p => {
      if (!respondida(p)) return void vazias.push(p.r);
      if (p.cap !== cap) { cap = p.cap; linhas.push("", `*${PARTES[cap].nome.toUpperCase()}*`); }
      linhas.push(`*${p.r}:* ${mostrar(p)}`);
    });
    if (vazias.length) linhas.push("", `_Sem resposta: ${vazias.join(", ")}_`);
    return linhas.join("\n");
  }

  const zap = msg => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(msg)}`;

  async function copiar(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch { /* tenta do jeito antigo */ }
    const a = el("textarea");
    a.value = t;
    a.style.cssText = "position:fixed;opacity:0";
    document.body.append(a);
    a.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* sem cópia */ }
    a.remove();
    return ok;
  }

  /* ---------- Peças de tela ---------- */

  function botao(rotulo, classe, acao) {
    const b = el("button", `botao ${classe || ""}`, rotulo);
    b.type = "button";
    b.addEventListener("click", acao);
    return b;
  }

  function campoLongo(p) {
    const caixa = el("div", "campo");
    const t = el(p.f === "texto" ? "input" : "textarea");
    t.id = "campo";
    t.maxLength = p.f === "texto" ? 120 : 900;
    t.placeholder = p.ph || "";
    t.setAttribute("aria-labelledby", "pergunta");
    if (p.d) t.setAttribute("aria-describedby", "ajuda");
    if (p.id === "nome" && r("nome").v == null && negocio.nome) responder(p, { v: negocio.nome });
    t.value = r(p.id).v || "";
    const crescer = () => { if (p.f === "longo") { t.style.height = "auto"; t.style.height = `${t.scrollHeight + 2}px`; } };
    t.addEventListener("input", () => { responder(p, { v: t.value }); crescer(); atualizarAvancar(p); });
    t.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.isComposing && (p.f === "texto" || e.ctrlKey || e.metaKey)) { e.preventDefault(); avancar(); }
    });
    caixa.append(t);
    if (p.audio) {
      const a = el("button", "audio");
      a.type = "button";
      const pintar = () => {
        a.setAttribute("aria-pressed", String(!!r(p.id).audio));
        a.textContent = r(p.id).audio ? "Combinado, você manda o áudio no final" : "Prefiro responder por áudio";
      };
      pintar();
      a.addEventListener("click", () => { responder(p, { audio: !r(p.id).audio }); pintar(); atualizarAvancar(p); });
      caixa.append(a);
    }
    requestAnimationFrame(crescer);
    return caixa;
  }

  function campoEscolha(p) {
    const multi = p.f === "varias";
    const ops = opcoes(p);
    const caixa = el("div", `opcoes opcoes--${p.f}`);
    caixa.setAttribute("role", multi ? "group" : "radiogroup");
    caixa.setAttribute("aria-labelledby", "pergunta");
    const entradas = [];

    const livre = el("input", "livre");
    const temLivre = p.outro || p.f === "paleta";

    const limite = () => {
      const cheia = p.max && escolhidos(p.id).length >= p.max;
      entradas.forEach(i => { i.disabled = !!cheia && !i.checked; });
      if (p.max) livre.disabled = !!cheia && !livre.value;
    };

    const criar = (valor, montar) => {
      const l = el("label", "opcao");
      const i = el("input");
      i.type = multi ? "checkbox" : "radio";
      i.name = p.id;
      i.checked = (r(p.id).v || []).includes(valor);
      // Só o toque avança sozinho: pelo teclado, as setas trocam a opção sem sair da tela.
      let toque = false;
      l.addEventListener("pointerup", () => { toque = true; });
      i.addEventListener("change", () => {
        if (multi) {
          const v = new Set(r(p.id).v || []);
          i.checked ? v.add(valor) : v.delete(valor);
          responder(p, { v: ops.filter(o => v.has(o)) });
        } else {
          responder(p, { v: [valor], outro: "" });
          livre.value = "";
          if (toque && p.f === "uma") { clearTimeout(relogio); relogio = setTimeout(avancar, 420); }
        }
        toque = false;
        limite();
        atualizarAvancar(p);
      });
      l.append(i);
      montar(l);
      entradas.push(i);
      caixa.append(l);
    };

    if (p.f === "paleta") {
      [...(ops.length ? ops : TIPOS[tipoAtual()].paletas), "move"].forEach(k => criar(k, l => {
        const amostra = el("span", "amostra");
        if (k === "move") amostra.classList.add("amostra--move");
        else PALETAS[k].cores.forEach(c => { const q = el("i"); q.style.background = c; amostra.append(q); });
        l.append(amostra, el("span", "", k === "move" ? "A Move escolhe" : PALETAS[k].nome));
      }));
    } else if (p.f === "estilo") {
      Object.entries(ESTILOS).forEach(([k, e]) => criar(k, l => {
        const n = el("b", "", e.nome);
        n.style.fontFamily = e.fonte;
        n.style.fontWeight = e.peso;
        l.append(n, el("span", "", e.nota));
      }));
    } else ops.forEach(o => criar(o, l => l.append(el("span", "", o))));

    if (temLivre) {
      livre.id = "livre";
      livre.maxLength = 160;
      livre.placeholder = p.f === "paleta" ? "Já tenho minhas cores: quais são?" : multi && !ops.length ? "Escreva separando por vírgula" : ops.length && multi ? "Outros, separados por vírgula" : "Outra resposta";
      livre.setAttribute("aria-label", livre.placeholder);
      livre.value = r(p.id).outro || "";
      livre.addEventListener("input", () => {
        if (!multi && livre.value.trim()) { entradas.forEach(i => { i.checked = false; }); responder(p, { v: [], outro: livre.value }); }
        else responder(p, { outro: livre.value });
        limite();
        atualizarAvancar(p);
      });
      livre.addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); avancar(); } });
      caixa.append(livre);
    }
    limite();
    return caixa;
  }

  /* ---------- Telas ---------- */

  // Posições: -2 abertura, -1 combinado, 0..n perguntas, n revisão, n+1 enviado.
  function ir(i, semHistorico) {
    clearTimeout(relogio);
    montarPassos();
    const passo = i > atual ? 1 : -1;
    while (passos[i] && !visivel(passos[i])) i += passo;
    atual = i;
    if (i >= passos.length) editando = false;
    if (!enviado) guardar(200); // depois do envio, só uma resposta mudada conta como novidade
    if (!semHistorico) { try { history.pushState({ i }, ""); } catch { /* prévia sem histórico */ } }
    desenhar();
    app.palco.scrollTop = 0;
    window.scrollTo(0, 0);
    const titulo = document.getElementById("pergunta");
    if (titulo) titulo.focus({ preventScroll: true });
  }

  function avancar() {
    const p = passos[atual];
    if (p && p.obrig && !respondida(p)) return;
    montarPassos();
    ir(editando ? passos.length : atual + 1);
  }

  function atualizarAvancar(p) {
    const b = document.getElementById("avancar");
    if (!b) return;
    const ok = respondida(p);
    b.disabled = !!p.obrig && !ok;
    b.textContent = ok || p.obrig ? "Continuar" : "Pular";
    b.classList.toggle("botao--fraco", !ok && !p.obrig);
  }

  function titulo(t, classe) {
    const h = el("h1", classe || "pergunta", t);
    h.id = "pergunta";
    h.tabIndex = -1;
    return h;
  }

  function desenhar() {
    const total = passos.length;
    const tela = el("div", "tela");
    const acoes = el("div", "acoes");
    let fase = "abertura";

    if (atual === -2) {
      const temInicio = Object.keys(respostas).length > 0;
      tela.append(
        titulo(negocio.chamada ? `${negocio.chamada}, o seu site começa nesta conversa.` : "O seu site começa nesta conversa.", "gigante"),
        el("p", "apoio", `Vamos criar ${negocio.projeto}. Antes do visual, queremos entender o seu negócio de verdade: quem escolhe você, por quê e que lugar você quer ocupar. É a nossa reunião, no seu tempo.`)
      );
      acoes.append(botao("Começar", "", () => ir(-1)));
      if (temInicio && voltarPara != null) acoes.append(botao("Continuar de onde parei", "botao--linha", () => ir(voltarPara)));
      tela.append(acoes, el("p", "miudo", "Reserve uns 25 minutos ou responda em partes: dá para pular, voltar e continuar depois, até em outro aparelho. Suas respostas são salvas enquanto você escreve e chegam só à Move. Este link é só seu, então não o compartilhe."));
    } else if (atual === -1) {
      fase = "combinado";
      const g = negocio.semCusto;
      tela.append(
        titulo(g ? "Este projeto é um presente da Move para o seu negócio." : "Antes de começar, veja como vai funcionar.", "grande"),
        el("p", "apoio", g ? "Escolhemos poucos negócios para abrir o nosso portfólio de sites, e o seu é um deles. Você recebe o projeto completo, com a mesma dedicação de um projeto pago." : "Suas respostas guiam o projeto inteiro, dos textos ao visual.")
      );
      if (g) {
        const valor = el("dl", "valor");
        [["Projetos como este vão custar", `a partir de ${VALOR}`], ["Para você, desta vez", "sem custo"]].forEach(([k, v]) => {
          const d = el("div");
          d.append(el("dt", "", k), el("dd", "", v));
          valor.append(d);
        });
        tela.append(valor);
      }
      const lista = el("ol", "acordo");
      const trabalho = [
        ["Estratégia", "Estudamos o seu negócio", "Quem compra, o que faz desistir e o lugar que a sua marca pode ocupar."],
        ["Textos", "Escrevemos cada página", "Com a sua voz e as dúvidas reais de quem procura você. Nada de texto pronto."],
        ["Visual", "Desenhamos para a sua marca", "Cores, letras, imagens e movimento pensados para o seu negócio, sem modelo pronto."],
        ["Construção", "Montamos, testamos e entregamos", "Conferimos cada botão no celular e no computador antes de o site ir ao ar."]
      ];
      trabalho.forEach(([etapa, nome, nota]) => {
        const li = el("li");
        li.append(el("span", "", etapa), el("b", "", nome), el("p", "", nota));
        lista.append(li);
      });
      tela.append(el("h2", "subtitulo", g ? "O que existe por trás do seu site" : "O que a Move faz"), lista);
      if (g) {
        tela.append(
          el("h2", "subtitulo", "O que pedimos em retorno"),
          el("p", "apoio", "Respostas caprichadas agora, porque o site nasce delas. Com o site pronto, um feedback inicial sobre o resultado e o processo. E, se você topar, daqui a alguns meses, conte o que ele mudou no seu negócio.")
        );
      }
      acoes.append(botao("Combinado, vamos lá", "", () => ir(0)));
      tela.append(acoes);
    } else if (atual < total) {
      const p = passos[atual];
      fase = `c${p.cap}`;
      tela.append(el("p", "capitulo", `Parte ${p.cap + 1} de ${PARTES.length}: ${PARTES[p.cap].nome}`), titulo(p.t));
      const ajuda = (!negocio.semCusto && p.dPago) || p.d;
      if (ajuda) { const a = el("p", "apoio", ajuda); a.id = "ajuda"; tela.append(a); }
      tela.append(p.f === "texto" || p.f === "longo" ? campoLongo(p) : campoEscolha(p));
      const b = botao("Continuar", "", avancar);
      b.id = "avancar";
      acoes.append(b);
      tela.append(acoes);
    } else if (atual === total) {
      fase = "revisao";
      tela.append(titulo("Confira e mande para a gente.", "grande"), el("p", "apoio", "Toque em qualquer resposta para mudar."));
      const lista = el("div", "revisao");
      passos.forEach((p, i) => {
        if (!visivel(p)) return;
        const b = el("button", respondida(p) ? "" : "falta");
        b.type = "button";
        b.append(el("span", "", p.r), el("b", "", respondida(p) ? mostrar(p) : p.obrig ? "Falta responder" : "Sem resposta"));
        b.addEventListener("click", () => { editando = true; ir(i); });
        lista.append(b);
      });
      const falta = passos.findIndex(p => p.obrig && visivel(p) && !respondida(p));
      if (falta >= 0) acoes.append(botao("Responder o que falta", "", () => ir(falta)));
      else {
        const erro = el("div", "aviso");
        erro.hidden = true;
        erro.setAttribute("role", "alert");
        const b = botao(enviado ? "Enviar de novo" : "Enviar para a Move", "", async () => {
          if (previa) return ir(total + 1);
          b.disabled = true;
          b.textContent = "Enviando...";
          try { await salvar(true); ir(total + 1); }
          catch (e) {
            b.disabled = false;
            b.textContent = "Tentar de novo";
            const msg = mensagem();
            const copiarTudo = botao("Copiar respostas", "botao--linha", async () => { copiarTudo.textContent = await copiar(msg) ? "Copiado" : "Não deu para copiar"; });
            erro.replaceChildren(el("p", "", `${e.message} Suas respostas continuam guardadas neste aparelho. Se preferir, copie tudo e mande pelo WhatsApp.`), copiarTudo);
            erro.hidden = false;
          }
        });
        acoes.append(b);
        tela.append(erro);
      }
      tela.append(acoes, lista);
    } else {
      fase = "fim";
      const audios = passos.filter(p => visivel(p) && r(p.id).audio);
      tela.append(
        titulo("Recebemos as suas respostas.", "gigante"),
        el("p", "apoio", "Agradecemos por contar tanto do seu negócio. Vamos estudar cada resposta e chamar você para o próximo passo."),
        el("p", "apoio", "Enquanto isso, mande para a gente pelo WhatsApp:")
      );
      const ul = el("ul", "lembretes");
      audios.forEach(p => ul.append(el("li", "", `O áudio sobre: ${p.t}`)));
      ul.append(el("li", "", "O logo e as fotos que você já tiver"), el("li", "", "Prints ou links do que você acha bonito"));
      const a = el("a", "botao", "Abrir o WhatsApp");
      a.href = zap(`Oi, Move! Respondi o formulário do site (${(r("nome").v || negocio.nome || "").trim()}). Vou mandar os materiais por aqui.`);
      a.target = "_blank";
      a.rel = "noopener";
      acoes.append(a, botao("Rever respostas", "botao--linha", () => ir(total)));
      tela.append(ul, acoes);
    }

    document.documentElement.dataset.fase = fase;
    app.palco.replaceChildren(tela);
    app.voltar.hidden = atual === -2 || atual > total;
    app.progresso.hidden = atual < 0 || atual > total;
    app.barra.style.transform = `scaleX(${total ? Math.max(0, atual) / total : 0})`;
    app.barra.parentElement.setAttribute("aria-valuenow", String(total ? Math.round((Math.max(0, atual) / total) * 100) : 0));
    app.mini.hidden = atual < 0 || atual > total;
    if (passos[atual]) atualizarAvancar(passos[atual]);
    desenharEsboco();
  }

  let voltarPara = null; // tela em que a pessoa parou na visita anterior
  let editando = false;  // veio da revisão: "Continuar" volta para ela

  /* ---------- Início ---------- */

  /* Tela única para link errado, desligado ou sem conexão. */
  function recado(raiz, t, nota, rotulo, acao) {
    const palco = el("main", "palco palco--so"), tela = el("div", "tela"), acoes = el("div", "acoes");
    acoes.append(botao(rotulo, "", acao));
    tela.append(titulo(t, "grande"), el("p", "apoio", nota), acoes);
    palco.append(tela);
    raiz.replaceChildren(palco);
  }

  async function iniciar(raiz) {
    base = document.documentElement.dataset.base || "";
    const m = /^#([\w-]{43})(\.previa)?$/.exec(location.hash);
    const semLink = () => recado(raiz, "Este formulário abre pelo link que a Move enviou.", "Confira se o endereço veio completo ou peça o seu link para a gente.", "Falar com a Move", () => { location.href = zap("Oi, Move! Quero o link do meu formulário."); });
    if (!m) return semLink();
    token = m[1];
    previa = !!m[2];
    let vindo;
    try { vindo = await chamar({ acao: "abrir_formulario", previa }); }
    catch (e) {
      if (e.status === 404) return semLink();
      return recado(raiz, "Não conseguimos abrir agora.", "Pode ser a conexão. Suas respostas continuam guardadas.", "Tentar de novo", () => location.reload());
    }
    negocio = lerFicha(vindo.ficha);
    respostas = vindo.respostas;
    versao = vindo.versao;
    enviado = vindo.enviado;
    chave = `move-briefing-${token.slice(0, 16)}`;
    voltarPara = vindo.posicao >= 0 ? vindo.posicao : null;
    if (!previa) {
      try {
        // O aparelho tem algo que ainda não chegou ao servidor, e nada mais novo entrou por outro aparelho.
        const salvo = JSON.parse(localStorage.getItem(chave));
        if (salvo && salvo.mudou && salvo.versao === versao) { respostas = salvo.respostas; voltarPara = salvo.atual >= 0 ? salvo.atual : null; mudou = true; }
      } catch { /* segue com o que veio do servidor */ }
      addEventListener("pagehide", () => { if (mudou) chamar({ acao: "salvar_formulario", dados: pacote(false), saindo: true }).catch(() => {}); });
    }

    raiz.innerHTML = `
      <img class="fundo-m" src="${base}marca/m-inteiro.webp" alt="">
      <header class="topo">
        <button class="voltar" type="button" hidden aria-label="Voltar para a tela anterior"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button>
        <img class="logo logo--claro" src="${base}marca/move-claro.webp" alt="Move Agência Digital" width="320" height="79">
        <img class="logo logo--azul" src="${base}marca/move-azul.webp" alt="" width="320" height="79">
        <span class="salvo" role="status"></span>
        <div class="progresso" role="progressbar" aria-label="Progresso" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      </header>
      <main class="palco"></main>
      <aside class="vitrine"><p class="vitrine__nota">Esboço ilustrativo. O site final é criado a partir das suas respostas.</p></aside>
      <button class="mini" type="button" hidden aria-label="Ver o esboço do site"><span>Ver esboço</span></button>`;
    const q = s => raiz.querySelector(s);
    app = { palco: q(".palco"), voltar: q(".voltar"), progresso: q(".progresso"), barra: q(".progresso i"), mini: q(".mini"), vitrine: q(".vitrine"), salvo: q(".salvo") };
    if (previa) avisarSalvo("Prévia: nada é gravado");
    esboco = new Esboco();
    app.vitrine.prepend(esboco.raiz);

    app.voltar.addEventListener("click", () => ir(atual - 1));
    cartaz = aberto => { document.documentElement.toggleAttribute("data-esboco", aberto); app.mini.firstChild.textContent = aberto ? "Voltar à pergunta" : "Ver esboço"; };
    cartaz(false);
    app.mini.addEventListener("click", () => cartaz(!document.documentElement.hasAttribute("data-esboco")));
    window.onpopstate = e => { cartaz(false); ir(e.state && Number.isInteger(e.state.i) ? e.state.i : -2, true); };

    const respostasIniciais = Object.keys(respostas).length;
    atual = -2;
    montarPassos();
    if (voltarPara != null && (!respostasIniciais || voltarPara > passos.length)) voltarPara = respostasIniciais ? passos.length : null;
    desenhar();
    if (mudou) guardar(0);
  }

  addEventListener("hashchange", () => location.reload());
  return { iniciar };
})();
