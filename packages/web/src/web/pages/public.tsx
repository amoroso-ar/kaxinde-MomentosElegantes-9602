import { Link } from "wouter";
import { ArrowRight, Clock3, Mail, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import { Empty, PageIntro } from "../components/shell";
import { brandAssets, image, phoneLink, socialLinks, whatsappLink } from "../config/content";
import { useDemo } from "../config/demo";

export function Services() {
  const {
    services: [services],
  } = useDemo();
  const list = services.filter((service) => service.visible);
  return (
    <>
      <PageIntro tag="Decoração & Cenografia" title="Serviços para celebrar e receber">
        Da cerimónia à recepção, coordenamos flores, luz, mobiliário e materiais de decoração. Cada
        proposta é ajustada ao espaço e à ocasião.
      </PageIntro>
      <section className="wrap section service-list" aria-label="Categorias">
        {!list.length && <Empty>De momento, não há serviços listados.</Empty>}
        <div className="service-grid">
          {list.map((s, i) => (
            <article className="service-tile" key={s.id}>
              <img
                src={image(s.image)}
                alt={`Referência de decoração para ${s.name.toLowerCase()}`}
                loading={i < 3 ? "eager" : "lazy"}
              />
              <div>
                <p className="eyebrow">Categoria {String(i + 1).padStart(2, "0")}</p>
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
  const {
    about: [about],
    settings: [company],
  } = useDemo();
  return (
    <>
      <section className="wrap section editorial">
        <div>
          <img
            className="about-brand-logo"
            src={brandAssets.fullLogo}
            width={1536}
            height={1024}
            alt={company.name}
          />
          <p className="eyebrow">{about.kicker}</p>
          <h1>{about.title}</h1>
          <p>{about.intro}</p>
          <p>{company.description}</p>
          <Link className="btn" to="/servicos">
            Explorar Serviços <ArrowRight size={17} />
          </Link>
        </div>
        <figure>
          <img src={about.photo} alt={about.photoCaption} />
          <figcaption>{about.photoCaption}</figcaption>
        </figure>
      </section>
      <section className="section tonal">
        <div className="wrap about-pillars">
          {(["mission", "values", "approach"] as const).map((key) => (
            <article className="panel" key={key}>
              <h2>{about[`${key}Title`]}</h2>
              <p>{about[key]}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="wrap section editorial editorial-reverse">
        <figure>
          <img src={about.detailPhoto} alt={about.detailPhotoCaption} loading="lazy" />
          <figcaption>{about.detailPhotoCaption}</figcaption>
        </figure>
        <div>
          <p className="eyebrow">{about.detailKicker}</p>
          <h2>{about.detailTitle}</h2>
          <p>{about.detail}</p>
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
  const socials = socialLinks(s);
  return (
    <>
      <PageIntro tag="Atendimento" title="Contactos & Atelier">
        Fale com a {s.name} para planear a decoração do seu evento.
      </PageIntro>
      <div className="wrap section contact-grid">
        <section className="panel contact-main">
          <p className="eyebrow">
            <Sparkles size={15} /> Atendimento Directo
          </p>
          <h2>Converse com o atelier</h2>
          <p>
            Partilhe a data, o local e o tipo de evento. Se tiver referências de decoração,
            inclua-as na conversa.
          </p>
          <Link className="btn" to="/orcamento">
            Solicitar Orçamento <ArrowRight size={17} />
          </Link>
          <dl>
            {s.phone && (
              <div>
                <dt>
                  <Phone size={16} /> Telefone
                </dt>
                <dd>
                  <a href={phoneLink(s.phone)}>{s.phone}</a>
                </dd>
              </div>
            )}
            {s.whatsapp && (
              <div>
                <dt>
                  <MessageCircle size={16} /> WhatsApp
                </dt>
                <dd>
                  <a href={whatsappLink(s.whatsapp)}>{s.whatsapp}</a>
                </dd>
              </div>
            )}
            {s.email && (
              <div>
                <dt>
                  <Mail size={16} /> Correio Electrónico
                </dt>
                <dd>
                  <a href={`mailto:${s.email}`}>{s.email}</a>
                </dd>
              </div>
            )}
          </dl>
        </section>
        <div className="stack">
          <section className="panel">
            <MapPin size={23} />
            <h2>Morada do Atelier</h2>
            <p>
              {s.address}
              <br />
              {s.location}
            </p>
          </section>
          {s.hours && (
            <section className="panel">
              <Clock3 size={23} />
              <h2>Horário de Atendimento</h2>
              <p className="contact-hours">{s.hours}</p>
            </section>
          )}
          {socials.length > 0 && (
            <section className="panel">
              <h2>Redes Sociais</h2>
              <div className="row contact-socials">
                {socials.map(([network, url]) => (
                  <a className="text-link" href={url} key={network}>
                    {network}
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
