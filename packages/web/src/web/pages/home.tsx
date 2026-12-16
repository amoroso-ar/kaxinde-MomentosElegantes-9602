import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { image, media } from "../config/content";
import { useDemo } from "../config/demo";
function HeroMedia() {
  const poster = useRef<HTMLImageElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [posterReady, setPosterReady] = useState(false);
  const [hasFrame, setHasFrame] = useState(false);
  const [failed, setFailed] = useState(false);
  const attachVideo = useCallback((player: HTMLVideoElement | null) => {
    video.current = player;
    if (player) {
      // React's muted prop sets the live property, not the HTML attribute.
      player.defaultMuted = true;
      player.muted = true;
    }
  }, []);
  useEffect(() => {
    const q = matchMedia("(prefers-reduced-motion: no-preference)");
    const connection = (
      navigator as Navigator & {
        connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    const update = () => {
      const eligible =
        q.matches &&
        !connection?.saveData &&
        !["slow-2g", "2g"].includes(connection?.effectiveType ?? "") &&
        navigator.onLine;
      setEnabled(eligible);
      if (!eligible) setHasFrame(false);
    };
    update();
    q.addEventListener("change", update);
    connection?.addEventListener?.("change", update);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      q.removeEventListener("change", update);
      connection?.removeEventListener?.("change", update);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    const image = poster.current;
    if (!image) return;
    // Give the small poster a head start, but never let its request block the film indefinitely.
    const deadline = window.setTimeout(() => setPosterReady(true), 1800);
    let frame = 0;
    const afterPaint = () => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => setPosterReady(true));
      });
    };
    if (image.complete) afterPaint();
    else {
      image.addEventListener("load", afterPaint, { once: true });
      image.addEventListener("error", afterPaint, { once: true });
    }
    return () => {
      window.clearTimeout(deadline);
      cancelAnimationFrame(frame);
      image.removeEventListener("load", afterPaint);
      image.removeEventListener("error", afterPaint);
    };
  }, []);
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".hero");
    if (!hero || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const shift = Math.max(-18, Math.min(18, -hero.getBoundingClientRect().top * 0.045));
        hero.style.setProperty("--hero-shift", `${shift}px`);
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      hero.style.removeProperty("--hero-shift");
    };
  }, []);
  const showPlayer = enabled && posterReady && !failed;
  useEffect(() => {
    const player = video.current;
    if (!showPlayer || !player) return;
    let cancelled = false;
    player.play().catch((error: unknown) => {
      if (!cancelled && error instanceof DOMException && error.name === "NotAllowedError") {
        setFailed(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [showPlayer]);
  return (
    <>
      <img
        ref={poster}
        className={`hero-media hero-poster${showPlayer && hasFrame ? " is-hidden" : ""}`}
        alt=""
        src={media.heroPoster}
        fetchPriority="high"
      />
      {showPlayer && (
        <video
          ref={attachVideo}
          className="hero-media hero-video"
          src={media.video}
          autoPlay
          muted
          playsInline
          loop
          poster={media.heroPoster}
          preload="metadata"
          onTimeUpdate={(event) => {
            if (event.currentTarget.currentTime > 0 && event.currentTarget.readyState >= 2) {
              setHasFrame(true);
            }
          }}
          onError={() => {
            setHasFrame(false);
            setFailed(true);
          }}
          aria-hidden="true"
        />
      )}
      <div className="hero-scrim" aria-hidden="true" />
    </>
  );
}
function MethodStory({ home }: { home: import("../config/content").SiteContent["home"] }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-story-step]"));
    if (!nodes.length || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const index = Number((entry.target as HTMLElement).dataset.storyStep);
          if (Number.isInteger(index)) setActive(index);
        }
      }
    }, { rootMargin: "-38% 0px -42% 0px", threshold: 0 });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <section className="section tonal story-section">
      <div className="wrap story-layout">
        <aside className="story-visual" aria-live="polite">
          <div className="story-sticky">
            <img src={media.centerpiece} alt="Referência floral em latão e marfim" loading="lazy" />
            <div className="story-visual-copy">
              <p className="eyebrow">{home.methodKicker}</p>
              <h2>{home.methodTitle}</h2>
              <span className="story-current">Etapa 0{active + 1}</span>
              <h3>{home[`step${active + 1}Title`]}</h3>
            </div>
          </div>
        </aside>
        <div className="story-content">
          {([1, 2, 3, 4] as const).map((i) => (
            <article className={`story-step ${active === i - 1 ? "is-active" : ""}`} data-story-step={i - 1} key={i}>
              <p className="eyebrow">Etapa 0{i}</p>
              <h3>{home[`step${i}Title`]}</h3>
              <p>{home[`step${i}Text`]}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  const {
    services: [services],
    gallery: [gallery],
    settings: [company],
    home: [home],
  } = useDemo();
  const list = services.filter((service) => service.visible);
  const featured = gallery.filter((item) => item.featured).slice(0, 2);
  const featuredServices = [...list]
    .sort((a, b) => {
      const preferred = ["casamentos", "aniversarios", "noivados", "corporativo"];
      const rank = (id: string) =>
        preferred.includes(id) ? preferred.indexOf(id) : preferred.length;
      return rank(a.id) - rank(b.id);
    })
    .slice(0, 4);
  return (
    <>
      <section className="hero">
        <HeroMedia />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">
              <Sparkles size={16} /> {home.heroKicker}
            </p>
            <h1>{home.heroTitle}</h1>
            <p className="hero-desc">{home.heroText}</p>
            <div className="row hero-actions">
              <Link className="btn gold" to="/orcamento">
                {home.quoteButton} <ArrowRight size={17} />
              </Link>
              <Link className="btn glass" to="/galeria">
                {home.galleryButton}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap section atelier">
        <img src={media.centerpiece} alt="Referência floral em latão e marfim" loading="lazy" />
        <div>
          <p className="eyebrow">{home.atelierKicker}</p>
          <h2>{home.atelierTitle}</h2>
          <p>{company.description}</p>
          <div className="atelier-stats">
            <div>
              <strong>Floral</strong>
              <span>Composição e luz</span>
            </div>
            <div>
              <strong>{list.length}</strong>
              <span>Serviços disponíveis</span>
            </div>
            <div>
              <strong>{company.location}</strong>
              <span>Localização</span>
            </div>
          </div>
          <Link className="text-link" to="/sobre">
            {home.atelierButton} <ArrowRight size={16} />
          </Link>
        </div>
      </section>
      <section className="section tonal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">{home.servicesKicker}</p>
              <h2>{home.servicesTitle}</h2>
            </div>
            <Link className="text-link" to="/servicos">
              {home.servicesButton} <ArrowRight size={16} />
            </Link>
          </div>
          <div className="home-services">
            {featuredServices.map((s) => (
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
            <p className="eyebrow">{home.galleryKicker}</p>
            <h2>{home.galleryTitle}</h2>
            <p>{home.galleryText}</p>
          </div>
          <Link className="text-link" to="/galeria">
            {home.galleryMoreButton} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="home-portfolio">
          {!featured.length && <p>Não há composições em destaque.</p>}
          {featured.map((g) => (
            <Link to="/galeria" key={g.id}>
              <img src={g.image} alt="" loading="lazy" />
              <span>{g.title}</span>
            </Link>
          ))}
        </div>
      </section>
      <MethodStory home={home} />
      <section className="wrap section">
        <p className="eyebrow">{home.ideasKicker}</p>
        <h2>{home.ideasTitle}</h2>
        <div className="two scenarios">
          {([1, 2] as const).map((i) => (
            <article className="panel" key={i}>
              <h3>{home[`idea${i}Title`]}</h3>
              <p>{home[`idea${i}Text`]}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="section final-cta">
        <div className="wrap">
          <p className="eyebrow">{home.finalKicker}</p>
          <h2>{home.finalTitle}</h2>
          <p>{home.finalText}</p>
          <Link className="btn gold" to="/orcamento">
            {home.finalButton} <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
