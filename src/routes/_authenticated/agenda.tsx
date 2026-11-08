import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR } from "@/lib/crud";
import { servicoFields } from "@/lib/servicoFields";
import { MotoristaForm, useMotoristaUpdates } from "@/components/OrcamentoMotorista";
import { OrcamentoPreco } from "@/components/OrcamentoPreco";
import { ViagemDetalhes } from "@/components/ViagemDetalhes";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";


export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({ meta: [{ title: "Agenda de serviços — NR Transportes" }, { name: "description", content: "Agenda de viagens e serviços turísticos da NR Transportes." }, { property: "og:title", content: "Agenda de serviços — NR Transportes" }, { property: "og:description", content: "Agenda de viagens e serviços turísticos da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  useMotoristaUpdates();
  return (
    <div className="space-y-4"><div className="flex justify-end"><Button asChild size="sm"><Link to="/orcamentos">Novo orçamento</Link></Button></div>
    <EntityPage table="servicos" title="Agenda de serviços" subtitle="Viagens agendadas e em andamento" layout="stacked" expandable allowCreate={false} allowDelete={false}
      select="*, clientes(nome), motoristas(nome, telefone, ativo, disponivel), veiculos(modelo, placa)" orderBy="data_ida" ascending
      filter={(r) => r.status !== "concluido" && r.status !== "cancelado"}
       fields={servicoFields.filter(f => f.name !== "motorista_id")}
       extraFields={["motorista_id"]}
       renderExtra={(values, editing) => <><OrcamentoPreco values={values} /><MotoristaForm values={values} editing={editing} agenda /></>}
      renderItem={(r) => ({
        title: `${r.origem} → ${r.destino}`, badge: r.status, right: brl(r.valor),
        summary: `${r.clientes?.nome ?? "Sem cliente"} · ${dataBR(r.data_ida, true)} · ${r.motoristas?.nome ?? "Sem motorista"}`,
        subtitle: <ViagemDetalhes viagem={r} />,
      })} /></div>
  );
}
