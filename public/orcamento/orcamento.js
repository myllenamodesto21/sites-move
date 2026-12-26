/* Página do orçamento: abre pelo link privado (#<código>) e mostra só as seções preenchidas. */
(() => {
  const API = "/api/site/visitante/";
  const CONTATO = { whatsapp: "559284135839", exibicao: "+55 92 8413-5839" };
  const raiz = document.getElementById("orcamento");

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* *asteriscos* viram destaque nos títulos. */
  const forte = s => esc(s).replace(/\*([^*]+)\*/g, "<strong>$1</strong>");
  const zap = msg => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(msg)}`;
  const dois = n => String(n).padStart(2, "0");
  const dia = iso => iso ? iso.split("-").reverse().join("/") : "";
  const lista = v => Array.isArray(v) ? v : [];
  const cheio = v => typeof v === "string" && v.trim() !== "";

  function recado(t, nota, rotulo, href) {
    raiz.innerHTML = `<main class="recado"><h1>${esc(t)}</h1><p>${esc(nota)}</p><a class="btn light" href="${esc(href)}">${esc(rotulo)}</a></main>`;
  }

  async function chamar(corpo) {
    const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, referrerPolicy: "no-referrer", body: JSON.stringify(corpo) });
    const dados = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(dados.erro || "Não foi possível agora."), { status: r.status });
    return dados;
  }

  function pagina(d, previa) {
    const c = d.conteudo;
    let n = 0;
    const cabeca = (nome, titulo, intro) => `<div class="sec-head"><div class="eyebrow">${dois(++n)} · ${esc(nome)}</div><h2>${forte(titulo)}</h2><p>${esc(intro)}</p></div>`;
    const itens = v => lista(v).map(x => `<li>${esc(x)}</li>`).join("");
    const secoes = [];

    const leitura = lista(c.leitura);
    if (leitura.length) secoes.push(`<section><div class="wrap">${cabeca("Leitura", c.leituraTitulo, c.leituraIntro)}
      <div class="reads">${leitura.map(i => `<article class="read"><span class="badge ${i.tipo === "Hipótese" ? "hipotese" : "observado"}">${i.tipo === "Hipótese" ? "Hipótese" : "Observado"}</span><h3>${esc(i.titulo)}</h3><p>${esc(i.texto)}</p></article>`).join("")}</div>
      <p class="legend">Observado: o que você contou ou o que está público. Hipótese: leitura provável, que confirmamos juntos.</p></div></section>`);

    const caminho = lista(c.caminho);
    if (caminho.length) secoes.push(`<section class="dark"><div class="wrap">${cabeca("O caminho", c.caminhoTitulo, c.caminhoIntro)}
      <div class="path" style="--n:${caminho.length}">${caminho.map((s, i) => `<div class="step"><div class="dot">${i + 1}</div><h3>${esc(s.nome)}</h3><div class="where">${esc(s.onde)}</div><p>${esc(s.texto)}</p></div>`).join("")}</div></div></section>`);

    const blocos = lista(c.blocos), paginas = lista(c.paginas), entregas = lista(c.entregas);
    if (blocos.length || paginas.length || entregas.length) secoes.push(`<section><div class="wrap">${cabeca("O que entregamos", c.entregasTitulo, c.entregasIntro)}
      ${blocos.length || paginas.length ? `<article class="site-feature"><div class="sf-text"><h3>${forte(c.siteTitulo)}</h3><p class="sf-lead">${esc(c.siteTexto)}</p>
        <div class="sf-blocks">${blocos.map(b => `<div><h4>${esc(b.titulo)}</h4><p>${esc(b.texto)}</p></div>`).join("")}</div></div>
        ${paginas.length ? `<div class="sitemap"><div class="browser"><div class="bar"><i></i><i></i><i></i><span>${esc(d.negocio)}</span></div><ul class="pages">${paginas.map(p => `<li><strong>${esc(p.nome)}</strong><small>${esc(p.tipo)}</small></li>`).join("")}</ul></div><p class="sm-note">Mapa ilustrativo das páginas.</p></div>` : ""}</article>` : ""}
      ${entregas.length ? `<div class="deliv">${entregas.map(e => `<article class="card"><div class="kicker"><span>${esc(e.canal)}</span></div><h3>${esc(e.titulo)}</h3><p class="why">${esc(e.texto)}</p><ul>${itens(e.lista)}</ul></article>`).join("")}</div>` : ""}</div></section>`);

    const etapas = lista(c.etapas);
    if (etapas.length) secoes.push(`<section><div class="wrap">${cabeca("Etapas", c.etapasTitulo, "")}
      <ol class="proc">${etapas.map((s, i) => `<li><span class="n">${dois(i + 1)}</span><h3>${esc(s.nome)}</h3><p>${esc(s.texto)}</p></li>`).join("")}</ol></div></section>`);

    const quem = [["move", "A Move", c.fazMove], ["client", "Você", c.fazCliente], ["out", "Não inclui", c.naoInclui]].filter(q => lista(q[2]).length);
    if (quem.length) secoes.push(`<section><div class="wrap">${cabeca("Combinados", "Quem faz *o quê*", "Responsabilidades claras desde o início, para o projeto andar no prazo.")}
      <div class="duo">${quem.map(([k, t, v]) => `<div class="${k}"><h3>${t}</h3><ul>${itens(v)}</ul></div>`).join("")}</div></div></section>`);

    const condicoes = lista(c.condicoes).map(x => [x.nome, x.texto]);
    if (d.valido_ate) condicoes.push(["Validade", `Proposta válida até ${dia(d.valido_ate)}`]);
    const presente = cheio(c.valorNota) ? c.valorNota : "";
    secoes.push(`<section class="invest" id="investimento"><div class="wrap inv"><div>
      <div class="price-label">Investimento${cheio(c.servico) ? ` · ${esc(c.servico)}` : ""}</div>
      <div class="price">${/^\d/.test(c.valor) ? "<small>R$</small>" : ""}${esc(c.valor)}</div><p class="price-sub">${esc(presente)}</p>
      <div class="ctas" id="acoes"></div><p class="estado" id="estado" role="status" hidden></p>
      <p class="contact-line" style="margin-top:14px">Dúvidas? Fale com a Move no WhatsApp <b>${CONTATO.exibicao}</b></p></div>
      ${condicoes.length ? `<div class="terms"><dl>${condicoes.map(([k, v]) => `<div class="row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>` : ""}</div></section>`);

    if (cheio(c.conviteTitulo)) secoes.push(`<section class="pitch"><div class="wrap so-texto"><div><div class="eyebrow">Depois do projeto</div><h2>${forte(c.conviteTitulo)}</h2><p class="lead">${esc(c.conviteTexto)}</p>
      <ul>${lista(c.convitePontos).map((p, i) => `<li><b>${dois(i + 1)}</b><span>${esc(p)}</span></li>`).join("")}</ul>
      <div class="ctas"><a class="btn light" target="_blank" rel="noopener" href="${esc(zap(`Oi, Move! Sou de ${d.negocio} e quero conhecer a Gestão de Redes Sociais.`))}">Quero conhecer a Gestão</a></div></div></div></section>`);

    raiz.innerHTML = `${previa ? '<p class="faixa-previa">Prévia da Move: esta visita não conta e a aprovação fica desligada.</p>' : ""}
      <header class="top"><div class="wrap"><a class="logo" href="/" aria-label="Move Agência Digital"><img src="/marca/move-claro.webp" alt="Move"></a>
        <div class="top-meta"><span>Proposta para <b>${esc(d.negocio)}</b></span><span>${dia(d.data)}</span>${d.valido_ate ? `<span>Válida até ${dia(d.valido_ate)}</span>` : ""}</div></div></header>
      <main><div class="hero"><div class="wrap"><div class="hero-text"><div class="eyebrow">Proposta Move${cheio(c.servico) ? ` · ${esc(c.servico)}` : ""}</div>
        <h1>${forte(c.capaTitulo)}</h1><p class="hero-sub">${esc(c.capaTexto)}</p>
        <div class="hero-tags">${lista(c.destaques).map((t, i) => `<span class="tag${i ? "" : " solid"}">${esc(t)}</span>`).join("")}</div></div>
        <div class="hero-m" aria-hidden="true"><img src="/projeto/marca/m-inteiro.webp" alt=""></div></div></div>${secoes.join("")}</main>
      <footer><div class="wrap"><a class="logo" href="/" aria-label="Move Agência Digital"><img src="/marca/move-claro.webp" alt="Move"></a><div>Move Agência Digital · moveagencia.com.br · @moveagencia.com.br</div></div></footer>
      <dialog id="confirmar" aria-labelledby="confirmar-t"><h2 id="confirmar-t">Aprovar esta proposta?</h2><p>A Move recebe o aviso na hora e chama você para combinar o início.</p>
        <div class="ctas"><button class="btn primary" type="button" id="sim">Aprovar</button><button class="btn ghost" type="button" id="nao">Ainda não</button></div></dialog>`;
    document.title = `Proposta para ${d.negocio} | Move`;
  }

  function acoes(d, token, previa) {
    const caixa = document.getElementById("acoes"), estado = document.getElementById("estado"), janela = document.getElementById("confirmar");
    const dizer = t => { estado.textContent = t; estado.hidden = false; };
    const conversar = (rotulo, msg) => { caixa.innerHTML = `<a class="btn primary" target="_blank" rel="noopener" href="${esc(zap(msg))}">${esc(rotulo)}</a>`; };
    const aprovado = () => { conversar("Combinar o início pelo WhatsApp", `Oi, Move! Aprovei a proposta de ${d.negocio}. Vamos combinar o início?`); dizer("Proposta aprovada. A Move já recebeu o aviso."); };
    if (d.aprovado) return aprovado();
    if (d.vencido) { conversar("Pedir uma proposta atualizada", `Oi, Move! A proposta de ${d.negocio} venceu. Pode atualizar?`); return dizer(`Esta proposta venceu em ${dia(d.valido_ate)}.`); }
    caixa.innerHTML = '<button class="btn primary" type="button">Aprovar a proposta</button>';
    const b = caixa.firstChild, sim = document.getElementById("sim");
    b.disabled = previa;
    b.addEventListener("click", () => janela.showModal());
    document.getElementById("nao").addEventListener("click", () => janela.close());
    sim.addEventListener("click", async () => {
      sim.disabled = true;
      try { await chamar({ acao: "aprovar_orcamento", token }); aprovado(); }
      catch (e) { dizer(e.message); }
      sim.disabled = false;
      janela.close();
    });
  }

  async function abrir() {
    const m = /^#([\w-]{43})(\.previa)?$/.exec(location.hash);
    const semLink = () => recado("Esta proposta abre pelo link que a Move enviou.", "Confira se o endereço veio completo ou peça o seu link para a gente.", "Falar com a Move", zap("Oi, Move! Quero o link da minha proposta."));
    if (!m) return semLink();
    try {
      const d = await chamar({ acao: "abrir_orcamento", token: m[1], previa: !!m[2] });
      pagina(d, !!m[2]);
      acoes(d, m[1], !!m[2]);
    } catch (e) {
      if (e.status === 404) return semLink();
      recado("Não conseguimos abrir agora.", "Pode ser a conexão. Tente de novo em instantes.", "Tentar de novo", location.pathname + location.hash);
      raiz.querySelector("a").addEventListener("click", ev => { ev.preventDefault(); location.reload(); });
    }
  }
  addEventListener("hashchange", () => location.reload());
  abrir();
})();
