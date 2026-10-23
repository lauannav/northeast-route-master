import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { dataBR } from "@/lib/crud";

export const Route = createFileRoute("/_authenticated/motoristas")({
  head: () => ({ meta: [{ title: "Motoristas — NR Transportes" }, { name: "description", content: "Cadastro e documentação dos motoristas da NR Transportes." }, { property: "og:title", content: "Motoristas — NR Transportes" }, { property: "og:description", content: "Cadastro e documentação dos motoristas da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="motoristas" title="Motoristas" orderBy="nome" ascending
      fields={[
        { name: "nome", label: "Nome", required: true },
        { name: "telefone", label: "Telefone", type: "tel" },
        { name: "cnh", label: "CNH" },
        { name: "cnh_validade", label: "Validade da CNH", type: "date" },
        { name: "ativo", label: "Ativo", type: "checkbox" },
        { name: "observacoes", label: "Observações", type: "textarea" },
      ]}
      renderItem={(r) => ({ title: r.nome, badge: r.ativo ? undefined : "inativo",
        subtitle: `${r.telefone ?? "—"} · CNH vence ${dataBR(r.cnh_validade)}` })} />
  );
}
