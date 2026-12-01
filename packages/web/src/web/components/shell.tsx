import { type ReactNode, useEffect, useRef } from "react";
import { RunableBadge } from "@runablehq/website-runtime";
import { Link, useLocation } from "wouter";
import {
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  FileText,
  House,
  Images,
  LayoutDashboard,
  Menu,
  Phone,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { brand } from "../config/content";
import { useDemo } from "../config/demo";
const publicLinks = [
  ["/", "Início", House],
  ["/servicos", "Serviços", Sparkles],
  ["/galeria", "Galeria", Images],
  ["/orcamento", "Orçamento", FileText],
  ["/contactos", "Contactos", Phone],
] as const;
export const adminLinks = [
  ["/admin", "Painel", LayoutDashboard],
  ["/admin/pedidos", "Pedidos", ClipboardList],
  ["/admin/calendario", "Calendário", CalendarDays],
  ["/admin/servicos", "Serviços", Sparkles],
  ["/admin/galeria", "Galeria", Images],
  ["/admin/definicoes", "Definições", Settings],
] as const;
export function Brand({ admin = false }: { admin?: boolean }) {
  const {
    settings: [s],
  } = useDemo();
  return (
    <Link className="brand" to={admin ? "/admin" : "/"}>
      <span className="monogram" aria-hidden="true">
        {s.logo ? <img src={s.logo} alt="" /> : "EM"}
      </span>
      <span>
        <strong>{s.name}</strong>
        <small>{admin ? "Administração" : brand.caption}</small>
      </span>
    </Link>
  );
}
function NavLink({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  const [path] = useLocation();
  return (
    <Link className={className} to={to} aria-current={to === path ? "page" : undefined}>
      {children}
    </Link>
  );
}
export function PlatformCredit() {
  return (
    <div className="platform-credit">
      <RunableBadge />
    </div>
  );
}
export function PublicShell({ children }: { children: ReactNode }) {
  const {
    settings: [s],
  } = useDemo();
  return (
    <div className="public-shell">
      <a className="skip" href="#main">
        Saltar para o conteúdo
      </a>
      <header className="public-header">
        <div className="wrap header-row">
          <Brand />
          <nav aria-label="Navegação principal" className="desktop-nav">
            <NavLink to="/">Início</NavLink>
            <NavLink to="/servicos">Serviços</NavLink>
            <NavLink to="/galeria">Galeria</NavLink>
            <NavLink to="/sobre">Sobre Nós</NavLink>
            <NavLink to="/contactos">Contactos</NavLink>
          </nav>
          <div className="header-actions">
            <span className={`pill ${s.highlight ? "pill-accent" : ""}`}>{brand.demo}</span>
            <NavLink className="btn head-cta" to="/orcamento">
              Solicitar Orçamento
            </NavLink>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className="public-footer">
        <div className="wrap footer-grid">
          <div>
            <Brand />
            <p>{s.tagline} · Angola</p>
          </div>
          <nav aria-label="Rodapé">
            <Link to="/servicos">Serviços</Link>
            <Link to="/galeria">Galeria</Link>
            <Link to="/sobre">Sobre Nós</Link>
            <Link to="/contactos">Contactos</Link>
          </nav>
          <div>
            <span className="pill">Conteúdo Ilustrativo (Demo)</span>
            <p>
              <Link to="/admin/login">
                Acesso administrativo <ArrowUpRight size={14} />
              </Link>
            </p>
          </div>
          <PlatformCredit />
        </div>
      </footer>
      <nav aria-label="Navegação inferior" className="bottom-nav">
        <div>
          {publicLinks.map(([path, label, Icon]) => (
            <NavLink key={path} to={path}>
              <Icon size={21} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
export function AdminShell({ children }: { children: ReactNode }) {
  const [path] = useLocation();
  const modal = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    modal.current?.close();
  }, [path]);
  return (
    <div className="admin-shell">
      <a className="skip" href="#main">
        Saltar para o conteúdo
      </a>
      <aside className="admin-side">
        <Brand admin />
        <p className="eyebrow">ESPAÇO DE TRABALHO</p>
        <nav aria-label="Navegação administrativa">
          {adminLinks.map(([href, label, Icon]) => (
            <NavLink key={href} to={href}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-end">
          <Link to="/">
            Site público <ArrowUpRight size={15} />
          </Link>
          <Link to="/admin/login">Sair da demonstração</Link>
          <span className="pill">Dados Demo</span>
        </div>
      </aside>
      <header className="admin-top">
        <Brand admin />
        <button
          className="icon-btn"
          aria-label="Abrir menu administrativo"
          onClick={() => modal.current?.showModal()}
        >
          <Menu size={23} />
        </button>
      </header>
      <main id="main" tabIndex={-1} className="admin-main">
        {children}
        <PlatformCredit />
      </main>
      <nav className="bottom-nav admin-bottom" aria-label="Navegação rápida administrativa">
        <div>
          {adminLinks
            .filter(([, l]) => l !== "Galeria" && l !== "Definições")
            .map(([href, label, Icon]) => (
              <NavLink key={href} to={href}>
                <Icon size={20} />
                {label}
              </NavLink>
            ))}
          <button
            onClick={() => modal.current?.showModal()}
            aria-label="Mais opções administrativas"
          >
            <Menu size={20} />
            Mais
          </button>
        </div>
      </nav>
      <dialog ref={modal} className="menu-dialog" aria-label="Menu administrativo" closedby="any">
        <div>
          <div className="row spread">
            <h2>Administração</h2>
            <button
              className="icon-btn"
              onClick={() => modal.current?.close()}
              aria-label="Fechar menu"
            >
              <X size={21} />
            </button>
          </div>
          <nav aria-label="Todas as páginas administrativas">
            {adminLinks.map(([href, label, Icon]) => (
              <NavLink key={href} to={href}>
                <Icon size={19} />
                {label}
              </NavLink>
            ))}
            <Link to="/">Site público</Link>
            <Link to="/admin/login">Sair da demonstração</Link>
          </nav>
        </div>
      </dialog>
    </div>
  );
}
export function PageIntro({
  tag,
  title,
  children,
}: {
  tag: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="page-intro">
      <div className="wrap">
        <p className="eyebrow">{tag}</p>
        <h1>{title}</h1>
        {children && <p>{children}</p>}
      </div>
    </section>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <output className="empty">{children}</output>;
}
