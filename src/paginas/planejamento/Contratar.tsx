import { registrar } from "../../lib/medicao";
import { Botao, BotaoLink } from "../../componentes/Botao";
import { abrirContato, linkWhatsApp } from "../../componentes/Contato";

const ROTULO = "Contratar pelo WhatsApp";

/** Botão de contratação: a venda acontece na conversa do WhatsApp, com a mensagem já pronta. */
export function Contratar({ claro = false, centro = false }: { claro?: boolean; centro?: boolean }) {
  const variante = claro ? "claro" : "primario";
  const alinhar = centro ? "self-center" : "self-start";
  const whats = linkWhatsApp("contratar");

  if (whats) {
    return (
      <BotaoLink
        variante={variante}
        className={alinhar}
        href={whats}
        target="_blank"
        rel="noopener"
        onClick={() => registrar("abrir_whatsapp", { pagina: "planejamento", servico: "contratar" })}
      >
        {ROTULO}
      </BotaoLink>
    );
  }
  return (
    <Botao variante={variante} className={alinhar} onClick={() => abrirContato("contratar")}>
      {ROTULO}
    </Botao>
  );
}
