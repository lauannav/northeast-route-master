import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { brl, type Row } from "@/lib/crud";
import { formasPagamento } from "@/lib/options";

const statusLabel: Record<string, string> = { pendente: "Nenhum recebimento", parcial: "Parcialmente pago", pago: "Pago" };

export function OrcamentoPagamento({ o }: { o: Row }) {
  const qc = useQueryClient();
  const [valor, setValor] = useState("");
  const [forma, setForma] = useState("pix");
  const [busy, setBusy] = useState(false);
  const resumo = useQuery({
    queryKey: ["resumo_orcamento", o.id, o.valor, o.forma_cobranca, o.status],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("resumo_orcamento", { _id: o.id });
      if (error) throw error;
      return data?.[0];
    },
  });
  const r = resumo.data;

  async function run(fn: () => PromiseLike<{ data: unknown; error: { message: string } | null }>, ok: string) {
    setBusy(true);
    const { data, error } = await fn();
    setBusy(false);
    if (error) return void toast.error(error.message);
    toast.success(data ? `${ok} Serviço agendado na agenda.` : ok);
    setValor("");
    qc.invalidateQueries();
  }

  if (!r) return null;
  const aceito = o.status === "aceito";
  return (
    <div className="mt-2 space-y-2 rounded-xl bg-muted/50 p-3 text-xs text-foreground" onClick={(e) => e.stopPropagation()}>
      <div className="grid grid-cols-2 gap-1">
        <span>Contratado: <b>{brl(r.valor_total)}</b></span>
        <span>Exigido ({o.forma_cobranca === "integral" ? "100%" : "50%"}): <b>{brl(r.valor_exigido)}</b></span>
        <span>Recebido: <b>{brl(r.valor_recebido)}</b></span>
        <span>Saldo: <b>{brl(r.saldo)}</b></span>
      </div>
      <div>Pagamento: <b>{statusLabel[r.status_pagamento] ?? r.status_pagamento}</b> · Serviço: <b>{r.servico_id ? "Agendado" : "Ainda não agendado"}</b></div>
      {!aceito && !["recusado", "cancelado", "expirado"].includes(o.status) && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={busy} onClick={() => run(() => supabase.rpc("aceitar_orcamento", { _id: o.id, _forma: "entrada_50" }), "Aceito com entrada de 50%.")}>Aceitar · entrada 50%</Button>
          <Button size="sm" variant="secondary" disabled={busy} onClick={() => run(() => supabase.rpc("aceitar_orcamento", { _id: o.id, _forma: "integral" }), "Aceito com pagamento integral.")}>Aceitar · integral</Button>
        </div>
      )}
      {aceito && Number(r.saldo) > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Input className="h-9 w-28" inputMode="decimal" placeholder={String(Math.max(Number(r.valor_exigido) - Number(r.valor_recebido), 0) || r.saldo)}
            value={valor} onChange={(e) => setValor(e.target.value)} />
          <select className="h-9 rounded-md border bg-background px-2" value={forma} onChange={(e) => setForma(e.target.value)}>
            {formasPagamento.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <Button size="sm" disabled={busy || !valor} onClick={() => run(() => supabase.rpc("registrar_recebimento", { _id: o.id, _valor: Number(valor.replace(",", ".")), _forma: forma }), "Recebimento registrado.")}>Registrar recebimento</Button>
        </div>
      )}
      {aceito && !r.servico_id && !o.data_prevista && <p className="text-destructive">Informe a data de saída para agendar automaticamente.</p>}
    </div>
  );
}
