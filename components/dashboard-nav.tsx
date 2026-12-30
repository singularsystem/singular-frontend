"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";
import { isAdmin } from "@/source/infrastructure/common/config/roles";
import { isNeckbookEnabled } from "@/source/infrastructure/common/config/features";
import { canAccessFeature } from "@/source/view-model/plan/canAccessFeature";
import type { FeatureId } from "@/source/model/entities/plan/FeatureMatrix";
import {
  BookMarked,
  BookOpen,
  Building2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileCheck,
  FileText,
  GraduationCap,
  HelpCircle,
  Home,
  ListChecks,
  LogOut,
  School,
  ShieldCheck,
  User,
  Users,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SidebarNavItem } from "./sidebar-nav-item";
import { BrandLogo } from "@/components/brand/brand-logo";
import { toast } from "./ui/use-toast";

export interface NavChildItem {
  title: string;
  href: string;
  icon: any;
  feature: FeatureId;
}

export interface NavMenuItem {
  title: string;
  href: string;
  icon: any;
  feature?: FeatureId;
  children?: NavChildItem[];
}

export const MENU_ITEMS: NavMenuItem[] = [
  {
    title: "Painel Geral",
    href: "/dashboard",
    icon: Home,
    feature: "dashboard",
  },
  {
    title: "Escolas",
    href: "/escolas",
    icon: School,
    feature: "escolas",
  },
  {
    title: "Alunos",
    href: "/alunos",
    icon: Users,
    feature: "alunos",
  },
  {
    title: "Professor Regular",
    href: "",
    icon: GraduationCap,
    children: [
      {
        title: "Questionário",
        href: "/professor-questionario",
        icon: ListChecks,
        feature: "professorQuestionario",
      },
      {
        title: "Triagem",
        href: "/professor-triagem",
        icon: ClipboardList,
        feature: "professorTriagem",
      },
      {
        title: "Estudo de Caso",
        href: "/professor-avaliacao",
        icon: ClipboardCheck,
        feature: "estudoDeCaso",
      },
      ...(isNeckbookEnabled
        ? [
            {
              title: "Livro Didático",
              href: "/livros/gerar",
              icon: BookOpen,
              feature: "livroDidatico" as FeatureId,
            },
          ]
        : []),
    ],
  },
  {
    title: "Relatórios Biopsicossociais",
    href: "/relatorios",
    icon: FileText,
    feature: "relatoriosBio",
  },
  {
    title: "PAEE",
    href: "/paee",
    icon: BookOpen,
    feature: "paee",
  },
  {
    title: "PEI",
    href: "/pei",
    icon: BookMarked,
    feature: "pei",
  },
  {
    title: "Relatório Final AEE",
    href: "/relatorio-aee",
    icon: FileCheck,
    feature: "relatorioFinalAee",
  },
  {
    title: "Acomp. Estudos de Caso",
    href: "/acompanhamento-estudos-caso",
    icon: ClipboardList,
    feature: "acompEstudosCaso",
  },
  {
    title: "Acomp. Biopsicossocial",
    href: "/acompanhamento-biopsicossocial",
    icon: FileText,
    feature: "acompBio",
  },
  {
    title: "Usuários da Escola",
    href: "/escola/usuarios",
    icon: Users,
    feature: "escolaUsuarios",
  },
  {
    title: "Configurações da Escola",
    href: "/escola/configuracoes",
    icon: School,
    feature: "escolaConfiguracoes",
  },
  {
    title: "Usuários",
    href: "/usuarios",
    icon: User,
    feature: "usuariosAdmin",
  },
  {
    title: "Central de Ajuda",
    href: "/ajuda",
    icon: HelpCircle,
    feature: "ajuda",
  },
];

