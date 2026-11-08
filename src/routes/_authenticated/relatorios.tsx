import { createFileRoute } from "@tanstack/react-router";
import { PainelOperacional } from "@/components/PainelOperacional";

export const Route = createFileRoute("/_authenticated/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — NR Transportes" }, { name: "description", content: "Relatórios de viagens, passageiros e resultados da NR Transportes." }, { property: "og:title", content: "Relatórios — NR Transportes" }, { property: "og:description", content: "Relatórios de viagens, passageiros e resultados da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() { return <PainelOperacional relatorio />; }
