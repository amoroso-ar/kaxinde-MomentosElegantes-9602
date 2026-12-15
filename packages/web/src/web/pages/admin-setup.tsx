import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "wouter";
import { Brand, PlatformCredit } from "../components/shell";

export default function AdminSetup() {
  const [, go] = useLocation();
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/admin/setup-status")
      .then((response) => {
        if (!response.ok) throw new Error("Falha ao verificar configuração.");
        return response.json();
      })
      .then((result) => { setConfigured(Boolean(result.configured)); setChecked(true); })
      .catch(() => { setNotice("Não foi possível verificar o estado da configuração. Tente novamente mais tarde."); setChecked(true); });
  }, []);

  async function createAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const token = String(data.get("setupToken") ?? "");
    const email = String(data.get("email") ?? "").trim();
    const displayName = String(data.get("displayName") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirmation = String(data.get("confirmPassword") ?? "");

    if (password.length < 12) {
      setNotice("A palavra-passe deve ter pelo menos 12 caracteres.");
      return;
    }
    if (password !== confirmation) {
      setNotice("A confirmação da palavra-passe não coincide.");
      return;
    }

    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/bootstrap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-bootstrap-token": token,
        },
        body: JSON.stringify({ email, displayName, password }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice(result.error ?? "Não foi possível criar a conta administrativa.");
        return;
      }
      setConfigured(true);
      form.reset();
      go("/admin/login");
    } catch {
      setNotice("Não foi possível contactar o servidor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login" id="main" tabIndex={-1}>
      <section className="login-story">
        <Brand />
        <div>
          <p className="eyebrow">Configuração Inicial</p>
          <h2>Conta de Administração</h2>
          <p>Crie a conta única que terá acesso completo ao painel KAXINDE.</p>
        </div>
      </section>
      <section className="login-form">
        <div>
          <p className="eyebrow">Acesso protegido</p>
          <h1>Configurar Administrador</h1>
          {!checked ? (
            <p>A verificar se a conta administrativa já foi criada…</p>
          ) : configured === null ? (
            <p>O formulário de configuração está temporariamente indisponível.</p>
          ) : configured ? (
            <>
              <p>A conta administrativa já foi configurada. Não é possível criar outra conta por este processo.</p>
              <Link className="btn" to="/admin/login">Ir para o início de sessão</Link>
            </>
          ) : (
            <>
              <p>Use o código de configuração fornecido pelo responsável do ambiente. Escolha o seu próprio e-mail e palavra-passe.</p>
              <form className="stack" onSubmit={createAdmin}>
                <div>
                  <label htmlFor="setup-token">Código de configuração</label>
                  <input id="setup-token" name="setupToken" type="password" autoComplete="off" required disabled={busy} />
                </div>
                <div>
                  <label htmlFor="setup-name">Nome do administrador</label>
                  <input id="setup-name" name="displayName" autoComplete="name" minLength={2} maxLength={100} required disabled={busy} />
                </div>
                <div>
                  <label htmlFor="setup-email">E-mail de acesso</label>
                  <input id="setup-email" name="email" type="email" autoComplete="email" maxLength={254} required disabled={busy} />
                </div>
                <div>
                  <label htmlFor="setup-password">Criar palavra-passe</label>
                  <input id="setup-password" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={200} required disabled={busy} />
                </div>
                <div>
                  <label htmlFor="setup-confirm">Confirmar palavra-passe</label>
                  <input id="setup-confirm" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={200} required disabled={busy} />
                </div>
                <p className="notice">Mínimo de 12 caracteres. O código de configuração não é a palavra-passe de acesso e não deve ser partilhado.</p>
                <button className="btn" type="submit" disabled={busy}>{busy ? "A criar conta…" : "Criar conta administrativa"}</button>
              </form>
            </>
          )}
          {notice && <output className="notice" role="alert">{notice}</output>}
          <Link className="login-home" to="/admin/login">← Voltar ao início de sessão</Link>
          <PlatformCredit />
        </div>
      </section>
    </main>
  );
}
