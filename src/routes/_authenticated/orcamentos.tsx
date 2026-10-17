import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR } from "@/lib/crud";
import { statusOrcamento } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/orcamentos")({
  head: () => ({ meta: [{ title: "Orçamentos — NR Transportes" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="orcamentos" title="Orçamentos" select="*, clientes(nome)"
      fields={[
        { name: "destino", label: "Destino", required: true },
        { name: "cliente_id", label: "Cliente / agência", type: "ref", ref: { table: "clientes", label: "nome" } },
        { name: "data_prevista", label: "Data prevista", type: "date" },
        { name: "passageiros", label: "Passageiros", type: "number", default: 1 },
        { name: "valor", label: "Valor (R$)", type: "number" },
        { name: "status", label: "Status", type: "select", options: statusOrcamento },
        { name: "observacoes", label: "Observações", type: "textarea" },
      ]}
      renderItem={(r) => ({ title: r.destino, badge: r.status, right: brl(r.valor),
        subtitle: `${r.clientes?.nome ?? "Sem cliente"} · ${dataBR(r.data_prevista)} · ${r.passageiros} pax` })} />
  );
}
