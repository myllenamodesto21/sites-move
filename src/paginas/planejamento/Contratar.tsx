import { oferta } from "../../config/oferta";
import { comOrigem } from "../../lib/rotas";
import { registrar } from "../../lib/medicao";
import { BotaoLink, classeBotao } from "../../componentes/Botao";
import { Pendente } from "../../componentes/Selo";

const ROTULO = "Contratar meu Planejamento";

/** Botão de contratação. Sem link configurado, mostra a pendência e nunca um link falso. */
export function Contratar({ claro = false, centro = false }: { claro?: boolean; centro?: boolean }) {
  const variante = claro ? "claro" : "primario";
  const alinhar = centro ? "items-center" : "items-start";
  const { checkout, preco } = oferta.regular;

  if (checkout) {
    return (
      <div className={`flex flex-col gap-4 ${alinhar}`}>
        <BotaoLink variante={variante} href={comOrigem(checkout)} onClick={() => registrar("inicio_checkout", { preco: String(preco) })}>
          {ROTULO}
        </BotaoLink>
      </div>
    );
  }
  return (
    <div className={`flex flex-col gap-3 ${alinhar}`}>
      <span aria-disabled="true" className={classeBotao(variante, "cursor-not-allowed opacity-45")}>
        {ROTULO}
      </span>
      <Pendente>Checkout ainda não informado. Preencha em src/config/oferta.ts.</Pendente>
    </div>
  );
}
