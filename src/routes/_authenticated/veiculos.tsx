import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { statusVeiculo, tipoVeiculo } from "@/lib/options";

export const Route = createFileRoute("/_authenticated/veiculos")({
  head: () => ({ meta: [{ title: "Veículos — NR Transportes" }, { name: "description", content: "Cadastro e disponibilidade dos veículos da NR Transportes." }, { property: "og:title", content: "Veículos — NR Transportes" }, { property: "og:description", content: "Cadastro e disponibilidade dos veículos da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="veiculos" title="Veículos" orderBy="modelo" ascending
      fields={[
        { name: "modelo", label: "Modelo", required: true },
        { name: "placa", label: "Placa", required: true },
        { name: "tipo", label: "Tipo", type: "select", options: tipoVeiculo },
        { name: "capacidade", label: "Lugares", type: "number", default: 15 },
        { name: "ano", label: "Ano", type: "number" },
        { name: "status", label: "Status", type: "select", options: statusVeiculo },
        { name: "observacoes", label: "Observações", type: "textarea" },
      ]}
      renderItem={(r) => ({ title: `${r.modelo} · ${r.placa}`, badge: r.status, subtitle: `${r.tipo} · ${r.capacidade} lugares${r.ano ? " · " + r.ano : ""}` })} />
  );
}
