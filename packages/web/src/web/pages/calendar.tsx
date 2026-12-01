import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Empty } from "../components/shell";
import { setupEvents } from "../config/content";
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
export default function Calendar() {
  const [base, setBase] = useState(new Date(2026, 11, 1));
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
  const events = setupEvents.filter((e) =>
    selected
      ? e.date === selected
      : mode === "month"
        ? e.date.startsWith(iso(base).slice(0, 7))
        : days.some((d) => iso(d) === e.date),
  );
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
        description="Agenda de montagens e eventos ilustrativos · vista mensal ou semanal."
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
            const event = setupEvents.find((e) => e.date === key);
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
        {events.length ? (
          <div className="event-grid">
            {events.map((e) => (
              <article className="panel" key={e.date}>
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
              </article>
            ))}
          </div>
        ) : (
          <Empty>Não há eventos ilustrativos neste período.</Empty>
        )}
      </section>
    </>
  );
}
