import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { brl, useList } from "@/lib/crud";

export const Route = createFileRoute("/_authenticated/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — NR Transportes" }, { name: "description", content: "Relatórios de viagens, passageiros e resultados da NR Transportes." }, { property: "og:title", content: "Relatórios — NR Transportes" }, { property: "og:description", content: "Relatórios de viagens, passageiros e resultados da NR Transportes." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Page,
});

function Page() {
  const servicos = useList("servicos").data ?? [];
  const pag = useList("pagamentos").data ?? [];
  const man = useList("manutencoes").data ?? [];
  const ano = String(new Date().getFullYear());

  const porDestino = Object.entries(
    servicos.reduce<Record<string, { n: number; pax: number; v: number }>>((acc, s) => {
      const k = s.destino;
      acc[k] ??= { n: 0, pax: 0, v: 0 };
      acc[k].n++; acc[k].pax += s.passageiros; acc[k].v += Number(s.valor);
      return acc;
    }, {}),
  ).sort((a, b) => b[1].n - a[1].n);
  const max = Math.max(1, ...porDestino.map(([, d]) => d.n));

  const receita = pag.filter((p) => p.status === "pago" && String(p.data).startsWith(ano)).reduce((a, p) => a + Number(p.valor), 0);
  const custos = man.filter((m) => String(m.data).startsWith(ano)).reduce((a, m) => a + Number(m.custo), 0);
  const pax = servicos.filter((s) => s.status === "concluido").reduce((a, s) => a + s.passageiros, 0);

  return (
    <div className="space-y-5">
      <PageHeader title="Relatórios" subtitle={`Resumo de ${ano}`} />
      <div className="grid grid-cols-2 gap-3">
        {[["Receita", brl(receita)], ["Custos manutenção", brl(custos)], ["Saldo", brl(receita - custos)], ["Passageiros transportados", pax]].map(([l, v]) => (
          <div key={String(l)} className="rounded-2xl bg-card p-4 shadow-card">
            <div className="text-xs text-muted-foreground">{l}</div>
            <div className="text-lg font-bold">{v}</div>
          </div>
        ))}
      </div>
      <section className="rounded-2xl bg-card p-4 shadow-card">
        <h2 className="mb-3 font-semibold">Viagens por destino</h2>
        {porDestino.length === 0 && <p className="text-sm text-muted-foreground">Sem dados ainda.</p>}
        <div className="space-y-3">
          {porDestino.map(([d, x]) => (
            <div key={d}>
              <div className="flex justify-between text-sm"><span>{d}</span><span className="text-muted-foreground">{x.n} viagens · {x.pax} pax · {brl(x.v)}</span></div>
              <div className="mt-1 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${(x.n / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
