/* Página montar: gera o link de um briefing personalizado. A ficha vai dentro do próprio link, nada é guardado. */
{
  const SITE = "https://www.moveagencia.com.br/projeto/";
  const q = id => document.getElementById(id);
  const form = q("ficha");

  Object.entries(TIPOS).forEach(([k, t], i) => {
    const l = el("label", "opcao");
    const r = el("input");
    r.type = "radio"; r.name = "t"; r.value = k; r.checked = i === 0;
    l.append(r, el("span", "", t.rotulo));
    q("tipos").append(l);
  });

  const codificar = f => {
    let b = "";
    new TextEncoder().encode(JSON.stringify(f)).forEach(x => { b += String.fromCharCode(x); });
    return btoa(b).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };

  const convite = (pessoa, projeto, gratis, link) =>
    `Oi${pessoa ? `, ${pessoa}` : ""}! ${gratis ? `Escolhi o seu negócio para abrir o portfólio de sites da Move. Vamos criar ${projeto}, com estratégia, textos e visual feitos para você. Projetos como este vão custar a partir de ${VALOR}, e o seu será sem custo. Em retorno, quero o seu feedback sincero.` : `Vamos criar ${projeto}.`}\n\n` +
    `Em vez de marcar reunião, preparei uma conversa para você responder no seu tempo. São perguntas sobre o negócio, quem compra e o que você quer transmitir. Dá para fazer em partes, e o esboço do site vai aparecendo enquanto você responde:\n\n${link}`;

  const ficha = () => {
    const d = new FormData(form);
    const v = n => String(d.get(n) || "").trim();
    return { c: v("c"), n: v("n"), t: v("t"), p: v("p"), i: v("i").split(/[,;\n]/).map(s => s.trim()).filter(Boolean).slice(0, 10), g: d.get("g") ? 1 : 0 };
  };

  let link = "";
  const pintar = () => {
    const f = ficha();
    link = `${SITE}#p=${codificar(f)}`;
    q("texto").textContent = convite(f.c, f.p || "o seu site", f.g, link);
    q("abrir").href = `../#p=${codificar(f)}`;
  };
  form.addEventListener("input", pintar);
  form.addEventListener("submit", e => e.preventDefault());

  const copiar = async (botao, t) => {
    const antes = botao.dataset.antes || (botao.dataset.antes = botao.textContent);
    try { await navigator.clipboard.writeText(t); botao.textContent = "Copiado"; } catch { botao.textContent = "Não deu para copiar"; }
    setTimeout(() => { botao.textContent = antes; }, 2000);
  };
  q("copiar-convite").addEventListener("click", e => copiar(e.currentTarget, q("texto").textContent));
  q("copiar-link").addEventListener("click", e => copiar(e.currentTarget, link));

  [["leticia", "leticia-sampaio/", "Dra. Letícia Sampaio"], ["beatriz", "beatriz/", "Moda praia da Beatriz"], ["pipocaria", "pipocaria/", "Pipocaria gourmet"], ["geral", "", "Versão geral, para qualquer negócio"]].forEach(([id, pasta, nome]) => {
    const n = NEGOCIOS[id];
    const li = el("li");
    const a = el("a", "", "Abrir");
    a.href = `../${pasta}`; a.target = "_blank"; a.rel = "noopener";
    const b = el("button", "", "Copiar convite");
    b.type = "button";
    b.addEventListener("click", () => copiar(b, convite(n.chamada, n.projeto, n.semCusto, SITE + pasta)));
    li.append(el("b", "", nome), a, b);
    q("prontos").append(li);
  });
  pintar();
}
