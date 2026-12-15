import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, CalendarDays, ClipboardList, Images, Sparkles } from "lucide-react";
import { Empty } from "../components/shell";
import { asDate, states, type Request, type Status } from "../config/content";
import { client } from "../lib/api";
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
        <p className="eyebrow">Administração</p>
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
  const [list, setList] = useState<Request[]>([]);
  const [services, setServices] = useState<{ visible: boolean }[]>([]);
  const [images, setImages] = useState<{ id: string }[]>([]);
  const [events, setEvents] = useState<{ id: string; date: string; title: string; detail: string; status: string }[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      client.listAdminQuoteRequests(),
      client.listAdminServices(),
      client.listAdminGalleryItems(),
      client.listAdminCalendarEvents(),
    ]).then(([requests, serviceRecords, galleryRecords, eventRecords]) => {
      if (!active) return;
      setList(requests.map((record) => ({
        id: record.id,
        name: record.name,
        category: record.serviceName,
        date: record.eventDate,
        guests: record.guests,
        place: record.place,
        status: record.status as Status,
        notes: record.notes ?? "",
      })));
      setServices(serviceRecords);
      setImages(galleryRecords);
      setEvents(eventRecords);
    }).catch(() => {
      if (active) setNotice("Não foi possível carregar todos os indicadores da base de dados.");
    });
    return () => { active = false; };
  }, []);

  const stats = [
    ["Pedidos Pendentes", list.filter((item) => ["Novo", "Em Análise"].includes(item.status)).length, "A aguardar revisão", ClipboardList],
    ["Eventos Confirmados", events.filter((event) => event.status === "Confirmado").length, "Na agenda", CalendarDays],
    ["Serviços Activos", services.filter((service) => service.visible).length, "Visíveis no site público", Sparkles],
    ["Imagens na Galeria", images.length, "Referências de decoração", Images],
  ] as const;

  const upcoming = events.filter((event) => event.status === "Confirmado").sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);

  return (
    <>
      <AdminIntro title="Visão Geral do Atelier" description="Resumo dos pedidos, eventos e conteúdos guardados.">
        <Link className="btn" to="/admin/pedidos">Gerir Pedidos <ArrowRight size={16} /></Link>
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
      {notice && <output className="notice">{notice}</output>}
      <div className="dashboard-grid">
        <section className="panel dash-panel">
          <div className="section-head">
            <h2>Pedidos Recentes</h2>
            <Link className="text-link" to="/admin/pedidos">Ver todos <ArrowRight size={15} /></Link>
          </div>
          <RequestList list={list.slice(0, 3)} compact />
        </section>
        <div className="stack">
          <section className="panel dash-panel">
            <div className="section-head">
              <h2>Próximos Eventos</h2>
              <Link to="/admin/calendario" className="text-link">Agenda</Link>
            </div>
            {upcoming.length ? upcoming.map((event) => (
              <div className="dash-event" key={event.id}>
                <span className="pill mono">{asDate(event.date).slice(0, 5)}</span>
                <div><strong>{event.title}</strong><small>{event.detail}</small></div>
              </div>
            )) : <Empty>Nenhum evento confirmado.</Empty>}
          </section>
          <section className="panel dash-panel">
            <h2>Resumo de Actividade</h2>
            <ul className="activity">
              <li><Link className="text-link" to="/admin/definicoes">Gerir conteúdos do site</Link></li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
type AdminRequest = Request & { phone: string };

export function Requests() {
  const [list, setList] = useState<AdminRequest[]>([]);
  const [selected, setSelected] = useState("");
  const [status, setStatus] = useState<Status | "Todos">("Todos");
  const [notice, setNotice] = useState("A carregar pedidos…");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    client.listAdminQuoteRequests()
      .then((records) => {
        if (!active) return;
        const mapped: AdminRequest[] = records.map((record) => ({
          id: record.id,
          name: record.name,
          phone: record.phone,
          category: record.serviceName,
          date: record.eventDate,
          guests: record.guests,
          place: record.place,
          status: record.status as Status,
          notes: record.notes ?? "",
        }));
        setList(mapped);
        const requested = new URLSearchParams(location.search).get("pedido");
        setSelected(mapped.some((item) => item.id === requested) ? requested! : mapped[0]?.id ?? "");
        setNotice("");
      })
      .catch(() => {
        if (active) setNotice("Não foi possível carregar os pedidos da base de dados.");
      });
    return () => { active = false; };
  }, []);

  const filtered = list.filter((item) => status === "Todos" || item.status === status);
  const request = filtered.find((item) => item.id === selected);

  async function change(next: Status) {
    if (!request) return;
    setBusy(true);
    setNotice("");
    try {
      await client.updateQuoteRequestStatus({ id: request.id, status: next });
      setList((old) => old.map((item) => item.id === request.id ? { ...item, status: next } : item));
      setNotice(`Estado actualizado para «${next}» e guardado na base de dados.`);
    } catch {
      setNotice("Não foi possível actualizar o estado do pedido.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AdminIntro
        title="Gestão de Pedidos"
        description="Pedidos de orçamento recebidos e guardados na base de dados."
      />
      <div className="admin-split">
        <section className="panel dash-panel">
          <div className="inline-field">
            <label htmlFor="status-filter">Filtrar por estado</label>
            <select
              id="status-filter"
              aria-label="Filtrar por estado"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as Status | "Todos");
                setNotice("");
              }}
            >
              <option value="Todos">Todos ({list.length})</option>
              {states.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          {notice === "A carregar pedidos…" ? (
            <Empty>{notice}</Empty>
          ) : (
            <RequestList
              list={filtered}
              selected={selected}
              onSelect={(id) => {
                setSelected(id);
                setNotice("");
              }}
            />
          )}
          {notice && notice !== "A carregar pedidos…" && <output className="notice">{notice}</output>}
        </section>
        <aside className="panel dash-panel">
          {request ? (
            <>
              <div className="row spread">
                <span className="eyebrow mono">#{request.id}</span>
                <StatusPill status={request.status} />
              </div>
              <h2>{request.name}</h2>
              <dl className="detail-grid">
                {[
                  ["Telefone", request.phone],
                  ["Categoria", request.category],
                  ["Data Pretendida", asDate(request.date)],
                  ["Local", request.place],
                  ["Convidados", `${request.guests} pessoas`],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              {request.notes && (
                <div className="scope">
                  <strong>Preferências do Cliente</strong>
                  <p>{request.notes}</p>
                </div>
              )}
              <div className="row admin-actions">
                <button className="btn" disabled={busy || request.status === "Confirmado"} onClick={() => change("Confirmado")}>
                  Confirmar
                </button>
                <button className="btn outline" disabled={busy || request.status === "Arquivado"} onClick={() => change("Arquivado")}>
                  Arquivar
                </button>
              </div>
            </>
          ) : (
            <Empty>{list.length ? "Seleccione um pedido para consultar os detalhes." : "Ainda não existem pedidos guardados."}</Empty>
          )}
        </aside>
      </div>
    </>
  );
}
