import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";

export const Route = createFileRoute("/_authenticated/clientes")({
  head: () => ({ meta: [{ title: "Clientes e agências — NR Transportes" }, { name: "description", content: "Cadastro de clientes e agências de turismo da NR Transportes." }, { property: "og:title", content: "Clientes e agências — NR Transportes" }, { property: "og:description", content: "Cadastro de clientes e agências de turismo da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="clientes" title="Clientes e agências" orderBy="nome" ascending
      fields={[
        { name: "nome", label: "Nome / Razão social", required: true },
        { name: "telefone", label: "WhatsApp", type: "tel" },
        { name: "email", label: "E-mail", type: "email" },
        { name: "documento", label: "CPF / CNPJ" },
        { name: "cidade", label: "Cidade" },
        { name: "observacoes", label: "Observações (agência, tipo de cliente...)", type: "textarea" },
      ]}
      renderItem={(r) => ({ title: r.nome, subtitle: [r.telefone, r.cidade].filter(Boolean).join(" · ") || "—",
        right: r.telefone ? <a className="text-primary" href={`https://wa.me/55${String(r.telefone).replace(/\D/g, "")}`}>WhatsApp</a> : null })} />
  );
}
