import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { Empty, PageIntro } from "../components/shell";
import { useDemo } from "../config/demo";
function withViewTransition(update: () => void) {
  const doc = document as Document & {
    startViewTransition?: (callback: () => void | Promise<void>) => unknown;
  };
  if (typeof doc.startViewTransition === "function") {
    doc.startViewTransition(async () => {
      update();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    });
  } else {
    update();
  }
}

export default function Gallery() {
  const {
    gallery: [list],
  } = useDemo();
  const [category, setCategory] = useState("");
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const categories = [...new Set(list.map((item) => item.category))];
  const items = list.filter((g) => category === "" || g.category === category);
  const current = items[index];
  useEffect(() => {
    const el = dialog.current;
    if (!el || !opened) return;
    if (!el.open) el.showModal();
    const handleKey = (e: KeyboardEvent) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || items.length < 2) return;
      e.preventDefault();
      const delta = e.key === "ArrowLeft" ? -1 : 1;
      setIndex((i) => (i + delta + items.length) % items.length);
    };
    el.addEventListener("keydown", handleKey);
    return () => el.removeEventListener("keydown", handleKey);
  }, [opened, items.length]);
  const step = (delta: number) => {
    if (items.length) setIndex((i) => (i + delta + items.length) % items.length);
  };
  return (
    <>
      <PageIntro tag="Galeria de Inspiração" title="Galeria de Cenografias">
        Fotografias de referência para escolher ambientes, materiais e paletas. Não são registos de
        trabalhos realizados pela KAXINDE.
      </PageIntro>
      <section className="wrap section gallery-section" aria-label="Referências de decoração">
        <div className="filters" aria-label="Filtrar por categoria">
          {[["", "Todos"], ...categories.map((name) => [name, name])].map(([id, label]) => (
            <button
              className="chip"
              key={id}
              type="button"
              aria-pressed={category === id}
              onClick={() => {
                setCategory(id);
                setIndex(0);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="gallery-grid">
          {items.map((g, i) => (
            <button
              className={`gallery-tile gallery-${g.id}`}
              key={g.id}
              aria-label={`Ampliar ${g.title}`}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                withViewTransition(() => {
                  setIndex(i);
                  setOpened(true);
                });
              }}
            >
              <img
                src={g.image}
                alt=""
                loading={i < 3 ? "eager" : "lazy"}
                style={opened && current?.id === g.id ? { viewTransitionName: "kaxinde-gallery-image" } : undefined}
              />
              <span className="gallery-caption">
                <span className="eyebrow">{g.category}</span>
                <strong>{g.title}</strong>
              </span>
              <span className="zoom">
                <ZoomIn size={18} />
              </span>
            </button>
          ))}
        </div>
        {!items.length && <Empty>Não há imagens nesta categoria.</Empty>}
      </section>
      <dialog
        className="lightbox"
        aria-label="Imagem ampliada"
        ref={dialog}
        onClose={() => {
          setOpened(false);
          trigger.current?.focus();
        }}
        closedby="any"
      >
        {opened && current && (
          <div className="lightbox-content">
            <button
              className="icon-btn lightbox-close"
              onClick={() => withViewTransition(() => dialog.current?.close())}
              aria-label="Fechar imagem"
            >
              <X />
            </button>
            <img
              src={current.image}
              alt={current.title}
              style={{ viewTransitionName: "kaxinde-gallery-image" }}
            />
            <div className="lightbox-bar">
              <button
                className="icon-btn"
                aria-label="Imagem anterior"
                onClick={() => step(-1)}
                disabled={items.length < 2}
              >
                <ChevronLeft />
              </button>
              <p aria-live="polite">
                <strong>{current.title}</strong>
                <br />
                <span>
                  {current.description && (
                    <>
                      {current.description}
                      <br />
                    </>
                  )}
                  {current.category} · {index + 1}/{items.length}
                </span>
              </p>
              <button
                className="icon-btn"
                aria-label="Imagem seguinte"
                onClick={() => step(1)}
                disabled={items.length < 2}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
