import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Brand, PlatformCredit } from "../components/shell";
import { media } from "../config/content";

export default function AdminLogin() {
  const [, go] = useLocation();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [setupAvailable, setSetupAvailable] = useState(false);

  useEffect(() => {
    fetch("/api/admin/setup-status")
      .then((response) => response.ok ? response.json() : null)
      .then((result) => setSetupAvailable(Boolean(result && !result.configured)))
      .catch(() => setSetupAvailable(false));
  }, []);

  async function enter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? ""),
          password: String(form.get("password") ?? ""),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.authenticated) {
        setError(result.error ?? "Não foi possível iniciar sessão.");
        return;
      }
      go("/admin");
    } catch {
      setError("Não foi possível contactar o servidor. Verifique a ligação.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login" id="main" tabIndex={-1}>
      <section
        className="login-story"
        style={{
          backgroundImage: `linear-gradient(30deg,#281911ee,#28191144),url(${media.centerpiece})`,
        }}
      >
        <Brand />
        <div>
          <p className="eyebrow">Portal Interno</p>
          <h2>Gestão de Cenografia & Pedidos</h2>
          <p>Área reservada à administração da KAXINDE.</p>
        </div>
      </section>
      <section className="login-form">
        <div>
          <p className="eyebrow">
            <LockKeyhole size={15} /> Acesso protegido
          </p>
          <h1>Iniciar Sessão</h1>
          <p>Introduza as credenciais do administrador para continuar.</p>
          <form className="stack" onSubmit={enter}>
            <div>
              <label htmlFor="admin-email">E-mail profissional</label>
              <input
                id="admin-email"
                name="email"
                placeholder="nome@empresa.com"
                type="email"
                required
                autoComplete="username"
                maxLength={254}
                disabled={busy}
              />
            </div>
            <div>
              <label htmlFor="admin-password">Palavra-passe</label>
              <div className="password">
                <input
                  id="admin-password"
                  name="password"
                  placeholder="A sua palavra-passe"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  maxLength={200}
                  disabled={busy}
                />
                <button
                  className="icon-btn"
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                  disabled={busy}
                >
                  {show ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            {error && <output className="notice" role="alert">{error}</output>}
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "A verificar..." : "Entrar no Painel Administrativo"}
            </button>
          </form>
          {setupAvailable && <Link className="text-link login-link" to="/admin/setup">Configurar primeiro administrador</Link>}
          <Link className="login-home" to="/">
            ← Voltar ao site público
          </Link>
          <PlatformCredit />
        </div>
      </section>
    </main>
  );
}
