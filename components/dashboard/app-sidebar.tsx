"use client";

import {
  BarChart3Icon,
  LayoutDashboardIcon,
  LineChartIcon,
  NewspaperIcon,
  PieChartIcon,
  XIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { PLATFORM_LIST } from "@/lib/data/platforms";
import type { Platform } from "@/lib/data/types";
import { cn } from "@/lib/utils";

type AppSidebarProps = {
  platforms: Platform[];
  onTogglePlatform: (platform: Platform) => void;
};

const NAV_ITEMS = [
  { href: "#overview", label: "Vue d'ensemble", icon: LayoutDashboardIcon },
  { href: "#audience", label: "Audience", icon: LineChartIcon },
  { href: "#engagement", label: "Engagement", icon: BarChart3Icon },
  { href: "#mix", label: "Mix plateformes", icon: PieChartIcon },
  { href: "#posts", label: "Publications", icon: NewspaperIcon },
];

/**
 * Barre latérale repliable : navigation interne et filtres de plateformes.
 */
export function AppSidebar({ platforms, onTogglePlatform }: AppSidebarProps) {
  const { isMobile, setOpenMobile } = useSidebar();

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground text-sm font-semibold">
            P
          </span>
          <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
            <p className="truncate text-sm font-semibold">Pulse</p>
            <p className="truncate text-xs text-muted-foreground">
              Analytics sociaux
            </p>
          </div>
          {isMobile ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              data-testid="sidebar-close"
              aria-label="Fermer la navigation"
              onClick={() => setOpenMobile(false)}
            >
              <XIcon />
            </Button>
          ) : null}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild tooltip={item.label}>
                    <a href={item.href}>
                      <item.icon />
                      <span>{item.label}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Plateformes</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {PLATFORM_LIST.map((platform) => {
                const active = platforms.includes(platform.id);
                return (
                  <SidebarMenuItem key={platform.id}>
                    <SidebarMenuButton
                      tooltip={platform.label}
                      isActive={active}
                      data-testid={`platform-${platform.id}`}
                      onClick={() => onTogglePlatform(platform.id)}
                    >
                      <span
                        className={cn(
                          "size-2.5 rounded-full",
                          active ? "opacity-100" : "opacity-35",
                        )}
                        style={{ backgroundColor: platform.color }}
                      />
                      <span>{platform.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <p className="px-2 text-[11px] leading-4 text-muted-foreground group-data-[collapsible=icon]:hidden">
          Données fictives au 28 déc. 2026. Aucune API sociale n&apos;est appelée.
        </p>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
