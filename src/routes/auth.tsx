import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Entrar — NR Transportes" },
      { name: "description", content: "Acesso ao painel administrativo da NR Transportes." },
      { property: "og:title", content: "Entrar — NR Transportes" },
      { property: "og:description", content: "Acesso ao painel administrativo da NR Transportes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const [modo, setModo] = useState<"entrar" | "cadastrar">("entrar");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email"));
    const password = String(fd.get("password"));
    setLoading(true);
    if (modo === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (error) { toast.error("E-mail ou senha inválidos"); return; }
      navigate({ to: "/dashboard" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/dashboard" } });
      setLoading(false);
      if (error) { toast.error(error.message); return; }
      toast.success("Conta criada! Confira seu e-mail para confirmar o acesso.");
      setModo("entrar");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-hero-gradient">
      <div className="flex flex-1 flex-col justify-end px-6 pb-8 pt-16 text-hero-foreground">
        <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent font-display text-xl font-bold text-accent-foreground">NR</div>
        <h1 className="text-3xl font-bold">NR Transportes</h1>
        <p className="opacity-80">Painel do proprietário</p>
      </div>
      <form onSubmit={submit} className="space-y-4 rounded-t-3xl bg-background p-6 pb-10">
        <h2 className="text-xl font-semibold">{modo === "entrar" ? "Entrar" : "Criar conta"}</h2>
        <div className="space-y-1.5"><Label>E-mail</Label><Input name="email" type="email" required /></div>
        <div className="space-y-1.5"><Label>Senha</Label><Input name="password" type="password" minLength={6} required /></div>
        <Button type="submit" className="h-12 w-full" disabled={loading}>{loading ? "Aguarde..." : modo === "entrar" ? "Entrar" : "Cadastrar"}</Button>
        <button type="button" className="w-full text-sm text-primary" onClick={() => setModo(modo === "entrar" ? "cadastrar" : "entrar")}>
          {modo === "entrar" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
        </button>
      </form>
    </div>
  );
}