interface DashboardNavProps {
  isCollapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function DashboardNav({
  isCollapsed,
  onToggle,
  mobileOpen = false,
  onMobileClose,
}: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [openPopupId, setOpenPopupId] = useState<string | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isCollapsed) setOpenPopupId(null);
  }, [isCollapsed]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setOpenPopupId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getNavItems = () => {
    if (!user?.roles || !Array.isArray(user.roles) || user.roles.length === 0) {
      return [];
    }

    const filteredItems: NavMenuItem[] = [];

    for (const item of MENU_ITEMS) {
      if (item.children) {
        const visibleChildren = item.children.filter((child) =>
          canAccessFeature(
            user.planType,
            user.planStatus,
            user.roles,
            child.feature
          )
        );
        if (visibleChildren.length > 0) {
          filteredItems.push({
            ...item,
            children: visibleChildren,
          });
        }
      } else if (item.feature) {
        if (
          canAccessFeature(
            user.planType,
            user.planStatus,
            user.roles,
            item.feature
          )
        ) {
          filteredItems.push(item);
        }
      }
    }

    if (isAdmin(user.roles)) {
      const adminItems: NavMenuItem[] = [
        {
          title: "Administração",
          href: "/admin/tenants",
          icon: ShieldCheck,
        },
      ];
      if (isNeckbookEnabled) {
        adminItems.push({
          title: "Neckbook",
          href: "/admin/neckbook-cotas",
          icon: Building2,
        });
      }
      const helpIndex = filteredItems.findIndex(
        (item) => item.href === "/ajuda" || item.title === "Central de Ajuda"
      );
      if (helpIndex !== -1) {
        filteredItems.splice(helpIndex, 0, ...adminItems);
      } else {
        filteredItems.push(...adminItems);
      }
    }

    return filteredItems;
  };

  const navItems = getNavItems();

  const handleLogout = async () => {
    try {
      await logout();

      toast({
        title: "Sessão encerrada com sucesso",
        variant: "success",
      });
      router.push("/login");
    } catch (error) {
      console.error(error);
      toast({
        title: "Erro inesperado",
        description: "Não foi possível encerrar a sessão.",
      });
    }
  };

  const effectiveCollapsed = mobileOpen ? false : isCollapsed;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Menu lateral"
        className={cn(
          "bg-brand-navy text-white flex flex-col transition-all duration-300 ease-in-out",
          "fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw]",
          mobileOpen
            ? "translate-x-0 shadow-2xl visible"
            : "-translate-x-full invisible lg:visible",
          "lg:static lg:translate-x-0 lg:flex-shrink-0 lg:shadow-none",
          isCollapsed ? "lg:w-20" : "lg:w-72",
        )}
      >
        <div className="p-4 border-b border-white/10 shrink-0">
          <div className="flex items-center justify-between gap-2 overflow-hidden">
            <BrandLogo
              bg="dark"
              width={effectiveCollapsed ? 36 : 140}
              variant={effectiveCollapsed ? "symbol-orange" : "horizontal-white"}
            />
            <button
              type="button"
              onClick={onToggle}
              className="hidden lg:inline-flex p-2 rounded-lg hover:bg-white/10 transition-colors duration-200 shrink-0"
              aria-label={isCollapsed ? "Expandir menu" : "Recolher menu"}
            >
              {isCollapsed ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </button>
            <button
              type="button"
              onClick={onMobileClose}
              className="lg:hidden inline-flex p-2 rounded-lg hover:bg-white/10 transition-colors duration-200 shrink-0"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 relative overflow-y-auto">
          {navItems.map((item) => (
            <SidebarNavItem
              key={item.title}
              item={item}
              isCollapsed={effectiveCollapsed}
              pathname={pathname}
              isOpen={openPopupId === item.title}
              setIsOpen={(open) => setOpenPopupId(open ? item.title : null)}
              popupRef={popupRef}
              onNavigate={onMobileClose}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 shrink-0">
          <Button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-white/10 transition-colors duration-600 group"
          >
            <LogOut className="w-5 h-5 text-gray-300 group-hover:text-red-400" />
            {!effectiveCollapsed && (
              <span className="font-medium text-gray-300 group-hover:text-red-400">
                Sair
              </span>
            )}
          </Button>
        </div>
      </aside>
    </>
  );
}
