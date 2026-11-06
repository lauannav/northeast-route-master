import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR } from "@/lib/crud";
import { servicoFields } from "@/lib/servicoFields";
import { MotoristaForm, useMotoristaUpdates } from "@/components/OrcamentoMotorista";


export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({ meta: [{ title: "Agenda de serviços — NR Transportes" }, { name: "description", content: "Agenda de viagens e serviços turísticos da NR Transportes." }, { property: "og:title", content: "Agenda de serviços — NR Transportes" }, { property: "og:description", content: "Agenda de viagens e serviços turísticos da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  useMotoristaUpdates();
  return (
    <EntityPage table="servicos" title="Agenda de serviços" subtitle="Viagens agendadas e em andamento"
      select="*, clientes(nome), motoristas(nome), veiculos(placa)" orderBy="data_ida" ascending
      filter={(r) => r.status !== "concluido" && r.status !== "cancelado"}
       fields={servicoFields.filter(f => f.name !== "motorista_id")}
       extraFields={["motorista_id"]}
       renderExtra={(values, editing) => <MotoristaForm values={values} editing={editing} agenda />}
      renderItem={(r) => ({
        title: `${r.origem} → ${r.destino}`, badge: r.status, right: brl(r.valor),
        subtitle: <>{dataBR(r.data_ida, true)} · {r.passageiros} pax{r.clientes ? ` · ${r.clientes.nome}` : ""}{` · Motorista: ${r.motoristas?.nome ?? "não atribuído"}`}</>,
      })} />
  );
}
