import { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, X, User, LogOut, Sun, Moon, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";

export function Header() {
  const { user, logout } = useAuth();
  const { isDark, toggle: toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isAdminArea =
    location.pathname.startsWith("/admin") && location.pathname !== "/admin";

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/sobre-nos", label: "Sobre nós" },
    { to: "/servicos", label: "Serviços" },
    { to: "/cases", label: "Cases" },
    { to: "/blog", label: "Publicações" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border-soft bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-brand-navy/95">
      <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          to={isAdminArea ? "/admin/home" : "/"}
          onClick={() => setIsOpen(false)}
          className="flex shrink-0 items-center"
        >
          <img
            src="/logoHeader.svg"
            alt="D3TEC"
            className="h-7 w-auto brightness-0 dark:brightness-100"
          />
        </Link>

        <nav className="hidden min-w-0 items-center lg:flex">
          {!isAdminArea &&
            navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `relative whitespace-nowrap px-2.5 py-2 text-sm font-medium transition-colors xl:px-3 xl:text-[15px] ${
                    isActive
                      ? "text-brand-blue dark:text-brand-300"
                      : "text-brand-950/90 hover:text-brand-950 dark:text-white dark:hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {link.label}
                    <span
                      className={`absolute inset-x-4 -bottom-0.5 h-0.5 bg-brand-blue transition-opacity dark:bg-brand-300 ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}

          {!isAdminArea && (
            <Link
              to="/contato"
              className="ml-3 inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md bg-brand-blue px-4 text-sm font-semibold text-white shadow-lg shadow-brand-blue/25 transition hover:-translate-y-0.5 hover:bg-brand-blue-deep dark:bg-brand-700 dark:shadow-brand-700/25 dark:hover:bg-brand-600 xl:ml-5 xl:px-5 xl:text-[15px]"
            >
              Fale conosco
              <ArrowUpRight className="size-4" />
            </Link>
          )}

          {user && (
            <div className="ml-3 flex shrink-0 items-center gap-2 border-l border-border-soft pl-3 dark:border-white/10 xl:ml-4 xl:gap-3 xl:pl-4">
              <Link
                to="/admin/home"
                className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[13px] text-brand-950/80 transition-colors hover:text-brand-950 dark:text-white dark:hover:text-white"
              >
                <User className="size-4" />
                <span className="hidden max-w-[120px] truncate xl:inline">
                  {user?.name || "Admin"}
                </span>
              </Link>
              <button
                onClick={logout}
                className="flex size-8 items-center justify-center text-brand-950/70 transition-colors hover:text-red-600 dark:text-white dark:hover:text-red-400"
                title="Sair"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={(event) =>
              toggleTheme({ x: event.clientX, y: event.clientY })
            }
            className="flex size-10 shrink-0 items-center justify-center text-brand-950/60 transition-colors hover:text-brand-950 dark:text-white dark:hover:text-white"
            title={isDark ? "Modo claro" : "Modo escuro"}
            aria-label={
              isDark ? "Alternar para modo claro" : "Alternar para modo escuro"
            }
          >
            <span
              key={isDark ? "sun" : "moon"}
              className="theme-icon-pop flex size-4 items-center justify-center"
            >
              {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </span>
          </button>

          <button
            onClick={() => setIsOpen((p) => !p)}
            className="flex size-10 shrink-0 items-center justify-center text-brand-950/70 transition-colors hover:text-brand-950 dark:text-white dark:hover:text-white lg:hidden"
            aria-label={isOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="border-t border-border-soft bg-white lg:hidden dark:border-white/10 dark:bg-brand-navy">
          <nav className="container mx-auto flex flex-col px-4 py-3">
            {!isAdminArea &&
              navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `whitespace-nowrap border-l-2 px-4 py-3 text-[15px] font-medium transition-colors ${
                      isActive
                        ? "border-brand-blue bg-brand-blue-50 text-brand-blue dark:border-brand-300 dark:bg-brand-700/10 dark:text-brand-300"
                        : "border-transparent text-brand-950/90 hover:bg-brand-50 hover:text-brand-950 dark:text-white dark:hover:bg-white/5 dark:hover:text-white"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

            {!user && !isAdminArea && (
              <Link
                to="/contato"
                onClick={() => setIsOpen(false)}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-brand-blue text-[15px] font-semibold text-white dark:bg-brand-700"
              >
                Fale conosco
                <ArrowUpRight className="size-4" />
              </Link>
            )}

            {user && (
              <div className="mt-3 border-t border-border-soft pt-4 dark:border-white/10">
                <Link
                  to="/admin/home"
                  onClick={() => setIsOpen(false)}
                  className="mb-3 flex min-w-0 items-center gap-2 text-[15px] text-brand-950/90 hover:text-brand-950 dark:text-white dark:hover:text-white"
                >
                  <User className="size-4 shrink-0" />
                  <span className="truncate">{user?.name || "Admin"}</span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-md border border-border-soft py-3 text-[15px] font-medium text-brand-950/80 hover:text-red-600 dark:border-white/10 dark:text-white dark:hover:text-red-400"
                >
                  <LogOut className="size-4" /> Sair
                </button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
