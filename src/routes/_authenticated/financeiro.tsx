import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR, useList } from "@/lib/crud";
import { formasPagamento, statusPagamento } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/financeiro")({
  head: () => ({ meta: [{ title: "Financeiro — NR Transportes" }, { name: "description", content: "Controle de pagamentos e recebimentos da NR Transportes." }, { property: "og:title", content: "Financeiro — NR Transportes" }, { property: "og:description", content: "Controle de pagamentos e recebimentos da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  const { data = [] } = useList("pagamentos");
  const soma = (s: string) => data.filter((p) => p.status === s).reduce((a, p) => a + Number(p.valor), 0);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-card p-4 shadow-card"><div className="text-xs text-muted-foreground">Recebido</div><div className="text-lg font-bold text-success">{brl(soma("pago"))}</div></div>
        <div className="rounded-2xl bg-card p-4 shadow-card"><div className="text-xs text-muted-foreground">A receber</div><div className="text-lg font-bold">{brl(soma("pendente") + soma("atrasado"))}</div></div>
      </div>
      <EntityPage table="pagamentos" title="Pagamentos" select="*, servicos(destino, data_ida)" orderBy="data"
        fields={[
          { name: "servico_id", label: "Serviço", type: "ref", ref: { table: "servicos", label: "destino" } },
          { name: "valor", label: "Valor (R$)", type: "number", required: true },
          { name: "forma", label: "Forma", type: "select", options: formasPagamento },
          { name: "status", label: "Status", type: "select", options: statusPagamento },
          { name: "data", label: "Data", type: "date" },
          { name: "observacoes", label: "Observações", type: "textarea" },
        ]}
        renderItem={(r) => ({ title: r.servicos?.destino ?? "Avulso", badge: r.status, right: brl(r.valor),
          subtitle: `${dataBR(r.data)} · ${String(r.forma).toUpperCase()}` })} />
    </div>
  );
}
