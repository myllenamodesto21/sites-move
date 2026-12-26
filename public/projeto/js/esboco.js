/* Esboço do site: um celular que se monta conforme as respostas. Só usa textContent para o que a pessoa digita. */

const SVG = "http://www.w3.org/2000/svg";

function el(tag, classe, texto) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto != null) n.textContent = texto;
  return n;
}

function svg(tag, atributos, pai) {
  const n = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(atributos)) n.setAttribute(k, v);
  if (pai) pai.append(n);
  return n;
}

/* Desenhos da abertura, nas cores da paleta (classes c1 a c4 no CSS). */
const ARTES = {
  curvas(s) {
    for (let i = 0; i < 9; i++) {
      svg("path", { class: "traco", d: `M${-20 + i * 9} 230 C ${60 + i * 12} ${190 - i * 6}, ${40 + i * 16} ${90 - i * 4}, ${190 + i * 13} ${-10 + i * 5}`, style: `--i:${i}` }, s);
    }
    svg("circle", { class: "c3 respira", cx: 226, cy: 150, r: 46 }, s);
    svg("circle", { class: "c4", cx: 248, cy: 172, r: 34 }, s);
  },
  ondas(s) {
    svg("circle", { class: "c3 respira", cx: 214, cy: 74, r: 38 }, s);
    [["c4", 118, 0], ["c2 meia", 148, 1], ["c4", 174, 2]].forEach(([classe, y, i]) => {
      let d = `M-300 ${y}`;
      for (let x = -300; x < 600; x += 100) d += ` q 25 -20 50 0 t 50 0`;
      svg("path", { class: `${classe} onda`, d: `${d} V240 H-300 Z`, style: `--i:${i}` }, s);
    });
  },
  pipoca(s) {
    svg("rect", { class: "c4", width: 300, height: 230 }, s);
    const pipoca = (x, y, e, i) => {
      const fora = svg("g", { transform: `translate(${x} ${y}) scale(${e})` }, s);
      const g = svg("g", { class: "estoura", style: `--i:${i}` }, fora);
      [[-11, -4, 12], [9, -9, 13], [12, 8, 11], [-6, 10, 12], [0, 0, 12]].forEach(([cx, cy, r]) => svg("circle", { class: "milho", cx, cy, r }, g));
      svg("path", { class: "casca", d: "M-6 3 q 6 7 13 -1 q -5 -4 -13 1z" }, g);
    };
    [[62, 62, .8], [126, 34, .62], [196, 58, .95], [246, 26, .6], [96, 112, .7], [160, 104, .85], [232, 112, .75]].forEach(([x, y, e], i) => pipoca(x, y, e, i));
    svg("path", { class: "c3", d: "M88 232 L74 150 H226 L212 232 Z" }, s);
    [0, 1, 2].forEach(i => svg("path", { class: "c1", d: `M${100 + i * 40} 150 h20 l${-3 + i * -1} 82 h-14 Z` }, s));
    [[92, 146, .72], [122, 138, .85], [154, 144, .8], [184, 136, .82], [210, 146, .7]].forEach(([x, y, e], i) => pipoca(x, y, e, i + 7));
  },
  formas(s) {
    svg("circle", { class: "c3 respira", cx: 206, cy: 84, r: 54 }, s);
    svg("rect", { class: "c4", x: 62, y: 112, width: 104, height: 130, rx: 52 }, s);
    svg("path", { class: "c3", d: "M170 240 a56 56 0 0 1 112 0 Z" }, s);
    svg("circle", { class: "traco", cx: 114, cy: 74, r: 30 }, s);
  }
};

class Esboco {
  constructor() {
    this.raiz = el("div", "esboco");
    this.raiz.setAttribute("aria-hidden", "true");
    this.tela = el("div", "esboco__tela");
    this.raiz.append(this.tela);
    this.anterior = {};
  }

  /* dados: { nome, arte, foto, paleta, estilo, frases[], acao, itens[] } */
  desenhar(d) {
    const cores = PALETAS[d.paleta].cores;
    cores.forEach((c, i) => this.raiz.style.setProperty(`--c${i + 1}`, c));
    const estilo = ESTILOS[d.estilo] || ESTILOS.moderno;
    this.raiz.style.setProperty("--ef", estilo.fonte);
    this.raiz.style.setProperty("--ep", estilo.peso);
    this.raiz.style.setProperty("--er", estilo.raio);
    this.raiz.dataset.estilo = d.estilo || "moderno";

    const novo = (chave, valor) => {
      const mudou = JSON.stringify(this.anterior[chave]) !== JSON.stringify(valor);
      this.anterior[chave] = valor;
      return mudou ? " novo" : "";
    };

    const topo = el("div", "es-topo");
    topo.append(d.nome ? el("b", "es-nome" + novo("nome", d.nome), d.nome) : el("span", "vazio vazio--nome"), el("i", "es-menu"));

    const heroi = el("div", "es-heroi");
    if (d.foto) {
      const f = el("img", "es-foto");
      f.src = d.foto;
      f.alt = "";
      heroi.append(f);
    } else {
      const s = svg("svg", { viewBox: "0 0 300 230", class: "es-arte", preserveAspectRatio: "xMidYMax slice" });
      (ARTES[d.arte] || ARTES.formas)(s);
      heroi.append(s);
    }

    const texto = el("div", "es-texto");
    if (d.frases.length) {
      const h = el("p", "es-titulo" + novo("frases", d.frases));
      d.frases.forEach(f => h.append(el("span", "", `${f}.`)));
      texto.append(h);
    } else texto.append(el("span", "vazio vazio--titulo"), el("span", "vazio vazio--titulo curto"));
    texto.append(d.acao ? el("span", "es-botao" + novo("acao", d.acao), d.acao) : el("span", "vazio vazio--botao"));

    const grade = el("div", "es-grade");
    const mudouItens = novo("itens", d.itens);
    const itens = d.itens.slice(0, 4);
    for (let i = 0; i < 4; i++) {
      const c = el("div", itens[i] ? "es-cartao" + mudouItens : "es-cartao es-cartao--vazio");
      c.style.setProperty("--i", i);
      if (itens[i]) c.append(el("span", "", i === 3 && d.itens.length > 4 ? `e mais ${d.itens.length - 3}` : itens[i]));
      grade.append(c);
    }

    this.tela.replaceChildren(topo, heroi, texto, grade);
  }
}
