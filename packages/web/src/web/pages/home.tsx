import { useEffect, useState } from "react";
import { ArrowRight, Box, Pause, Play } from "lucide-react";
import { Link } from "wouter";
import { home, image, media } from "../config/content";
import { useDemo } from "../config/demo";
import Floral from "../features/floral-card";
function HeroMedia() {
  const [enabled, setEnabled] = useState(false);
  const [paused, setPaused] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!media.video) return;
    const q = matchMedia("(min-width:1024px) and (prefers-reduced-motion:no-preference)");
    const update = () => {
      const connection = (
        navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
      ).connection;
      setEnabled(
        q.matches &&
          !connection?.saveData &&
          !["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "") &&
          (navigator.hardwareConcurrency || 4) >= 4,
      );
    };
    update();
    q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  return (
    <>
      <picture className="hero-media">
        <source media="(max-width: 599px)" srcSet={media.mobile} />
        <img alt="" src={media.hero} fetchPriority="high" />
      </picture>
      {enabled && !paused && !failed && (
        <video
          className="hero-media"
          src={media.video}
          autoPlay
          muted
          playsInline
          loop
          poster={media.hero}
          preload="none"
          onError={() => setFailed(true)}
          aria-hidden="true"
        />
      )}
      <div className="hero-scrim" />
      {enabled && !failed && (
        <button
          className="video-toggle icon-btn"
          aria-label={paused ? "Reproduzir vídeo" : "Pausar vídeo"}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
      )}
    </>
  );
}
export default function Home() {
  const {
    services: [list],
    gallery: [gallery],
  } = useDemo();
  const featured = gallery
    .filter((g) => g.featured)
    .sort(
      (a, b) =>
        Number(b.id === "passarela") - Number(a.id === "passarela") ||
        Number(b.id === "mesa") - Number(a.id === "mesa"),
    )
    .slice(0, 2);
  return (
    <>
      <section className="hero">
        <HeroMedia />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">
              <Box size={16} />{" "}
              <span className="desktop-only">Cenografia de Luxo · Composição 3D</span>
              <span className="tablet-only">Cenografia 3D & Floral</span>
              <span className="mobile-only">Luanda · Cenografia 3D</span>
            </p>
            <h1>
              {home.titles.map((x, i) => (
                <span key={x} className={["desktop-only", "tablet-only", "mobile-only"][i]}>
                  {x}
                </span>
              ))}
            </h1>
            <p className="hero-desc">
              {home.descriptions.map((x, i) => (
                <span key={x} className={["desktop-only", "tablet-only", "mobile-only"][i]}>
                  {x}
                </span>
              ))}
            </p>
            <div className="row hero-actions">
              <Link className="btn gold" to="/orcamento">
                Solicitar Orçamento <ArrowRight size={17} />
              </Link>
              <Link className="btn glass" to="/galeria">
                <span className="desktop-only">Explorar Galeria</span>
                <span className="tablet-only">Galeria</span>
                <span className="mobile-only">Ver Galeria</span>
              </Link>
            </div>
          </div>
          <div className="hero-study">
            <Floral />
          </div>
        </div>
      </section>
      <div className="mobile-study wrap">
        <Floral />
      </div>
      <section className="wrap section atelier">
        <img
          src={media.centerpiece}
          alt="Arranjo floral ilustrativo em latão e marfim"
          loading="lazy"
        />
        <div>
          <p className="eyebrow">O Nosso Atelier</p>
          <h2>Direcção artística e cenografia pensadas ao milímetro.</h2>
          <p>{home.atelier}</p>
          <div className="atelier-stats">
            <div>
              <strong>3D</strong>
              <span>Visualização do espaço</span>
            </div>
            <div>
              <strong>{list.length}</strong>
              <span>Categorias de cenografia</span>
            </div>
            <div>
              <strong>Luanda</strong>
              <span>Atelier de montagem</span>
            </div>
          </div>
          <Link className="text-link" to="/sobre">
            Conhecer o atelier <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <section className="section tonal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Especialidades</p>
              <h2>
                <span className="desktop-only">Serviços de Decoração</span>
                <span className="tablet-only">Serviços em Destaque</span>
                <span className="mobile-only">Serviços Principais</span>
              </h2>
            </div>
            <Link className="text-link" to="/servicos">
              Ver todos <ArrowRight size={16} />
            </Link>
          </div>
          <div className="home-services">
            {["casamentos", "aniversarios", "noivados", "corporativo"]
              .flatMap((id) => list.filter((s) => s.id === id))
              .map((s) => (
                <Link className={`service-tile tile-${s.id}`} to="/servicos" key={s.id}>
                  <img src={image(s.image)} alt="" loading="lazy" />
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.intro}</p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Portefólio Ilustrativo (Demo)</p>
            <h2>Composições Seleccionadas</h2>
          </div>
          <Link className="text-link" to="/galeria">
            Abrir galeria completa <ArrowRight size={16} />
          </Link>
        </div>
        <div className="home-portfolio">
          {!featured.length && <p>Não há composições em destaque nesta sessão.</p>}
          {featured.map((g) => (
            <Link to="/galeria" key={g.id}>
              <img src={g.image} alt={g.title} loading="lazy" />
              <span>Projecto Ilustrativo · {g.id === "mesa" ? "Mesa Posta" : "Cenografia 3D"}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="tonal section">
        <div className="wrap">
          <p className="eyebrow">Método de Trabalho</p>
          <h2>Do conceito inicial à noite do evento.</h2>
          <div className="steps">
            {home.steps.map(([name, text], i) => (
              <article key={name}>
                <p className="eyebrow">Etapa 0{i + 1}</p>
                <h3>{name}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <p className="eyebrow">Experiências · Demo</p>
        <h2>Cenários imaginados pelo atelier</h2>
        <div className="two scenarios">
          {home.scenarios.map(([name, text]) => (
            <article className="panel" key={name}>
              <h3>{name}</h3>
              <p>{text}</p>
              <span className="pill">Cenário fictício</span>
            </article>
          ))}
        </div>
      </section>
      <section className="section final-cta">
        <div className="wrap">
          <p className="eyebrow">Proposta Personalizada</p>
          <h2>Pronto para desenhar a atmosfera do seu próximo evento?</h2>
          <p>Partilhe a data, o tipo de celebração e as suas preferências.</p>
          <Link className="btn gold" to="/orcamento">
            Pedir Orçamento Personalizado <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
