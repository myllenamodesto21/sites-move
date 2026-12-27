# Sites Move: como atualizar

Três rotas independentes no mesmo projeto, com componentes compartilhados:

| Rota | Página | Arquivo principal |
| --- | --- | --- |
| `/` | Site oficial (carro-chefe: Gestão de Redes) | `src/paginas/PaginaInicio.tsx` |
| `/planejamento/` | Página de vendas do Planejamento | `src/paginas/planejamento/PaginaPlanejamento.tsx` |
| `/links/` | Microsite da bio | `src/paginas/PaginaLinks.tsx` |
| `/black/` | Endereço antigo: redireciona para `/planejamento/` | `vercel.json` |
| `/sob-medida/` | Página de vendas dos sites, catálogos e apps sob medida (HTML, CSS e JS puros, fora do React) | `public/sob-medida/` |
| `/projeto/` | Briefing personalizado para novos projetos (HTML, CSS e JS puros) | `public/projeto/` |

Stack: Vite + React + TypeScript + Tailwind 4 (mesmas cores, fontes e regras de texto do `sistema-move`). Site estático: publica em qualquer hospedagem, inclusive Vercel.

```bash
npm install
npm run dev            # desenvolvimento
npm run build          # produção, em dist/
npm run build:previa   # prévia com caminhos relativos, em dist-previa/
```

## 1. Oferta e preço: `src/config/oferta.ts`

- `regular.preco`: preço mostrado na página.
- `pagamento`: frase sobre a forma de pagamento.
- `equipe.texto`: texto do bloco da equipe.
- `entrega`, `papelMove`, `papelCliente`, `prazo`: escopo exibido na página.

Não há checkout no site: os botões de contratar abrem o WhatsApp com a mensagem `contratar`, de `mensagensWhatsApp` em `src/config/site.ts`.

## 2. Contatos e serviços: `src/config/site.ts`

- `contatos.whatsapp`: número oficial só com dígitos (ex.: `5592900000000`). Sem ele, o contato mostra a mensagem pronta para copiar e o aviso de pendência.
- `contatos.instagram`, `email`, `privacidade`, `termos`.
- `mensagensWhatsApp`: mensagem pronta de cada serviço.
- `servicos`: textos de cada serviço no site oficial.
- `depoimento`: vídeo da Dra. Tayssa (fica oculto até `ativo: true` com arquivo e legenda).

## 3. Imagens: `src/config/site.ts` → `imagens`

Cada espaço tem um código (A01 foto da Andreza, A13 apresentação, A14 equipe, M01 trabalho da Move, G01 Gestão). Coloque o arquivo autorizado em `public/imagens/`, preencha `src`, `largura` e `altura`. Prefira `.webp` com até 1600 px de largura. As imagens carregam sob demanda.

## 4. Amostras do case Brasilê: `src/config/amostras.ts`

- `autorizacao`: troque `"pendente"` por `"autorizado"` quando a Andreza autorizar o recorte. Sem autorização, a amostra aparece com o selo "aguardando autorização de uso".
- `naOferta`: diz se o material integra o pacote (`incluido`, `parcial`, `fora`) e o texto explicativo.
- Os textos vêm de copies aprovadas pela cliente em 23/11/2026. Não inclua contatos, valores, financeiro ou dados de clientes.

## 5. Marca e fontes

- Logos e grafismo da IDV em `public/marca/` (exportados dos arquivos oficiais).
- Fontes oficiais: Filson Pro (títulos), Forma DJR Deck (corpo), Espiritu (manuscrita). Hoje usamos Outfit, Inter e Caveat como provisórias. Para trocar, adicione os `@font-face` com os arquivos licenciados em `src/estilos/global.css`; as variáveis `--fonte-*` já chamam os nomes oficiais primeiro.

## 6. Origem do visitante

Parâmetros `utm_*`, `fbclid`, `gclid`, `ref` e `origem` são preservados entre bio, site e oferta (e guardados na visita) e entram na mensagem do WhatsApp como "(origem: ...)".

## 7. Sites, catálogos e apps sob medida: `public/sob-medida/`

Página independente (HTML, CSS e JS puros, sem build), copiada como está para `dist/sob-medida/`. Serve para mandar a qualquer empresa.

