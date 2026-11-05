import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { MotoristaForm, OrcamentoMotorista, useMotoristaUpdates } from "@/components/OrcamentoMotorista";
import { OrcamentoPagamento } from "@/components/OrcamentoPagamento";
import { useExcluirOrcamento } from "@/components/OrcamentoExcluir";
import { Button } from "@/components/ui/button";
import { dataBR } from "@/lib/crud";
import { statusOrcamento, formaCobranca } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/orcamentos")({
  head: () => ({ meta: [
    { title: "Orçamentos — NR Transportes" },
    { name: "description", content: "Orçamentos de viagens, recebimentos e agendamento de serviços da NR Transportes." },
    { property: "og:title", content: "Orçamentos — NR Transportes" },
    { property: "og:description", content: "Acompanhe valores contratados, entradas e saldos de viagens da NR Transportes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Page,
});

function Page() {
  const [arquivados, setArquivados] = useState(false);
  const excluir = useExcluirOrcamento();
  useMotoristaUpdates();
  return (
    <div className="space-y-3">
    <div className="flex gap-2" role="group" aria-label="Filtro de orçamentos">
      <Button size="sm" variant={arquivados ? "outline" : "default"} onClick={() => setArquivados(false)}>Ativos</Button>
      <Button size="sm" variant={arquivados ? "default" : "outline"} onClick={() => setArquivados(true)}>Arquivados</Button>
    </div>
    <EntityPage table="orcamentos" title={arquivados ? "Orçamentos arquivados" : "Orçamentos"} layout="stacked" select="*, clientes(nome)"
      filter={(r) => arquivados ? r.status === "arquivado" : r.status !== "arquivado"}
      extraFields={["motorista_id"]}
      renderExtra={(v, ed) => <MotoristaForm values={v} editing={ed} />}
      onDelete={(r) => void excluir.pedir(r)}
      fields={[
        { name: "origem", label: "Origem", default: "São Luís" },
        { name: "destino", label: "Destino", required: true },
        { name: "cliente_id", label: "Cliente / agência", type: "ref", ref: { table: "clientes", label: "nome" } },
        { name: "data_prevista", label: "Data de saída", type: "date" },
        { name: "horario_saida", label: "Horário de saída (HH:MM)", default: "08:00" },
        { name: "data_retorno", label: "Retorno (data e hora)", type: "datetime" },
        { name: "passageiros", label: "Passageiros", type: "number", default: 1 },
        { name: "valor", label: "Valor total (R$)", type: "number" },
        { name: "forma_cobranca", label: "Forma de pagamento", type: "select", options: formaCobranca, default: "entrada_50" },
        { name: "status", label: "Status do orçamento", type: "select", options: statusOrcamento, default: "rascunho" },
        { name: "observacoes", label: "Observações", type: "textarea" },
      ]}
      renderItem={(r) => ({ title: r.destino, badge: r.status,
        subtitle: <>
          <dl className="min-w-0 space-y-1.5">
            {[
              ["Cliente / agência", r.clientes?.nome ?? "Sem cliente"],
              ["Data de saída", dataBR(r.data_prevista)],
              ["Horário de saída", String(r.horario_saida ?? "").slice(0, 5) || "—"],
              ["Passageiros", r.passageiros ?? "—"],
            ].map(([label, value]) => <div key={label} className="min-w-0 break-words"><dt className="inline">{label}: </dt><dd className="m-0 inline font-medium text-foreground">{value}</dd></div>)}
          </dl>
          <OrcamentoMotorista o={r} />
          <OrcamentoPagamento o={r} />
        </> })} />
    {excluir.dialog}
    </div>
  );
}
