import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { Link, Route, Switch, useLocation } from "wouter";
import { AgentFeedback } from "@runablehq/website-runtime";
import { DemoProvider, useDemo } from "./config/demo";
import { AdminShell, PageIntro, PublicShell } from "./components/shell";
import Home from "./pages/home";
const Services = lazy(() => import("./pages/public").then((m) => ({ default: m.Services })));
const Gallery = lazy(() => import("./pages/gallery"));
const About = lazy(() => import("./pages/public").then((m) => ({ default: m.About })));
const Contact = lazy(() => import("./pages/public").then((m) => ({ default: m.Contact })));
const Quote = lazy(() => import("./pages/quote"));
const Login = lazy(() => import("./pages/admin-login"));
const Setup = lazy(() => import("./pages/admin-setup"));
const Dashboard = lazy(() => import("./pages/admin").then((m) => ({ default: m.Dashboard })));
const Requests = lazy(() => import("./pages/admin").then((m) => ({ default: m.Requests })));
const Calendar = lazy(() => import("./pages/calendar"));
const AdminServices = lazy(() =>
  import("./pages/admin-edit").then((m) => ({ default: m.AdminServices })),
);
const AdminGallery = lazy(() =>
  import("./pages/admin-edit").then((m) => ({ default: m.AdminGallery })),
);
const Settings = lazy(() =>
  import("./pages/admin-edit").then((m) => ({ default: m.SettingsPage })),
);
const names: Record<string, string> = {
  "/": "Atelier de Cenografia",
  "/servicos": "Serviços",
  "/galeria": "Galeria",
  "/sobre": "Sobre Nós",
  "/orcamento": "Solicitar Orçamento",
  "/contactos": "Contactos",
  "/admin/login": "Acesso Administrativo",
  "/admin/setup": "Configuração do Administrador",
  "/admin": "Painel Geral",
  "/admin/pedidos": "Gestão de Pedidos",
  "/admin/calendario": "Calendário",
  "/admin/servicos": "Gestão de Serviços",
  "/admin/galeria": "Gestão de Galeria",
  "/admin/definicoes": "Gestão de Conteúdos",
};
function AdminGuard({ children }: { children: ReactNode }) {
  const [, go] = useLocation();
  const [state, setState] = useState<"checking" | "authenticated" | "error">("checking");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then(async (response) => {
        if (response.status === 401) {
          if (active) go("/admin/login");
          return null;
        }
        if (!response.ok) throw new Error("Falha ao verificar sessão.");
        return response.json();
      })
      .then((result) => {
        if (!active || !result) return;
        setState(result.authenticated ? "authenticated" : "error");
        if (!result.authenticated) go("/admin/login");
      })
      .catch(() => {
        if (active) setState("error");
      });
    return () => {
      active = false;
    };
  }, [go]);

  if (state === "checking") return <output className="wrap section">A verificar acesso administrativo…</output>;
  if (state === "error") {
    return (
      <div className="wrap section" role="alert">
        <h1>Não foi possível verificar o acesso.</h1>
        <p>O servidor não respondeu correctamente. Tente novamente.</p>
        <button className="btn" onClick={() => window.location.reload()}>Tentar novamente</button>
      </div>
    );
  }
  return <>{children}</>;
}
class ErrorState extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <div className="wrap section" role="alert">
        <h1>Não foi possível abrir esta página.</h1>
        <p>Tente voltar a carregar. Se estiver offline, verifique a ligação.</p>
        <button className="btn" onClick={() => window.location.reload()}>
          Tentar novamente
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function Routes() {
  const [path] = useLocation();
  const {
    settings: [{ name }],
  } = useDemo();
  useEffect(() => {
    document.title = `${names[path] ?? "Página não encontrada"} — ${name}`;
  }, [path, name]);
  useEffect(() => {
    const headings = Array.from(document.querySelectorAll<HTMLElement>("main h1, main h2"));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      headings.forEach((heading) => heading.classList.remove("motion-reveal", "is-visible"));
      document.body.classList.remove("motion-ready");
      return;
    }
    document.body.classList.add("motion-ready");
    if (!("IntersectionObserver" in window)) {
      headings.forEach((heading) => heading.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    headings.forEach((heading) => {
      heading.classList.add("motion-reveal");
      observer.observe(heading);
    });
    return () => observer.disconnect();
  }, [path]);
  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [path]);
  const routes = (
    <Suspense fallback={<output className="wrap section">A carregar…</output>}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/servicos" component={Services} />
        <Route path="/galeria" component={Gallery} />
        <Route path="/sobre" component={About} />
        <Route path="/orcamento" component={Quote} />
        <Route path="/contactos" component={Contact} />
        <Route path="/admin/login" component={Login} />
        <Route path="/admin/setup" component={Setup} />
        <Route path="/admin" component={Dashboard} />
        <Route path="/admin/pedidos" component={Requests} />
        <Route path="/admin/calendario" component={Calendar} />
        <Route path="/admin/servicos" component={AdminServices} />
        <Route path="/admin/galeria" component={AdminGallery} />
        <Route path="/admin/definicoes" component={Settings} />
        <Route>
          <PageIntro tag="ERRO 404" title="Esta página não foi encontrada.">
            O endereço pode ter mudado ou já não estar disponível.
          </PageIntro>
          <div className="wrap section">
            <Link className="btn" to="/">
              Voltar ao Início
            </Link>
          </div>
        </Route>
      </Switch>
    </Suspense>
  );
  const body = <ErrorState key={path}>{routes}</ErrorState>;
  return path === "/admin/login" || path === "/admin/setup" ? (
    body
  ) : path.startsWith("/admin/") || path === "/admin" ? (
    <AdminGuard><AdminShell>{body}</AdminShell></AdminGuard>
  ) : (
    <PublicShell>{body}</PublicShell>
  );
}
export default function App() {
  useEffect(() => {
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(console.warn);
  }, []);
  return (
    <DemoProvider>
      <Routes />
      {import.meta.env.DEV && <AgentFeedback />}
    </DemoProvider>
  );
}
