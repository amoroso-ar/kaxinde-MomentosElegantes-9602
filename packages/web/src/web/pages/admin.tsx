import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Eye,
  EyeOff,
  Images,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import { Brand, Empty, PlatformCredit } from "../components/shell";
import { asDate, media, setupEvents, states, type Request, type Status } from "../config/content";
import { useDemo } from "../config/demo";
export function AdminIntro({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="admin-intro section-head">
      <div>
        <p className="eyebrow">Administração · Dados Demo</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}
export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`pill status ${["Confirmado", "Publicado", "Visível"].includes(status) ? "is-good" : status === "Em Análise" ? "is-pending" : ""}`}
    >
      {status}
    </span>
  );
}
export function Login() {
  const [, go] = useLocation();
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState(false);
  function enter(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.currentTarget.reset();
    go("/admin");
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
          <p>Área de demonstração para explorar o painel da direcção artística e da produção.</p>
        </div>
      </section>
      <section className="login-form">
        <div>
          <p className="eyebrow">
            <LockKeyhole size={15} /> Ambiente de demonstração
          </p>
          <h1>Iniciar Sessão</h1>
          <p>Interface ilustrativa. Não utilize credenciais reais.</p>
          <form className="stack" onSubmit={enter}>
            <div>
              <label htmlFor="demo-email">E-mail profissional</label>
              <input
                id="demo-email"
                aria-label="E-mail profissional"
                placeholder="demo@example.invalid"
                type="email"
                required
                autoComplete="off"
              />
            </div>
            <div>
              <label htmlFor="demo-password">Palavra-passe</label>
              <div className="password">
                <input
                  id="demo-password"
                  aria-label="Palavra-passe"
                  placeholder="Palavra-passe fictícia"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="off"
                />
                <button
                  className="icon-btn"
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label={show ? "Ocultar palavra-passe" : "Mostrar palavra-passe"}
                >
                  {show ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
            <button type="button" className="text-link" onClick={() => setNotice(!notice)}>
              Esqueceu a palavra-passe?
            </button>
            {notice && <output>Não existe recuperação de palavra-passe nesta demonstração.</output>}
            <button className="btn" type="submit">
              Entrar no Painel Administrativo
            </button>
          </form>
          <Link to="/admin" className="text-link login-link">
            Abrir painel sem credenciais <ArrowRight size={16} />
          </Link>
          <Link className="login-home" to="/">
            ← Voltar ao site público
          </Link>
          <PlatformCredit />
        </div>
      </section>
    </main>
  );
}
function RequestList({
  list,
  onSelect,
  selected,
  compact = false,
}: {
  list: Request[];
  onSelect?: (id: string) => void;
  selected?: string;
  compact?: boolean;
}) {
  if (!list.length) return <Empty>Nenhum pedido corresponde ao filtro.</Empty>;
  return (
    <table className="request-table" aria-label="Pedidos de orçamento">
      <thead>
        <tr className="request-row table-head">
          <th scope="col">Cliente</th>
          <th scope="col">Categoria</th>
          <th scope="col">Data</th>
          <th scope="col">Estado</th>
        </tr>
      </thead>
      <tbody>
        {list.map((r) => (
          <tr className={`request-row ${selected === r.id ? "selected" : ""}`} key={r.id}>
            <td className="request-client">
              {onSelect ? (
                <button
                  className="text-link"
                  onClick={() => onSelect(r.id)}
                  aria-label={`Ver pedido de ${r.name}`}
                  aria-pressed={selected === r.id}
                >
                  {r.name}
                </button>
              ) : (
                <Link to={`/admin/pedidos?pedido=${r.id}`}>{r.name}</Link>
              )}
            </td>
            <td className="request-category">
              {r.category}
              {!compact && <small> · {r.guests} conv.</small>}
            </td>
            <td className="request-date mono">{asDate(r.date)}</td>
            <td className="request-status">
              <StatusPill status={r.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
export function Dashboard() {
  const {
    requests: [list],
    services: [services],
    gallery: [images],
  } = useDemo();
  const stats = [
    [
      "Pedidos Pendentes",
      list.filter((r) => ["Novo", "Em Análise"].includes(r.status)).length,
      "A aguardar revisão",
      ClipboardList,
    ],
    [
      "Eventos Confirmados",
      list.filter((r) => r.status === "Confirmado").length,
      "Pedidos com confirmação local",
      CalendarDays,
    ],
    [
      "Serviços Activos",
      services.filter((service) => service.visible).length,
      "Visíveis no site público",
      Sparkles,
    ],
    ["Imagens na Galeria", images.length, "Referências de decoração", Images],
  ] as const;
  return (
    <>
      <AdminIntro
        title="Visão Geral do Atelier"
        description="Resumo de pedidos, eventos e conteúdos."
      >
        <Link className="btn" to="/admin/pedidos">
          Gerir Pedidos <ArrowRight size={16} />
        </Link>
      </AdminIntro>
      <section className="stats" aria-label="Indicadores">
        {stats.map(([label, count, note, Icon]) => (
          <article className="panel stat" key={label}>
            <Icon size={19} />
            <p>{label}</p>
            <strong>{String(count).padStart(2, "0")}</strong>
            <small>{note}</small>
          </article>
        ))}
      </section>
      <div className="dashboard-grid">
        <section className="panel dash-panel">
          <div className="section-head">
            <h2>Pedidos Recentes</h2>
            <Link className="text-link" to="/admin/pedidos">
              Ver todos <ArrowRight size={15} />
            </Link>
          </div>
          <RequestList list={list.slice(0, 3)} compact />
        </section>
        <div className="stack">
          <section className="panel dash-panel">
            <div className="section-head">
              <h2>Próximos Eventos</h2>
              <Link to="/admin/calendario" className="text-link">
                Agenda
              </Link>
            </div>
            {!setupEvents.some((event) => event.status === "Confirmado") && (
              <Empty>Nenhum evento confirmado.</Empty>
            )}
            {setupEvents
              .filter((e) => e.status === "Confirmado")
              .map((r) => (
                <div className="dash-event" key={r.date}>
                  <span className="pill mono">{asDate(r.date).slice(0, 5)}</span>
                  <div>
                    <strong>{r.title}</strong>
                    <small>{r.detail}</small>
                  </div>
                </div>
              ))}
          </section>
          <section className="panel dash-panel">
            <h2>Resumo de Actividade</h2>
            <ul className="activity">
              <li>
                <Link className="text-link" to="/admin/definicoes">
                  Gerir conteúdos do site
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
export function Requests() {
  const {
    requests: [list, setList],
  } = useDemo();
  const first = new URLSearchParams(location.search).get("pedido") ?? list[0]?.id ?? "";
  const [selected, setSelected] = useState(first);
  const [status, setStatus] = useState<Status | "Todos">("Todos");
  const [notice, setNotice] = useState("");
  const filtered = list.filter((r) => status === "Todos" || r.status === status);
  const r = filtered.find((x) => x.id === selected);
  function change(next: Status) {
    if (!r) return;
    setList((old) => old.map((x) => (x.id === r.id ? { ...x, status: next } : x)));
    setNotice(`Estado actualizado para «${next}» nesta sessão de demonstração.`);
  }
  return (
    <>
      <AdminIntro
        title="Gestão de Pedidos"
        description="Lista de pedidos de orçamento e painel de detalhe (Dados Demo)."
      />
      <div className="admin-split">
        <section className="panel dash-panel">
          <div className="inline-field">
            <label htmlFor="status-filter">Filtrar por estado</label>
            <select
              id="status-filter"
              aria-label="Filtrar por estado"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as Status | "Todos");
                setNotice("");
              }}
            >
              <option value="Todos">Todos ({list.length})</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <RequestList
            list={filtered}
            selected={selected}
            onSelect={(id) => {
              setSelected(id);
              setNotice("");
            }}
          />
          {notice && <output className="notice">{notice}</output>}
        </section>
        <aside className="panel dash-panel">
          {r ? (
            <>
              <div className="row spread">
                <span className="eyebrow mono">#{r.id}</span>
                <StatusPill status={r.status} />
              </div>
              <h2>{r.name}</h2>
              <dl className="detail-grid">
                {[
                  ["Categoria", r.category],
                  ["Data Pretendida", asDate(r.date)],
                  ["Local", r.place],
                  ["Convidados", `${r.guests} pessoas`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="scope">
                <strong>Preferências do Cliente</strong>
                <p>{r.notes}</p>
              </div>
              <div className="row admin-actions">
                <button
                  className="btn"
                  disabled={r.status === "Confirmado"}
                  onClick={() => change("Confirmado")}
                >
                  Confirmar
                </button>
                <button
                  className="btn outline"
                  disabled={r.status === "Arquivado"}
                  onClick={() => change("Arquivado")}
                >
                  Arquivar
                </button>
              </div>
            </>
          ) : (
            <Empty>Seleccione um pedido para consultar os detalhes.</Empty>
          )}
        </aside>
      </div>
    </>
  );
}
