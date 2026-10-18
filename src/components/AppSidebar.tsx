import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, CalendarDays, FileText, Users, IdCard, Bus, Wallet, History, Wrench, BarChart3, Globe, Settings, LogOut,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";
import logoAmarelo from "@/assets/logo-nr-amarelo.png.asset.json";

export const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Agenda de serviços", url: "/agenda", icon: CalendarDays },
  { title: "Orçamentos", url: "/orcamentos", icon: FileText },
  { title: "Clientes e agências", url: "/clientes", icon: Users },
  { title: "Motoristas", url: "/motoristas", icon: IdCard },
  { title: "Veículos", url: "/veiculos", icon: Bus },
  { title: "Financeiro", url: "/financeiro", icon: Wallet },
  { title: "Histórico de viagens", url: "/historico", icon: History },
  { title: "Manutenção", url: "/manutencao", icon: Wrench },
  { title: "Relatórios", url: "/relatorios", icon: BarChart3 },
  { title: "Site público", url: "/", icon: Globe },
  { title: "Configurações", url: "/configuracoes", icon: Settings },
] as const;

export function AppSidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { setOpenMobile } = useSidebar();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const sair = async () => {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-3">
          <img src={logoAmarelo.url} alt="NR Transportes" width={799} height={799} className="h-11 w-11 shrink-0 object-contain" />
          <div className="leading-tight group-data-[collapsible=icon]:hidden">
            <div className="font-display font-semibold">NR Transportes</div>
            <div className="text-xs opacity-70">Turismo & Fretamento</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((it) => (
                <SidebarMenuItem key={it.url}>
                  <SidebarMenuButton asChild isActive={path === it.url} tooltip={it.title} size="lg">
                    <Link to={it.url} onClick={() => setOpenMobile(false)}>
                      <it.icon className="size-5" />
                      <span>{it.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={sair} tooltip="Sair">
              <LogOut className="size-5" /><span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
