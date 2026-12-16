import { type FormEvent, useEffect, useRef, useState } from "react";
import { useSearch } from "wouter";
import { CircleCheck, Send } from "lucide-react";
import { budgets, whatsappLink } from "../config/content";
import { client } from "../lib/api";
import { useDemo } from "../config/demo";
const fields = {
  name: "Nome completo",
  phone: "Telefone",
  service: "Tipo de evento",
  date: "Data pretendida",
  place: "Local do evento",
  guests: "Número aproximado de convidados",
} as const;
type Field = keyof typeof fields;
export default function Quote() {
  const query = new URLSearchParams(useSearch());
  const {
    services: [list],
    settings: [company],
  } = useDemo();
  const services = list.filter((service) => service.visible);
  const preset = query.get("servico");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [notice, setNotice] = useState("");
  const confirmation = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (state === "done") confirmation.current?.focus();
  }, [state]);
  const localNow = new Date();
  const min = new Date(localNow.getTime() - localNow.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const next: Partial<Record<Field, string>> = {};
    const get = (k: Field) => String(data.get(k) ?? "").trim();
    if (get("name").length < 2) next.name = "Indique o seu nome.";
    if (!/^[+\d\s()-]+$/.test(get("phone")) || !/^\d{9,15}$/.test(get("phone").replace(/\D/g, "")))
      next.phone = "Indique um telefone com 9 a 15 algarismos.";
    if (!services.some((s) => s.id === get("service")))
      next.service = "Seleccione um tipo de evento.";
    if (!get("date") || get("date") < min) next.date = "Escolha uma data de hoje ou futura.";
    if (get("place").length < 2) next.place = "Indique o local do evento.";
    if (
      !Number.isInteger(Number(get("guests"))) ||
      Number(get("guests")) < 1 ||
      Number(get("guests")) > 100000
    )
      next.guests = "Indique um número inteiro entre 1 e 100 000.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }
    setState("busy");
    setNotice("");
    try {
      await client.createQuoteRequest({
        name: get("name"),
        phone: get("phone"),
        serviceId: get("service"),
        eventDate: get("date"),
        place: get("place"),
        guests: Number(get("guests")),
        budget: get("budget"),
        notes: get("notes"),
      });
      setState("done");
    } catch {
      setState("idle");
      setNotice("Não foi possível enviar o pedido. Tente novamente ou contacte-nos pelo WhatsApp.");
    }
  }
  const attrs = (key: Field) => ({
    id: key,
    name: key,
    required: true,
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `error-${key}` : undefined,
  });
  const label = (key: Field) => (
    <label htmlFor={key}>
      {fields[key]} <span aria-hidden="true">*</span>
    </label>
  );
  const problem = (key: Field) =>
    errors[key] && (
      <small id={`error-${key}`} className="error">
        {errors[key]}
      </small>
    );
  return (
    <div className="wrap section quote-grid">
      <aside>
        <p className="eyebrow">Proposta Personalizada</p>
        <h1>Solicitar Orçamento</h1>
        <p>
          Partilhe os detalhes da sua celebração através do formulário. A equipa KAXINDE receberá o pedido e poderá entrar em contacto para preparar uma proposta.
        </p>
        {company.whatsapp && (
          <a className="text-link" href={whatsappLink(company.whatsapp)}>
            Contactar pelo WhatsApp
          </a>
        )}
        <div className="scope">
          <strong>Nota de Âmbito</strong>
          <p>
            Decoração de eventos, iluminação, arranjos florais de ambiente e aluguer de materiais.
          </p>
        </div>
      </aside>
      {state === "done" ? (
        <section className="panel success-card" aria-live="polite">
          <CircleCheck size={36} />
          <h2 ref={confirmation} tabIndex={-1}>
            Pedido recebido
          </h2>
          <p>O seu pedido foi recebido e guardado. A equipa KAXINDE poderá entrar em contacto para dar seguimento.</p>
          <button className="btn" onClick={() => setState("idle")}>
            Fazer novo pedido
          </button>
        </section>
      ) : (
        <form className="panel form-grid" noValidate onSubmit={submit} aria-busy={state === "busy"}>
          <div>
            {label("name")}
            <input
              {...attrs("name")}
              autoComplete="name"
              maxLength={100}
              placeholder="Ex.: Maria Manuel"
            />
            {problem("name")}
          </div>
          <div>
            {label("phone")}
            <input
              {...attrs("phone")}
              type="tel"
              autoComplete="tel"
              maxLength={30}
              placeholder="+244 9XX XXX XXX"
            />
            {problem("phone")}
          </div>
          <div>
            {label("service")}
            <select
              {...attrs("service")}
              key={preset}
              defaultValue={services.some((s) => s.id === preset) ? (preset ?? "") : ""}
            >
              <option value="">Seleccione uma categoria</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.event}
                </option>
              ))}
            </select>
            {problem("service")}
          </div>
          <div>
            {label("date")}
            <input {...attrs("date")} type="date" min={min} />
            {problem("date")}
          </div>
          <div>
            {label("place")}
            <input
              {...attrs("place")}
              maxLength={140}
              placeholder={
                company.location ? `Ex.: ${company.location}` : "Ex.: Bairro e município"
              }
            />
            {problem("place")}
          </div>
          <div>
            {label("guests")}
            <input {...attrs("guests")} type="number" min="1" max="100000" placeholder="Ex.: 80" />
            {problem("guests")}
          </div>
          <div className="full">
            <label htmlFor="budget">Orçamento estimado (opcional)</label>
            <select id="budget" aria-label="Orçamento estimado (opcional)" name="budget">
              <option>Prefiro aguardar proposta</option>
              {budgets.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div className="full">
            <label htmlFor="notes">Descrição e preferências estéticas (opcional)</label>
            <textarea
              id="notes"
              aria-label="Descrição e preferências estéticas (opcional)"
              name="notes"
              rows={4}
              maxLength={2000}
              placeholder="Paleta, ambiente, espaço e referências…"
            />
          </div>
          {notice && <p className="error full" role="alert">{notice}</p>}
          {Object.keys(errors).length > 0 && (
            <p className="error full" role="alert">
              Reveja os campos assinalados antes de continuar.
            </p>
          )}
          <div className="full form-bottom">
            <small>Os dados serão utilizados para analisar e dar seguimento ao seu pedido de orçamento.</small>
            <button className="btn" type="submit" disabled={state === "busy"}>
              {state === "busy" ? "A enviar…" : "Enviar Pedido"} <Send size={16} />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