- Tudo que muda fica em `public/sob-medida/js/config.js`: WhatsApp, mensagem padrão, pacotes, cases, perguntas frequentes e Instagram. Sem prazo nem mensalidade na página: o prazo vem na proposta e o projeto não tem mensalidade. Campo entre colchetes, como `"[PRAZO]"`, fica escondido no site até ser preenchido.
- Cada botão abre o WhatsApp com uma mensagem pronta (geral, por nicho no `data-wa-msg` do `index.html`, por pacote e por dúvida). A origem do visitante (`origem`, `utm_source` ou `ref`) entra no fim como "(origem: ...)". Para saber quem veio de qual envio, mande o link com a origem, por exemplo `moveagencia.com.br/sob-medida/?origem=condominio`.
- Prints dos cases em `public/sob-medida/assets/cases/` (WebP, 600 px de largura). Sem o arquivo, aparece o espaço "Print do case".
- É um app instalável (manifest e service worker próprios, com escopo em `/sob-medida/`). Ao mudar a página, troque `VERSAO` em `public/sob-medida/sw.js` para os celulares pegarem a versão nova.

## 8. Eventos de conversão

`src/lib/medicao.ts` envia eventos para `window.dataLayer` somente se uma ferramenta de análise for instalada: clique no CTA principal, abertura de amostra, abertura de contato, abertura do WhatsApp e escolha de objetivo na bio.

## 9. Gestão, formulários e orçamentos

| Endereço | Para quem | Pasta |
| --- | --- | --- |
| `/gestao/` | Só a Move, com o e-mail e a senha de admin do Sistema Move | `public/gestao/` |
| `/projeto/#<código>` | O negócio que recebeu o formulário | `public/projeto/` |
| `/orcamento/#<código>` | Quem recebeu o orçamento | `public/orcamento/` |

Páginas em HTML, CSS e JS puros, sem build e com `noindex`. Sem o código do link, o formulário e o orçamento não mostram nada. O fim `.previa` abre sem contar visita nem gravar.

- **Os dados não ficam aqui.** Este repositório é público: nunca coloque nele nome de cliente, respostas, valores ou links privados. Tudo fica no banco do Sistema Move, e o `vercel.json` encaminha `/api/site/visitante/` e `/api/site/gestao/` para lá. As rotas e as regras estão no repositório `sistema-move` (`src/app/api/site/` e a migração `gestao_do_site`).
- **Perguntas do formulário:** `public/projeto/js/negocios.js` (gerais em `GERAL`, de cada segmento em `POR_TIPO`). Só entra o que o cliente sabe responder: posicionamento fica em duas perguntas, e tom de voz, cores e estilo são trabalho da Move. O formato `info` só explica (domínio, cadastro das peças) e não conta como pergunta. O valor de referência dos projetos de presente é a constante `VALOR`.
- **Ficha sob medida:** além de nome, projeto e opções, a ficha aceita `abertura` (parágrafo da abertura), `frase` (título da imagem), `convite` (parágrafo do convite), `paleta`, `arte` e `textos` (`{ <pergunta>: { d, ph } }`, a ajuda e o exemplo de cada pergunta). As perguntas em si não mudam. A ficha não pode ser editada depois de criada.
- **Texto de partida e campos do orçamento, e lista de sites:** `public/gestao/modelo-orcamento.js`. Campo novo no orçamento também entra em `public/orcamento/orcamento.js`.
- Teste das três páginas, com um servidor de mentira: `node testes/gestao.cjs`.

## Antes de publicar

- [ ] WhatsApp, Instagram, privacidade e termos preenchidos
- [ ] Autorização da Andreza e imagens reais nos espaços reservados
- [ ] Texto da equipe revisado
- [ ] Descrições dos quatro pilares do Método Move validadas (`PILARES` em `PaginaInicio.tsx`)

## Direção de arte e movimento

- Movimento guiado pela rolagem em `src/componentes/Movimento.tsx`: `useMovimento` (variável `--p` nos blocos com `data-rolagem`), `TituloCinetico`, `TextoAceso`, `Letreiro`, `FundoGrafismo` (grafismo de ponta a ponta) e `MGigante` (o M da IDV em escala de cartaz). Classes em `src/estilos/global.css` (`paralaxe`, `preencher-x/y`, `acender`, `textura`, `girar`). Com "reduzir movimento" no aparelho, tudo fica parado e legível.
- Variações de cor do grafismo e do M em `public/marca/` (`grafismo-{azul,bege,areia,terracota,realce,marinho}`, `m-gigante-*`, `m-inteiro-*`), geradas dos arquivos oficiais. Regra: tom sobre tom (linha um pouco mais clara ou mais escura que o fundo) atrás de texto; contraste forte só onde não há texto.
- O Método Move fica dentro da seção de Gestão (`#metodo`), não como seção à parte.

## Publicação

O repositório `myllenamodesto21/sites-move` está ligado à Vercel: cada envio para a `main` publica o site. A Vercel roda `npm run build` e serve a pasta `dist`. Testes de navegação em `testes/fluxos.cjs` (rodam sobre o build de prévia servido em http://localhost:8765/a/b/site/).
