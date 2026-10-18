import { createFileRoute, Link } from "@tanstack/react-router";
import { MapPin, Phone, ShieldCheck, Bus } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoAmarelo from "@/assets/logo-nr-amarelo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NR Transportes — Turismo e fretamento em São Luís, MA" },
      { name: "description", content: "Há 20 anos levando passageiros de São Luís a Barreirinhas, Santo Amaro e todo o Nordeste." },
      { property: "og:title", content: "NR Transportes — Turismo e fretamento" },
      { property: "og:description", content: "Transporte turístico e fretamento intermunicipal de passageiros no Maranhão." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <section className="bg-hero-gradient px-6 pb-14 pt-10 text-hero-foreground">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            <img src={logoAmarelo.url} alt="NR Transportes" width={799} height={799} className="h-12 w-12 object-contain" />
            <Link to="/auth" className="text-sm font-medium underline-offset-4 hover:underline">Área do proprietário</Link>
          </div>
          <h1 className="mt-14 text-4xl font-bold leading-tight sm:text-5xl">Dos Lençóis ao Nordeste, com quem conhece a estrada.</h1>
          <p className="mt-4 max-w-xl opacity-85">Há 20 anos a NR Transportes leva passageiros de São Luís para Barreirinhas, Santo Amaro e muito mais.</p>
          <Button asChild size="lg" className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90">
            <a href="https://wa.me/5598000000000">Solicitar orçamento</a>
          </Button>
        </div>
      </section>
      <section className="mx-auto grid max-w-3xl gap-3 p-6 sm:grid-cols-3">
        {[
          { i: MapPin, t: "Barreirinhas & Santo Amaro", d: "Saídas regulares de São Luís" },
          { i: Bus, t: "Fretamento", d: "Vans, micro-ônibus e ônibus" },
          { i: ShieldCheck, t: "20 anos", d: "Motoristas experientes" },
        ].map(({ i: I, t, d }) => (
          <div key={t} className="rounded-2xl bg-card p-5 shadow-card">
            <I className="size-6 text-primary" />
            <h3 className="mt-3 font-semibold">{t}</h3>
            <p className="text-sm text-muted-foreground">{d}</p>
          </div>
        ))}
      </section>
      <footer className="flex items-center justify-center gap-2 p-6 text-sm text-muted-foreground">
        <Phone className="size-4" /> São Luís — MA
      </footer>
    </div>
  );
}
