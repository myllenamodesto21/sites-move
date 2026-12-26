/* Testa /gestao/, /projeto/ e /orcamento/ com um servidor de mentira no lugar do Sistema Move: node testes/gestao.cjs [pasta das fotos] */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PUBLICO = path.join(__dirname, '../public'), FOTOS = process.argv[2];
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) process.exitCode = 1; };
const TIPOS_ARQ = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const token = () => crypto.randomBytes(33).toString('base64url').slice(0, 43);
const agora = () => new Date().toISOString();
const linha = x => ({ id: crypto.randomUUID(), token: token(), ativo: true, criado_em: agora(), ...x });
const form = (negocio, ficha) => linha({ negocio, ficha, respostas: {}, posicao: -2, versao: 0, resumo: [], respondidas: 0, total: 0, parte: '', aberto_em: null, comecou_em: null, respondido_em: null, enviado_em: null });
const bd = { logado: false, fora: false, formularios: [form('Doceria Exemplo', { tipo: 'comida', chamada: 'Júlia', nome: 'Doceria Exemplo', projeto: 'o site da sua doceria', semCusto: true, opcoes: { itens: ['Bolos', 'Doces finos'] } }), form('Clínica Exemplo', { tipo: 'saude', projeto: 'um site', semCusto: false, opcoes: {} })], orcamentos: [] };

function visitante(c) {
  const achar = l => l.find(x => x.token === c.token && x.ativo);
  if (c.acao.endsWith('formulario')) {
    const f = achar(bd.formularios);
    if (!f) return [404, { erro: 'Este link não vale mais.' }];
    if (c.acao === 'abrir_formulario') {
      if (c.previa) return [200, { ficha: f.ficha, respostas: {}, posicao: -2, versao: 0, enviado: false }];
      f.aberto_em ||= agora();
      return [200, { ficha: f.ficha, respostas: f.respostas, posicao: f.posicao, versao: f.versao, enviado: !!f.enviado_em }];
    }
    const { enviar, ...d } = c.dados;
    Object.assign(f, d, { versao: f.versao + 1, respondido_em: agora() });
    f.comecou_em ||= agora();
    if (enviar) f.enviado_em = f.respondido_em;
    return [200, { versao: f.versao }];
  }
  const o = achar(bd.orcamentos);
  if (!o) return [404, { erro: 'Este link não vale mais.' }];
  if (c.acao === 'aprovar_orcamento') { o.aprovado_em = agora(); return [200, { ok: true }]; }
  if (!c.previa) o.visto_em ||= agora();
  return [200, { negocio: o.negocio, conteudo: o.conteudo, data: o.criado_em.slice(0, 10), valido_ate: o.valido_ate, vencido: !!o.valido_ate && o.valido_ate < agora().slice(0, 10), aprovado: !!o.aprovado_em }];
}
function gestao(c) {
  if (c.acao === 'entrar') { if (c.senha !== 'certa') return [401, { erro: 'E-mail ou senha não conferem.' }]; bd.logado = true; }
  if (c.acao === 'sair') { bd.logado = false; return [200, { ok: true }]; }
  if (!bd.logado) return [401, { erro: 'Entre de novo para continuar.', entrar: true }];
  const tabela = c.tipo === 'orcamento' ? 'orcamentos' : 'formularios', x = bd[tabela].find(i => i.id === c.id);
  let novo;
  if (c.acao === 'criar_formulario') { const f = form(c.negocio, c.ficha); bd.formularios.unshift(f); novo = f.id; }
  if (c.acao === 'salvar_orcamento') {
    let o = bd.orcamentos.find(i => i.id === c.id);
    if (!o) bd.orcamentos.unshift(o = linha({ visto_em: null, aprovado_em: null }));
    Object.assign(o, { negocio: c.negocio, conteudo: c.conteudo, valido_ate: c.valido_ate || null }); novo = o.id;
  }
  if (c.acao === 'trocar_link') x.token = token();
  if (c.acao === 'ativar') x.ativo = c.ativo;
  if (c.acao === 'excluir') bd[tabela] = bd[tabela].filter(i => i !== x);
  return [200, { nome: 'Teste', formularios: bd.formularios, orcamentos: bd.orcamentos, novo }];
}
const servidor = http.createServer((q, r) => {
  const rota = new URL(q.url, 'http://x').pathname;
  if (q.method === 'POST') {
    let t = '';
    q.on('data', p => { t += p; }).on('end', () => {
      if (bd.fora) return q.socket.destroy();
      const [s, corpo] = (rota.includes('visitante') ? visitante : gestao)(JSON.parse(t));
      r.writeHead(s, { 'Content-Type': 'application/json' }).end(JSON.stringify(corpo));
    });
    return;
  }
  const arq = path.join(PUBLICO, rota.endsWith('/') ? rota + 'index.html' : rota);
  if (!arq.startsWith(PUBLICO) || !fs.existsSync(arq)) return r.writeHead(404).end();
  r.writeHead(200, { 'Content-Type': TIPOS_ARQ[path.extname(arq)] || 'application/octet-stream' }).end(fs.readFileSync(arq));
});

