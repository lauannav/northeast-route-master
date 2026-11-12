import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { EntityPage } from "@/components/EntityPage";
import { MotoristaForm, OrcamentoMotorista, useMotoristaUpdates } from "@/components/OrcamentoMotorista";
import { OrcamentoPagamento } from "@/components/OrcamentoPagamento";
import { OrcamentoPreco } from "@/components/OrcamentoPreco";
import { useExcluirOrcamento } from "@/components/OrcamentoExcluir";
import { Button } from "@/components/ui/button";
import { brl, dataBR } from "@/lib/crud";
import { statusOrcamentoBarra, formaCobranca } from "@/lib/options";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { type Row } from "@/lib/crud";
import { validarPedidoExcecao } from "@/lib/motorista";

export const Route = createFileRoute("/_authenticated/orcamentos")({
  head: () => ({ meta: [
    { title: "Orçamentos — NR Transportes" },
    { name: "description", content: "Orçamentos de viagens, recebimentos e agendamento de serviços da NR Transportes." },
    { property: "og:title", content: "Orçamentos — NR Transportes" },
    { property: "og:description", content: "Acompanhe valores contratados, entradas e saldos de viagens da NR Transportes." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Page,
});

function Page() {
  const [arquivados, setArquivados] = useState(false);
  const excluir = useExcluirOrcamento();
  const qc = useQueryClient();
  async function salvar(values: Row) {
    const { id, excecao_motorista, excecao_motivo, excecao_confirmada, ...record } = values;
    try {
      if (excecao_motorista && !validarPedidoExcecao(String(excecao_motivo ?? ""), excecao_confirmada === "sim")) throw new Error("Informe ao menos 10 caracteres e confirme explicitamente a autorização.");
      if (excecao_motorista) record.motorista_id = null;
      const result = id
        ? await supabase.from("orcamentos").update(record).eq("id", id).select("id").single()
        : await supabase.from("orcamentos").insert(record).select("id").single();
      if (result.error) throw result.error;
      if (excecao_motorista) {
        const { error } = await supabase.rpc("autorizar_motorista_indisponivel", { _orcamento: result.data.id, _motorista: excecao_motorista, _motivo: String(excecao_motivo).trim() });
        if (error) {
          toast.error(`Orçamento salvo sem motorista. A autorização não foi concluída: ${error.message}. Abra Editar para tentar novamente.`);
          return;
        }
      }
      toast.success(excecao_motorista ? "Orçamento salvo e exceção autorizada e registrada." : "Salvo com sucesso");
    } catch (error) { toast.error(error instanceof Error ? error.message : String((error as { message?: string }).message ?? error)); throw error; }
    finally { void qc.invalidateQueries(); }
  }
  useMotoristaUpdates();
  return (
    <div className="space-y-3">
    <div className="flex gap-2" role="group" aria-label="Filtro de orçamentos">
      <Button size="sm" variant={arquivados ? "outline" : "default"} onClick={() => setArquivados(false)}>Ativos</Button>
      <Button size="sm" variant={arquivados ? "default" : "outline"} onClick={() => setArquivados(true)}>Arquivados</Button>
    </div>
    <EntityPage table="orcamentos" title={arquivados ? "Orçamentos arquivados" : "Orçamentos"} layout="stacked" expandable select="*, clientes(nome), motoristas(nome), veiculos(placa)"
      filter={(r) => arquivados ? r.status === "arquivado" : r.status !== "arquivado"}
       extraFields={["motorista_id", "excecao_motorista", "excecao_motivo", "excecao_confirmada"]}
       onSave={salvar}
       renderExtra={(v, ed) => <><OrcamentoPreco values={v} /><MotoristaForm values={v} editing={ed} /></>}
      onDelete={(r) => void excluir.pedir(r)}
      fields={[
        { name: "origem", label: "Origem", default: "São Luís" },
        { name: "destino", label: "Destino", required: true },
        { name: "cliente_id", label: "Cliente / agência", type: "ref", ref: { table: "clientes", label: "nome" } },
        { name: "data_prevista", label: "Data de saída", type: "date" },
        { name: "horario_saida", label: "Horário de saída (HH:MM)", default: "08:00" },
        { name: "data_retorno", label: "Retorno (data e hora)", type: "datetime" },
        { name: "passageiros", label: "Passageiros", type: "number", default: 1 },
        { name: "veiculo_id", label: "Veículo", type: "ref", ref: { table: "veiculos", label: "placa" } },
        { name: "distancia_ida_km", label: "Distância somente de ida (km)", type: "number", min: 0, required: false },
        { name: "dias_parados", label: "Dias parado no destino", type: "number", min: 0, step: 1, default: 0 },
        { name: "forma_cobranca", label: "Forma de pagamento", type: "select", options: formaCobranca, default: "entrada_50" },
        { name: "status", label: "Status do orçamento", type: "select", options: statusOrcamentoBarra, default: "rascunho" },
        { name: "observacoes", label: "Observações", type: "textarea" },
      ]}
      renderItem={(r) => ({ title: `${r.origem} → ${r.destino}`, badge: r.status, right: brl(r.valor),
        summary: `${r.clientes?.nome ?? "Sem cliente"} · ${dataBR(r.data_prevista)} · ${r.motoristas?.nome ?? "Sem motorista"}`,
        subtitle: <>
          <dl className="min-w-0 space-y-1.5">
            {[
              ["Cliente / agência", r.clientes?.nome ?? "Sem cliente"],
              ["Data de saída", dataBR(r.data_prevista)],
              ["Horário de saída", String(r.horario_saida ?? "").slice(0, 5) || "—"],
              ["Passageiros", r.passageiros ?? "—"],
              ["Veículo", r.veiculos?.placa ?? "Não atribuído"],
              ["Retorno", dataBR(r.data_retorno, true)],
              ["Distância de ida", r.distancia_ida_km == null ? "Não informada" : `${r.distancia_ida_km} km`],
              ["Diárias", r.dias_parados ?? 0],
              ["Observações", r.observacoes ?? "—"],
            ].map(([label, value]) => <div key={label} className="min-w-0 break-words"><dt className="inline">{label}: </dt><dd className="m-0 inline font-medium text-foreground">{value}</dd></div>)}
          </dl>
          <OrcamentoMotorista o={r} />
          <OrcamentoPagamento o={r} />
        </> })} />
    {excluir.dialog}
    </div>
  );
}
