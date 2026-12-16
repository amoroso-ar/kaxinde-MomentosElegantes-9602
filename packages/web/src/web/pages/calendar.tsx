import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Empty } from "../components/shell";
import { client } from "../lib/api";
import { AdminIntro, StatusPill } from "./admin";
const short = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const fmt = (d: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-AO", options).format(d);
const iso = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const add = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monday = (d: Date) => add(d, -((d.getDay() + 6) % 7));
type CalendarRecord = { id: string; title: string; detail: string; date: string; location: string | null; status: string; requestId: string | null };
export default function Calendar() {
  const [base, setBase] = useState(new Date());
  const [events, setEvents] = useState<CalendarRecord[]>([]);
  const [notice, setNotice] = useState("A carregar calendário…");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<CalendarRecord | null>(null);
  useEffect(() => {
    let active = true;
    client.listAdminCalendarEvents()
      .then((records) => {
        if (!active) return;
        setEvents(records);
        setNotice("");
      })
      .catch(() => { if (active) setNotice("Não foi possível carregar os eventos da base de dados."); });
    return () => { active = false; };
  }, []);
  const [mode, setMode] = useState<"month" | "week">("month");
  const [selected, setSelected] = useState("");
  const start =
    mode === "month" ? monday(new Date(base.getFullYear(), base.getMonth(), 1)) : monday(base);
  const days = Array.from(
    {
      length:
        mode === "month"
          ? 7 *
            Math.ceil(
              (((new Date(base.getFullYear(), base.getMonth(), 1).getDay() + 6) % 7) +
                new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()) /
                7,
            )
          : 7,
    },
    (_, i) => add(start, i),
  );
  const title =
    mode === "month"
      ? fmt(base, { month: "long", year: "numeric" })
      : `${fmt(start, { day: "numeric", month: "short" })} – ${fmt(add(start, 6), { day: "numeric", month: "short", year: "numeric" })}`;
  const visibleEvents = events.filter((event) =>
    selected
      ? event.date === selected
      : mode === "month"
        ? event.date.startsWith(iso(base).slice(0, 7))
        : days.some((day) => iso(day) === event.date),
  );
  async function saveEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const date = String(data.get("date") ?? "");
    const detail = String(data.get("detail") ?? "").trim();
    const location = String(data.get("location") ?? "").trim();
    if (!title || !date) {
      setNotice("Indique o título e a data do evento.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const saved = editing
        ? await client.updateCalendarEvent({
            id: editing.id,
            title,
            date,
            detail,
            location: location || null,
            status: editing.status as "Novo" | "Em Análise" | "Confirmado" | "Arquivado",
            requestId: editing.requestId,
          })
        : await client.createCalendarEvent({
            title,
            date,
            detail,
            location: location || null,
            status: "Novo",
            requestId: null,
          });
      setEvents((old) => {
        const next = old.filter((item) => item.id !== saved.id);
        next.push(saved);
        return next.sort((a, b) => a.date.localeCompare(b.date));
      });
      setSelected(saved.date);
      setEditing(null);
      form.reset();
      setNotice(editing ? "Evento actualizado na base de dados." : "Evento guardado na base de dados.");
    } catch {
      setNotice("Não foi possível guardar o evento.");
    } finally {
      setBusy(false);
    }
  }

  async function removeEvent(id: string) {
    setBusy(true);
    setNotice("");
    try {
      await client.deleteCalendarEvent({ id });
      setEvents((old) => old.filter((event) => event.id !== id));
      if (editing?.id === id) setEditing(null);
      setNotice("Evento removido da base de dados.");
    } catch {
      setNotice("Não foi possível remover o evento.");
    } finally {
      setBusy(false);
    }
  }

  function move(delta: number) {
    setSelected("");
    setBase((d) =>
      mode === "month" ? new Date(d.getFullYear(), d.getMonth() + delta, 1) : add(d, delta * 7),
    );
  }
  return (
    <>
      <AdminIntro
        title="Calendário de Eventos"
        description="Agenda persistente de montagens e eventos · vista mensal ou semanal."
      />
      <section className="panel calendar-panel">
        <div className="calendar-toolbar">
          <div className="row">
            <button
              className="icon-btn"
              aria-label={mode === "month" ? "Mês anterior" : "Semana anterior"}
              onClick={() => move(-1)}
            >
              <ChevronLeft />
            </button>
            <h2 aria-live="polite">{title}</h2>
            <button
              className="icon-btn"
              aria-label={mode === "month" ? "Próximo mês" : "Próxima semana"}
              onClick={() => move(1)}
            >
              <ChevronRight />
            </button>
          </div>
          <div className="filters">
            <button
              className="chip"
              aria-pressed={mode === "month"}
              onClick={() => {
                setMode("month");
                setSelected("");
              }}
            >
              Mensal
            </button>
            <button
              className="chip"
              aria-pressed={mode === "week"}
              onClick={() => {
                setMode("week");
                setSelected("");
              }}
            >
              Semanal
            </button>
          </div>
        </div>
        <div className="calendar-grid">
          {short.map((x) => (
            <div className="weekday" key={x}>
              {x}
            </div>
          ))}
          {days.map((d) => {
            const key = iso(d);
            const event = events.find((item) => item.date === key);
            return (
              <button
                key={key}
                className={`calendar-day ${d.getMonth() !== base.getMonth() && mode === "month" ? "other" : ""}`}
                aria-pressed={selected === key}
                aria-label={`${fmt(d, { dateStyle: "full" })}${event ? `, ${event.title}` : ""}`}
                onClick={() => setSelected(selected === key ? "" : key)}
              >
                <span>{d.getDate()}</span>
                {event && (
                  <span className="calendar-mark">
                    <i />
                    {event.title}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
      <section className="panel stack editor">
        <h2>{editing ? "Editar evento da agenda" : "Adicionar evento à agenda"}</h2>
        <form className="stack" key={editing?.id ?? "new"} onSubmit={saveEvent}>
          <div className="two">
            <div>
              <label htmlFor="calendar-title">Título</label>
              <input id="calendar-title" name="title" defaultValue={editing?.title} required maxLength={140} disabled={busy} />
            </div>
            <div>
              <label htmlFor="calendar-date">Data</label>
              <input id="calendar-date" name="date" type="date" defaultValue={editing?.date} required disabled={busy} />
            </div>
          </div>
          <div className="two">
            <div>
              <label htmlFor="calendar-location">Local (opcional)</label>
              <input id="calendar-location" name="location" defaultValue={editing?.location ?? ""} maxLength={180} disabled={busy} />
            </div>
            <div>
              <label htmlFor="calendar-detail">Notas (opcional)</label>
              <input id="calendar-detail" name="detail" defaultValue={editing?.detail} maxLength={2000} disabled={busy} />
            </div>
          </div>
          <div className="row admin-actions">
            <button className="btn" type="submit" disabled={busy}>{busy ? "A guardar…" : editing ? "Guardar alterações" : "Guardar evento"}</button>
            {editing && <button className="btn outline" type="button" disabled={busy} onClick={() => setEditing(null)}>Cancelar edição</button>}
          </div>
        </form>
        {notice && <output className="notice">{notice}</output>}
      </section>
      <section className="calendar-agenda">
        <div className="section-head">
          <h2>
            {selected
              ? `Eventos de ${fmt(new Date(`${selected}T12:00:00`), { day: "numeric", month: "long" })}`
              : "Eventos neste período"}
          </h2>
          {selected && (
            <button className="text-link" onClick={() => setSelected("")}>
              Mostrar período
            </button>
          )}
        </div>
        {visibleEvents.length ? (
          <div className="event-grid">
            {visibleEvents.map((e) => (
              <article className="panel" key={e.id}>
                <div className="row spread">
                  <span className="eyebrow">
                    {fmt(new Date(`${e.date}T12:00:00`), {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <StatusPill status={e.status} />
                </div>
                <h3>{e.title}</h3>
                <p>{e.detail}</p>
                {e.location && <p>{e.location}</p>}
                <div className="row admin-actions">
                  <button className="text-link" type="button" disabled={busy} onClick={() => setEditing(e)}>Editar evento</button>
                  <button className="text-link" type="button" disabled={busy} onClick={() => removeEvent(e.id)}>Remover evento</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty>Não há eventos neste período.</Empty>
        )}
      </section>
    </>
  );
}
