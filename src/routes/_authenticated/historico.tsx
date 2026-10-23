import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR } from "@/lib/crud";
import { servicoFields } from "@/lib/servicoFields";

export const Route = createFileRoute("/_authenticated/historico")({
  head: () => ({ meta: [{ title: "Histórico de viagens — NR Transportes" }, { name: "description", content: "Histórico de viagens concluídas e canceladas da NR Transportes." }, { property: "og:title", content: "Histórico de viagens — NR Transportes" }, { property: "og:description", content: "Histórico de viagens concluídas e canceladas da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="servicos" title="Histórico de viagens" subtitle="Viagens concluídas ou canceladas"
      select="*, clientes(nome), motoristas(nome)" orderBy="data_ida"
      filter={(r) => r.status === "concluido" || r.status === "cancelado"} fields={servicoFields}
      renderItem={(r) => ({ title: `${r.origem} → ${r.destino}`, badge: r.status, right: brl(r.valor),
        subtitle: `${dataBR(r.data_ida)} · ${r.passageiros} pax${r.clientes ? " · " + r.clientes.nome : ""}` })} />
  );
}
