import { useAuth } from "@/lib/auth";
import { useLocation, Link } from "wouter";
import { useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { LogOut, LayoutDashboard, CheckSquare, Plus, Moon, Sun, ShieldCheck } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useGetMe } from "@workspace/api-client-react";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { token, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();

  const { data: me } = useGetMe({
    query: { enabled: !!token },
  });

  useEffect(() => {
    if (!token) {
      setLocation("/login");
    }
  }, [token, setLocation]);

  if (!token) return null;

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Дашборд" },
    { href: "/tasks", icon: CheckSquare, label: "Все задачи" },
    { href: "/tasks/new", icon: Plus, label: "Новая задача", accent: true },
  ];

  if (me?.isAdmin) {
    navItems.push({ href: "/admin", icon: ShieldCheck, label: "Администрирование", accent: false } as typeof navItems[0]);
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        <Sidebar>
          <SidebarHeader className="p-4">
            <div className="flex items-center gap-2 font-semibold text-lg text-primary">
              <CheckSquare className="w-6 h-6" />
              <span>Задачи</span>
            </div>
            {me && (
              <div className="mt-2 text-xs text-muted-foreground truncate">
                {me.name}
                {me.isAdmin && <span className="ml-1 text-violet-500">(Администратор)</span>}
              </div>
            )}
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarMenu>
                {navItems.map(item => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild isActive={location === item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-2 ${(item as {accent?: boolean}).accent ? "text-primary" : item.href === "/admin" ? "text-violet-600" : ""}`}
                      >
                        <item.icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4">
            <div className="flex flex-col gap-2">
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{theme === "dark" ? "Светлая тема" : "Темная тема"}</span>
              </Button>
              <Button
                variant="ghost"
                className="w-full justify-start gap-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={logout}
              >
                <LogOut className="w-4 h-4" />
                <span>Выйти</span>
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <main className="flex-1 flex flex-col min-w-0">
          <div className="p-4 border-b flex items-center md:hidden">
            <SidebarTrigger />
            <span className="ml-4 font-semibold text-primary">Задачи</span>
          </div>
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
