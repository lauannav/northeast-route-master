import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  CalendarCheck, CalendarDays, FileText, Wallet, BadgeDollarSign, IdCard, Bus, Wrench, AlertTriangle, Activity, Plus,
} from "lucide-react";
import { brl, dataBR, useList, type Row } from "@/lib/crud";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { statusVariant } from "@/components/EntityPage";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — NR Transportes" }, { name: "description", content: "Visão geral de viagens, orçamentos e pagamentos da NR Transportes." }, { property: "og:title", content: "Dashboard — NR Transportes" }, { property: "og:description", content: "Visão geral de viagens, orçamentos e pagamentos da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

const DIA = 864e5;
const ymd = (d: Date) => d.toISOString().slice(0, 10);

function Page() {
  const sQ = useList("servicos", "*, clientes(nome), motoristas(nome)", "data_ida", true);
  const servicos = sQ.data ?? [];
  const orc = useList("orcamentos").data ?? [];
  const pag = useList("pagamentos").data ?? [];
  const mot = useList("motoristas").data ?? [];
  const vei = useList("veiculos").data ?? [];
  const man = useList("manutencoes", "*, veiculos(placa)", "proxima_data", true).data ?? [];

  const hoje = ymd(new Date());
  const agora = Date.now();
  const ativos = (s: Row) => !["concluido", "cancelado"].includes(s.status);
  const deHoje = servicos.filter((s) => ativos(s) && ymd(new Date(s.data_ida)) === hoje);
  const proximas = servicos.filter((s) => ativos(s) && new Date(s.data_ida).getTime() > agora);
  const orcPend = orc.filter((o) => o.status === "pendente" || o.status === "enviado");
  const pagPend = pag.filter((p) => p.status !== "pago");
  const mes = hoje.slice(0, 7);
  const recebidoMes = pag.filter((p) => p.status === "pago" && String(p.data).startsWith(mes)).reduce((a, p) => a + Number(p.valor), 0);
  const ocupadosMot = new Set(deHoje.map((s) => s.motorista_id).filter(Boolean));
  const motDisp = mot.filter((m) => m.ativo && !ocupadosMot.has(m.id));
  const veiDisp = vei.filter((v) => v.status === "disponivel");
  const em30 = ymd(new Date(agora + 30 * DIA));
  const manProx = man.filter((m) => {
    const d = m.status === "agendada" ? m.data : m.proxima_data;
    return d && d <= em30;
  });

  const alertas: { t: string; to: "/motoristas" | "/financeiro" | "/manutencao" }[] = [
    ...mot.filter((m) => m.cnh_validade && m.cnh_validade <= em30).map((m) => ({ t: `CNH de ${m.nome} vence em ${dataBR(m.cnh_validade)}`, to: "/motoristas" as const })),
    ...pag.filter((p) => p.status === "atrasado").map((p) => ({ t: `Pagamento atrasado: ${brl(p.valor)}`, to: "/financeiro" as const })),
    ...manProx.map((m) => ({ t: `Manutenção ${m.veiculos?.placa ?? ""}: ${m.descricao}`, to: "/manutencao" as const })),
  ];

  const atividades = [
    ...servicos.map((s) => ({ at: s.created_at, t: `Serviço cadastrado: ${s.destino}` })),
    ...orc.map((o) => ({ at: o.created_at, t: `Orçamento: ${o.destino}` })),
    ...pag.map((p) => ({ at: p.created_at, t: `Pagamento registrado: ${brl(p.valor)}` })),
  ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);

  const ultimos = [...servicos].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);

  const cards = [
    { l: "Serviços de hoje", v: deHoje.length, i: CalendarCheck, to: "/agenda" as const },
    { l: "Próximas viagens", v: proximas.length, i: CalendarDays, to: "/agenda" as const },
    { l: "Orçamentos aguardando", v: orcPend.length, i: FileText, to: "/orcamentos" as const },
    { l: "Pagamentos pendentes", v: pagPend.length, i: Wallet, to: "/financeiro" as const },
    { l: "Recebido no mês", v: brl(recebidoMes), i: BadgeDollarSign, to: "/financeiro" as const },
    { l: "Motoristas disponíveis", v: motDisp.length, i: IdCard, to: "/motoristas" as const },
    { l: "Veículos disponíveis", v: veiDisp.length, i: Bus, to: "/veiculos" as const },
    { l: "Manutenções próximas", v: manProx.length, i: Wrench, to: "/manutencao" as const },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.l} to={c.to} className="rounded-2xl bg-card p-4 shadow-card transition-transform active:scale-[0.98]">
            <c.i className="size-5 text-primary" />
            <div className="mt-2 text-xl font-bold">{sQ.isLoading ? "…" : c.v}</div>
            <div className="text-xs text-muted-foreground">{c.l}</div>
          </Link>
        ))}
      </div>

      <Section title="Agenda resumida" icon={CalendarDays}>
        {proximas.length === 0 && deHoje.length === 0 ? (
          <Empty msg="Nenhum serviço agendado" hint="Cadastre o primeiro serviço na agenda." to="/agenda" cta="Novo serviço" />
        ) : (
          <ul className="divide-y">
            {[...deHoje, ...proximas.filter((p) => !deHoje.includes(p))].slice(0, 5).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate font-medium">{s.origem} → {s.destino}</div>
                  <div className="text-xs text-muted-foreground">{dataBR(s.data_ida, true)} · {s.passageiros} pax · {s.motoristas?.nome ?? "sem motorista"}</div>
                </div>
                <Badge variant={statusVariant(s.status)} className="capitalize">{s.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <div className="grid gap-6 md:grid-cols-2">
        <Section title="Últimos serviços" icon={CalendarCheck}>
          {ultimos.length === 0 ? <Empty msg="Nenhum serviço cadastrado" hint="Os serviços cadastrados aparecerão aqui." /> : (
            <ul className="divide-y">
              {ultimos.map((s) => (
                <li key={s.id} className="flex justify-between gap-2 py-2.5 text-sm">
                  <span className="truncate">{s.destino} · {s.clientes?.nome ?? "—"}</span>
                  <span className="shrink-0 font-medium">{brl(s.valor)}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Alertas" icon={AlertTriangle}>
          {alertas.length === 0 ? <Empty msg="Nenhum alerta no momento" hint="CNHs a vencer, pagamentos atrasados e manutenções aparecerão aqui." /> : (
            <ul className="space-y-2">
              {alertas.slice(0, 6).map((a, i) => (
                <li key={i}><Link to={a.to} className="flex gap-2 rounded-xl bg-warning/15 p-2.5 text-sm"><AlertTriangle className="size-4 shrink-0 text-warning-foreground" />{a.t}</Link></li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <Section title="Atividades recentes" icon={Activity}>
        {atividades.length === 0 ? <Empty msg="Nenhuma atividade ainda" hint="Os registros mais recentes do sistema aparecerão aqui." /> : (
          <ul className="space-y-2 text-sm">
            {atividades.map((a, i) => (
              <li key={i} className="flex justify-between gap-2">
                <span className="truncate">{a.t}</span>
                <span className="shrink-0 text-muted-foreground">{dataBR(a.at, true)}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}

function Section({ title, icon: I, children }: { title: string; icon: typeof Activity; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-card p-4 shadow-card">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold"><I className="size-4 text-primary" />{title}</h2>
      {children}
    </section>
  );
}

function Empty({ msg, hint, to, cta }: { msg: string; hint: string; to?: "/agenda"; cta?: string }) {
  return (
    <div className="rounded-xl border border-dashed p-5 text-center">
      <p className="font-medium">{msg}</p>
      <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      {to && cta && <Button asChild size="sm" className="mt-3"><Link to={to}><Plus className="size-4" />{cta}</Link></Button>}
    </div>
  );
}
