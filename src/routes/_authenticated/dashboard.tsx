import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, FileText, Wallet, Wrench } from "lucide-react";
import { brl, dataBR, useList } from "@/lib/crud";
import { Badge } from "@/components/ui/badge";
import { statusVariant } from "@/components/EntityPage";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — NR Transportes" }] }),
  component: Page,
});

function Page() {
  const servicos = useList("servicos", "*, clientes(nome), motoristas(nome)", "data_ida", true).data ?? [];
  const orc = useList("orcamentos").data ?? [];
  const pag = useList("pagamentos").data ?? [];
  const man = useList("manutencoes").data ?? [];
  const agora = Date.now();
  const proximas = servicos.filter((s) => new Date(s.data_ida).getTime() >= agora - 864e5 && !["concluido", "cancelado"].includes(s.status)).slice(0, 5);
  const aReceber = pag.filter((p) => p.status !== "pago").reduce((a, p) => a + Number(p.valor), 0);
  const mes = new Date().toISOString().slice(0, 7);
  const recebidoMes = pag.filter((p) => p.status === "pago" && String(p.data).startsWith(mes)).reduce((a, p) => a + Number(p.valor), 0);

  const cards = [
    { l: "Próximas viagens", v: proximas.length, i: CalendarDays, to: "/agenda" as const },
    { l: "Orçamentos pendentes", v: orc.filter((o) => o.status === "pendente" || o.status === "enviado").length, i: FileText, to: "/orcamentos" as const },
    { l: "A receber", v: brl(aReceber), i: Wallet, to: "/financeiro" as const },
    { l: "Manutenções agendadas", v: man.filter((m) => m.status === "agendada").length, i: Wrench, to: "/manutencao" as const },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-hero-gradient p-5 text-hero-foreground">
        <p className="text-sm opacity-80">Recebido este mês</p>
        <p className="font-display text-3xl font-bold">{brl(recebidoMes)}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <Link key={c.l} to={c.to} className="rounded-2xl bg-card p-4 shadow-card">
            <c.i className="size-5 text-primary" />
            <div className="mt-2 text-xl font-bold">{c.v}</div>
            <div className="text-xs text-muted-foreground">{c.l}</div>
          </Link>
        ))}
      </div>
      <section>
        <h2 className="mb-2 text-lg font-semibold">Próximas saídas</h2>
        {proximas.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma viagem agendada.</p>}
        <ul className="space-y-2">
          {proximas.map((s) => (
            <li key={s.id} className="rounded-2xl bg-card p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{s.origem} → {s.destino}</span>
                <Badge variant={statusVariant(s.status)} className="capitalize">{s.status}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{dataBR(s.data_ida, true)} · {s.passageiros} pax · {s.motoristas?.nome ?? "sem motorista"}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