servidor.listen(0, async () => {
  const B = `http://localhost:${servidor.address().port}`;
  const b = await chromium.launch();
  const aba = async (largura, altura = 844) => {
    const c = await b.newContext({ viewport: { width: largura, height: altura }, reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
    const p = await c.newPage();
    p.setDefaultTimeout(6000);
    p.on('pageerror', e => ok(false, 'erro JS: ' + e.message));
    return p;
  };
  const foto = async (p, nome, inteira = true) => {
    const sobra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (sobra > 0) ok(false, `${nome}: passa ${sobra}px da largura`);
    if (FOTOS) await p.screenshot({ path: path.join(FOTOS, nome + '.png'), fullPage: inteira });
  };
  const ve = (p, s) => p.waitForSelector(s).then(() => true, () => false);
  const colado = p => p.evaluate(() => navigator.clipboard.readText());
  try {
    // 1. gestão: entrar
    let g = await aba(390);
    await g.goto(B + '/gestao/');
    await g.fill('[name=email]', 'a@b.c'); await g.fill('[name=senha]', 'errada'); await g.click('text=Entrar');
    ok(await ve(g, 'text=E-mail ou senha não conferem'), 'senha errada não entra');
    await foto(g, 'g-entrar');
    await g.fill('[name=senha]', 'certa'); await g.click('button:has-text("Entrar")');
    await g.waitForSelector('text=Ainda não abriu');
    await foto(g, 'g-formularios');
    await g.click('text=Doceria Exemplo');
    await g.click('text=Copiar convite');
    const convite = await colado(g);
    ok(convite.includes('/projeto/#' + bd.formularios[0].token) && convite.includes('R$ 1.500') && !convite.includes(bd.formularios[1].token), 'convite leva só o link daquele negócio');
    await foto(g, 'g-formulario');

    // 2. formulário: sem código, código errado, prévia
    const p = await aba(390);
    for (const fim of ['', '#' + 'x'.repeat(43)]) {
      await p.goto('about:blank'); await p.goto(B + '/projeto/' + fim);
      ok(await p.locator('text=abre pelo link que a Move enviou').isVisible(), 'formulário não abre ' + (fim ? 'com código errado' : 'sem código'));
    }
    await foto(p, 'f-semlink');
    const F = bd.formularios[0];
    await p.goto('about:blank'); await p.goto(`${B}/projeto/#${F.token}.previa`);
    await p.click('text=Começar'); await p.click('text=Combinado, vamos lá');
    await p.waitForTimeout(1600);
    ok(!F.aberto_em && !F.comecou_em && await p.locator('text=Prévia: nada é gravado').isVisible(), 'prévia não conta nem grava');

    // 3. responder, retomar em outro aparelho, ficar sem conexão e enviar
    const responder = async (pg, ate) => {
      for (let i = 0; i < ate; i++) {
        if (await pg.locator('.revisao').count()) return true;
        const h = await pg.textContent('#pergunta');
        if (await pg.locator('#campo').count()) { await pg.fill('#campo', 'Resposta com acentuação: não, é.'); await pg.click('#avancar'); }
        else {
          const op = pg.locator('.opcao'), n = await op.count();
          if (n) await op.nth(Math.min(1, n - 1)).click(); else if (await pg.locator('#livre').count()) await pg.fill('#livre', 'Kits');
          if (await pg.locator('#avancar').isVisible().catch(() => false)) await pg.click('#avancar').catch(() => {});
        }
        await pg.waitForFunction(a => document.querySelector('#pergunta')?.textContent !== a, h).catch(() => ok(false, 'parou em: ' + h));
      }
      return false;
    };
    await p.goto('about:blank'); await p.goto(`${B}/projeto/#${F.token}`);
    await foto(p, 'f-abertura', false);
    await p.click('text=Começar'); await foto(p, 'f-combinado'); await p.click('text=Combinado, vamos lá');
    await responder(p, 8); await p.waitForTimeout(1500);
    ok(F.respondidas === 8 && F.versao > 0, `respostas salvas aos poucos (${F.respondidas} de ${F.total})`);
    await foto(p, 'f-pergunta', false);
    const outro = await aba(1440, 900);
    await outro.goto(`${B}/projeto/#${F.token}`); await outro.click('text=Continuar de onde parei');
    bd.fora = true;
    await responder(outro, 3); await outro.waitForTimeout(1500);
    ok(await outro.locator('text=Sem conexão, guardado neste aparelho').isVisible(), 'avisa que está sem conexão');
    const antes = F.versao;
    await outro.reload(); ok(await outro.locator('text=Não conseguimos abrir agora').isVisible(), 'sem conexão ao abrir');
    bd.fora = false;
    await outro.click('text=Tentar de novo'); await outro.click('text=Continuar de onde parei'); await outro.waitForTimeout(1500);
    ok(F.respondidas === 11 && F.versao > antes, 'o que ficou no aparelho chega quando a conexão volta');
    ok(await responder(outro, 70), 'chega à revisão');
    await foto(outro, 'f-revisao');
    bd.fora = true; await outro.click('text=Enviar para a Move');
    ok(await ve(outro, 'text=Copiar respostas'), 'envio sem conexão oferece copiar'); bd.fora = false;
    await outro.click('text=Tentar de novo'); await outro.waitForSelector('text=Recebemos as suas respostas');
    ok(!!F.enviado_em && F.resumo.length === F.respondidas, `recebido com ${F.resumo.length} respostas`);
    await foto(outro, 'f-fim');
    ok(!bd.formularios[1].comecou_em, 'o outro formulário não foi tocado');

    // 4. gestão: ver respostas e criar orçamento a partir delas
    await g.reload(); await g.waitForSelector('text=Copiar respostas');
    await g.click('text=Copiar respostas');
    ok((await colado(g)).includes('acentuação'), 'copia as respostas');
    await foto(g, 'g-respostas');
    const d = await aba(1440, 900);
    await d.goto(B + '/gestao/'); await d.waitForSelector('text=Doceria Exemplo'); ok(await d.locator('.estado--novo').isVisible(), 'aparece como recebido'); await foto(d, 'g-lista-pc');
    await d.goto(B + `/gestao/?orcamento=novo&de=${F.id}`); await d.waitForSelector('text=Criar orçamento');
    ok(await d.locator('main form input').first().inputValue() === 'Doceria Exemplo', 'orçamento já nasce com o nome');
    await d.click('text=Criar orçamento'); ok(await d.locator('text=Preencha o nome do negócio e o valor').isVisible(), 'não salva sem valor');
    await d.getByLabel('Valor', { exact: false }).first().fill('1.800');
    await d.click('summary:has-text("Leitura do negócio")'); await d.click('text=Adicionar leitura');
    await d.locator('.item:has(select) input').fill('<img src=x onerror=alert(1)> Título'); await d.locator('.item:has(select) textarea').fill('Texto da leitura');
    await foto(d, 'g-editor-pc');
    await d.click('nav >> text=Sites'); ok(await d.locator('dialog >> text=Sair sem salvar?').isVisible(), 'avisa antes de perder mudanças'); await d.click('dialog >> text=Cancelar');
    await d.click('button:has-text("Criar orçamento")'); await d.waitForSelector('text=Copiar convite');
    const O = bd.orcamentos[0];
    ok(O.conteudo.valor === '1.800' && O.conteudo.leitura.length === 1, 'orçamento criado');

    // 5. orçamento: prévia, ver, aprovar
    for (const [w, n] of [[360, 'o-celular'], [1440, 'o-pc']]) {
      const v = await aba(w, 860);
      await v.goto(`${B}/orcamento/#${O.token}.previa`); await v.waitForSelector('text=Aprovar a proposta');
      ok(await v.locator('main img[src=x]').count() === 0, 'texto do orçamento nunca vira HTML');
      ok(!O.visto_em && await v.locator('text=Aprovar a proposta').isDisabled(), 'prévia do orçamento não conta nem aprova');
      await foto(v, n);
    }
    const o = await aba(390);
    await o.goto(`${B}/orcamento/#${O.token}`); await o.click('text=Aprovar a proposta'); await foto(o, 'o-confirmar', false); await o.click('dialog >> text="Aprovar"');
    await o.waitForSelector('text=Proposta aprovada'); ok(!!O.aprovado_em && !!O.visto_em, 'aprovar avisa a Move');
    O.aprovado_em = null; O.valido_ate = '2020-01-01'; await o.reload();
    ok(await o.locator('text=Esta proposta venceu').isVisible() && await o.locator('text=Aprovar a proposta').count() === 0, 'vencido não aprova');

    // 6. trocar e desligar o link, criar formulário, sites, sair
    await g.goto(B + `/gestao/?orcamento=${O.id}`); const velho = O.token;
    await g.click('text=Trocar o link'); await g.click('dialog >> text="Trocar"'); await g.waitForSelector('text=Link novo pronto');
    await o.goto('about:blank'); await o.goto(`${B}/orcamento/#${velho}`); ok(await o.locator('text=abre pelo link que a Move enviou').isVisible(), 'link antigo para de funcionar');
    await foto(g, 'g-orcamento');
    await g.goto(B + '/gestao/?formulario=novo'); await g.fill('[name=nome]', 'Loja Exemplo'); await g.fill('[name=itens]', 'Um, Dois'); await foto(g, 'g-novo'); await g.click('text=Criar formulário');
    await g.waitForSelector('text=Copiar convite'); ok(bd.formularios[0].ficha.opcoes.itens.length === 2, 'formulário criado pela gestão');
    await g.click('nav >> text=Orçamentos'); await foto(g, 'g-orcamentos'); await g.click('nav >> text=Sites'); await foto(g, 'g-sites');
    await g.click('text=Sair'); await g.waitForSelector('[name=senha]'); await g.reload(); ok(await g.locator('[name=senha]').isVisible(), 'sair fecha a gestão');
  } catch (e) { ok(false, e.message); }
  await b.close(); servidor.close();
});
