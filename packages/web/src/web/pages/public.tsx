import { Link } from "wouter";
import { ArrowRight, Clock3, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { PageIntro } from "../components/shell";
import { about, hours, image, media } from "../config/content";
import { useDemo } from "../config/demo";
export function Services() {
  const {
    services: [list],
  } = useDemo();
  return (
    <>
      <PageIntro
        tag="Curadoria & Cenografia"
        title="Seis categorias desenhadas para celebrar com distinção."
      >
        Concentramo-nos em arquitectura espacial, iluminação cénica, mobiliário e arte floral para
        eventos. Cada projecto é orçamentado à medida.
      </PageIntro>
      <section className="wrap section service-list" aria-label="Categorias">
        <div className="service-grid">
          {list.map((s, i) => (
            <article className="service-tile" key={s.id}>
              <img
                src={image(s.image)}
                alt={`Cenografia ilustrativa: ${s.name}`}
                loading={i < 3 ? "eager" : "lazy"}
              />
              <div>
                <p className="eyebrow">Categoria {String(i + 1).padStart(2, "0")} · Demo</p>
                <h2>{s.name}</h2>
                <p>{s.description}</p>
                <Link className="text-link" to={`/orcamento?servico=${s.id}`}>
                  {s.action} <ArrowRight size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
export function About() {
  return (
    <>
      <section className="wrap section editorial">
        <div>
          <p className="eyebrow">O Nosso Atelier · Demo</p>
          <h1>Arquitectura efémera desenhada com sensibilidade e rigor.</h1>
          <p>{about.intro}</p>
          <Link className="btn" to="/servicos">
            Explorar Serviços <ArrowRight size={17} />
          </Link>
        </div>
        <figure>
          <img src={media.centerpiece} alt="Estudo floral ilustrativo do atelier" />
          <figcaption>Composição floral ilustrativa · Demo</figcaption>
        </figure>
      </section>
      <section className="section tonal">
        <div className="wrap about-pillars">
          {about.pillars.map(([title, text]) => (
            <article className="panel" key={title}>
              <h2>
                {title} <small>(Demo)</small>
              </h2>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap section editorial editorial-reverse">
        <figure>
          <img src={media.table} alt="Mesa posta com talheres dourados" loading="lazy" />
          <figcaption>Referência estética · Demo</figcaption>
        </figure>
        <div>
          <p className="eyebrow">Materiais & Pormenores</p>
          <h2>Cada tecido, cristal e haste floral é seleccionado em conjunto.</h2>
          <p>
            As texturas e as cores são estudadas com a iluminação e os volumes do espaço para criar
            uma composição coerente.
          </p>
          <Link className="text-link" to="/galeria">
            Ver composições <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
export function Contact() {
  const {
    settings: [s],
  } = useDemo();
  return (
    <>
      <PageIntro tag="Atendimento · Demo" title="Contactos & Atelier">
        Dados ilustrativos de atendimento e visitas ao atelier em Luanda. Nesta fase não existem
        canais de contacto activos.
      </PageIntro>
      <div className="wrap section contact-grid">
        <section className="panel contact-main">
          <p className="eyebrow">
            <Sparkles size={15} /> Atendimento Directo
          </p>
          <h2>Converse com o atelier</h2>
          <p>
            Prepare as suas referências, a data e o local do evento. Pode experimentar o formulário
            de orçamento sem enviar qualquer informação.
          </p>
          <Link className="btn" to="/orcamento">
            Experimentar orçamento <ArrowRight size={17} />
          </Link>
          <dl>
            <div>
              <dt>
                <Phone size={16} /> Telefone (Demo)
              </dt>
              <dd>{s.phone}</dd>
            </div>
            <div>
              <dt>
                <Mail size={16} /> Correio Electrónico (Demo)
              </dt>
              <dd>{s.email}</dd>
            </div>
          </dl>
        </section>
        <div className="stack">
          <section className="panel">
            <MapPin size={23} />
            <h2>Morada do Atelier (Demo)</h2>
            <p>{s.location}</p>
          </section>
          <section className="panel">
            <Clock3 size={23} />
            <h2>Horário de Atendimento (Demo)</h2>
            <dl className="hours">
              {hours.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
