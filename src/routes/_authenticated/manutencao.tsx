import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR } from "@/lib/crud";
import { statusManutencao, tipoManutencao } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/manutencao")({
  head: () => ({ meta: [{ title: "Manutenção — NR Transportes" }, { name: "description", content: "Revisões, reparos e custos da frota da NR Transportes." }, { property: "og:title", content: "Manutenção — NR Transportes" }, { property: "og:description", content: "Revisões, reparos e custos da frota da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="manutencoes" title="Manutenção" subtitle="Revisões e reparos da frota" select="*, veiculos(modelo, placa)" orderBy="data"
      fields={[
        { name: "veiculo_id", label: "Veículo", type: "ref", ref: { table: "veiculos", label: "placa" } },
        { name: "descricao", label: "Descrição", required: true },
        { name: "tipo", label: "Tipo", type: "select", options: tipoManutencao },
        { name: "data", label: "Data", type: "date" },
        { name: "km", label: "Km", type: "number" },
        { name: "custo", label: "Custo (R$)", type: "number" },
        { name: "proxima_data", label: "Próxima revisão", type: "date" },
        { name: "status", label: "Status", type: "select", options: statusManutencao },
      ]}
      renderItem={(r) => ({ title: r.descricao, badge: r.status, right: brl(r.custo),
        subtitle: `${r.veiculos?.placa ?? "—"} · ${dataBR(r.data)}${r.proxima_data ? " · próx. " + dataBR(r.proxima_data) : ""}` })} />
  );
}
