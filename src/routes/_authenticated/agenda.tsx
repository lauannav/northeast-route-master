import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { brl, dataBR } from "@/lib/crud";
import { statusServico, tipoServico } from "@/lib/options";
export const servicoFields = [
  { name: "destino", label: "Destino", required: true },
  { name: "origem", label: "Origem", default: "São Luís" },
  { name: "tipo", label: "Tipo", type: "select" as const, options: tipoServico },
  { name: "data_ida", label: "Ida", type: "datetime" as const, required: true },
  { name: "data_volta", label: "Volta", type: "datetime" as const },
  { name: "passageiros", label: "Passageiros", type: "number" as const, default: 1 },
  { name: "cliente_id", label: "Cliente / agência", type: "ref" as const, ref: { table: "clientes" as const, label: "nome" } },
  { name: "motorista_id", label: "Motorista", type: "ref" as const, ref: { table: "motoristas" as const, label: "nome" } },
  { name: "veiculo_id", label: "Veículo", type: "ref" as const, ref: { table: "veiculos" as const, label: "placa" } },
  { name: "valor", label: "Valor (R$)", type: "number" as const },
  { name: "status", label: "Status", type: "select" as const, options: statusServico },
  { name: "observacoes", label: "Observações", type: "textarea" as const },
];

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({ meta: [{ title: "Agenda de serviços — NR Transportes" }] }),
  component: Page,
});

function Page() {
  return (
    <EntityPage table="servicos" title="Agenda de serviços" subtitle="Viagens agendadas e em andamento"
      select="*, clientes(nome), motoristas(nome), veiculos(placa)" orderBy="data_ida" ascending
      filter={(r) => r.status !== "concluido" && r.status !== "cancelado"}
      fields={servicoFields}
      renderItem={(r) => ({
        title: `${r.origem} → ${r.destino}`, badge: r.status, right: brl(r.valor),
        subtitle: <>{dataBR(r.data_ida, true)} · {r.passageiros} pax{r.clientes ? ` · ${r.clientes.nome}` : ""}{r.motoristas ? ` · 🚐 ${r.motoristas.nome}` : ""}</>,
      })} />
  );
}
