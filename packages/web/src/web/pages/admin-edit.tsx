import { useState, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { Empty } from "../components/shell";
import { image, money, type GalleryItem } from "../config/content";
import { useDemo } from "../config/demo";
import { AdminIntro, StatusPill } from "./admin";
const imgName = "image-file";
function focusEditor(field: string) {
  requestAnimationFrame(() => document.getElementById(field)?.focus());
}
function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
      file.size > 4 * 1024 * 1024
    ) {
      reject(new Error("Escolha uma imagem PNG, JPEG ou WebP até 4 MB."));
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      const src = String(r.result);
      const test = new Image();
      test.onload = () => resolve(src);
      test.onerror = () => reject(new Error("O ficheiro não contém uma imagem válida."));
      test.src = src;
    };
    r.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    r.readAsDataURL(file);
  });
}
export function AdminServices() {
  const {
    services: [list, setList],
  } = useDemo();
  const [selected, setSelected] = useState(list[0]?.id ?? "new");
  const [notice, setNotice] = useState("");
  const active = list.find((x) => x.id === selected);
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("title")).trim(),
      description = String(fd.get("desc")).trim(),
      price = Number(fd.get("price"));
    if (!name || !description || !Number.isFinite(price) || price < 0) {
      setNotice("Preencha correctamente o título, a descrição e o valor.");
      return;
    }
    const record = {
      id: active?.id ?? crypto.randomUUID(),
      name,
      event: active?.event ?? name,
      image: active?.image ?? "bespoke",
      intro: active?.intro ?? description.slice(0, 80),
      action: active?.action ?? "Pedir Orçamento",
      description,
      price,
    };
    setList((old) =>
      active ? old.map((x) => (x.id === active.id ? record : x)) : [...old, record],
    );
    setSelected(record.id);
    setNotice("Serviço actualizado apenas nesta sessão de demonstração.");
  }
  return (
    <>
      <AdminIntro
        title="Gestão de Serviços"
        description={`${list.length} categorias de decoração · alterações demonstrativas em memória.`}
      >
        <button
          className="btn"
          onClick={() => {
            setSelected("new");
            setNotice("");
            focusEditor("service-title");
          }}
        >
          <Plus size={17} /> Novo Serviço
        </button>
      </AdminIntro>
      <div className="admin-split">
        <section className="admin-services-grid" aria-label="Serviços disponíveis">
          {list.map((s) => (
            <button
              className="admin-service panel"
              aria-label={`Editar ${s.name}`}
              key={s.id}
              aria-pressed={selected === s.id}
              onClick={() => {
                setSelected(s.id);
                setNotice("");
                focusEditor("service-title");
              }}
            >
              <img src={image(s.image)} alt="" loading="lazy" />
              <div>
                <h3>{s.name}</h3>
                <p>{s.intro}</p>
                <div className="row spread">
                  <StatusPill status="Publicado" />
                  <small className="mono">{money(s.price)} · Demo</small>
                </div>
              </div>
            </button>
          ))}
        </section>
        <form className="panel stack editor" key={selected} onSubmit={save}>
          <div className="row spread">
            <h2>{active ? `Editar Serviço: ${active.name}` : "Novo Serviço"}</h2>
            <Pencil size={17} />
          </div>
          <div>
            <label htmlFor="service-title">Título do Serviço</label>
            <input
              id="service-title"
              aria-label="Título do Serviço"
              name="title"
              defaultValue={active?.name}
              required
              maxLength={70}
            />
          </div>
          <div>
            <label htmlFor="service-description">Descrição Editorial</label>
            <textarea
              id="service-description"
              aria-label="Descrição Editorial"
              name="desc"
              rows={5}
              defaultValue={active?.description}
              required
              maxLength={800}
            />
          </div>
          <div>
            <label htmlFor="service-price">Valor base ilustrativo (Kz · Demo)</label>
            <input
              id="service-price"
              aria-label="Valor base ilustrativo (Kz · Demo)"
              name="price"
              type="number"
              defaultValue={active?.price ?? 0}
              min={0}
              max={1000000000}
              required
            />
          </div>
          <button className="btn" type="submit">
            Guardar Alterações (Demo)
          </button>
          {notice && <output className="notice">{notice}</output>}
        </form>
      </div>
    </>
  );
}
export function AdminGallery() {
  const {
    gallery: [list, setList],
    services: [categories],
  } = useDemo();
  const [id, setId] = useState(list[0]?.id ?? "new");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const selected = list.find((x) => x.id === id);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get(imgName) as File | null;
    const title = String(fd.get("title")).trim();
    if (!title) {
      setNotice("Indique o título do projecto.");
      return;
    }
    if (!selected && (!file || !file.size)) {
      setNotice("Escolha uma imagem local para pré-visualizar.");
      return;
    }
    setBusy(true);
    try {
      const record: GalleryItem = {
        id: selected?.id ?? crypto.randomUUID(),
        title,
        category: String(fd.get("category")),
        image: file?.size ? await readImage(file) : selected!.image,
        featured: fd.has("featured"),
      };
      setList((old) => (selected ? old.map((g) => (g.id === id ? record : g)) : [...old, record]));
      setId(record.id);
      setNotice("Imagem actualizada só nesta sessão. Não foi enviada.");
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function remove() {
    setList((old) => old.filter((g) => g.id !== id));
    setId("new");
    setNotice("Imagem removida da demonstração nesta sessão.");
  }
  return (
    <>
      <AdminIntro
        title="Gestão de Galeria"
        description="Organize fotografias por categoria. Todos os projectos continuam assinalados como ilustrativos."
      >
        <button
          className="btn"
          disabled={busy}
          onClick={() => {
            setId("new");
            setNotice("");
            focusEditor("project-title");
          }}
        >
          <ImagePlus size={18} /> Adicionar Imagem
        </button>
      </AdminIntro>
      <div className="admin-split">
        <section className="admin-gallery-grid" aria-label="Imagens da galeria">
          {list.length ? (
            list.map((g) => (
              <button
                className="admin-gallery-tile panel"
                aria-label={`Editar ${g.title}`}
                aria-pressed={id === g.id}
                key={g.id}
                disabled={busy}
                onClick={() => {
                  setId(g.id);
                  setNotice("");
                  focusEditor("project-title");
                }}
              >
                <img src={g.image} alt="" loading="lazy" />
                <div>
                  <p className="eyebrow">
                    {categories.find((x) => x.id === g.category)?.name ?? "Decoração"} · Demo
                  </p>
                  <strong>{g.title}</strong>
                </div>
              </button>
            ))
          ) : (
            <Empty>Nenhuma imagem na galeria.</Empty>
          )}
        </section>
        <form className="panel stack editor" key={id} onSubmit={save} aria-busy={busy}>
          <h2>{selected ? "Editar Imagem" : "Adicionar Imagem"}</h2>
          {selected && (
            <img
              className="edit-preview"
              src={selected.image}
              alt={`Pré-visualização: ${selected.title}`}
            />
          )}
          <div>
            <label htmlFor="project-title">Título do Projecto</label>
            <input
              id="project-title"
              aria-label="Título do Projecto"
              name="title"
              defaultValue={selected?.title}
              maxLength={90}
              required
            />
          </div>
          <div>
            <label htmlFor="project-category">Categoria</label>
            <select
              id="project-category"
              aria-label="Categoria"
              name="category"
              defaultValue={selected?.category}
            >
              {categories.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="image-file">Imagem local (até 4 MB)</label>
            <input
              id="image-file"
              aria-label="Imagem local (até 4 MB)"
              name={imgName}
              type="file"
              accept="image/png,image/jpeg,image/webp"
            />
          </div>
          <label className="check">
            <input
              name="featured"
              type="checkbox"
              aria-label="Destacar na colecção"
              defaultChecked={selected?.featured}
            />{" "}
            Destacar na colecção
          </label>
          <div className="row admin-actions">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? "A preparar…" : "Guardar (Demo)"}
            </button>
            {selected && (
              <button className="btn outline" type="button" disabled={busy} onClick={remove}>
                <Trash2 size={16} /> Remover
              </button>
            )}
          </div>
          {notice && <output className="notice">{notice}</output>}
        </form>
      </div>
    </>
  );
}
export function SettingsPage() {
  const {
    settings: [s, setSettings],
  } = useDemo();
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (key: string) => String(d.get(key) ?? "").trim();
    const f = d.get("logo") as File | null;
    if (!get("name") || !get("tagline") || !get("location") || !get("phone") || !get("email")) {
      setNotice("Preencha os campos obrigatórios.");
      return;
    }
    setBusy(true);
    try {
      const logo = f?.size ? await readImage(f) : s.logo;
      setSettings({
        ...s,
        logo,
        name: get("name"),
        tagline: get("tagline"),
        location: get("location"),
        phone: get("phone"),
        email: get("email"),
        highlight: d.has("highlight"),
      });
      setNotice("Definições actualizadas apenas em memória. Recarregar repõe os dados iniciais.");
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AdminIntro
        title="Definições da Empresa"
        description="Identidade da marca, logótipo, contactos e configuração geral (Dados Demo)."
      />
      <form className="stack settings-form" onSubmit={save} aria-busy={busy}>
        <section className="panel stack">
          <h2>Identidade & Logótipo</h2>
          <div className="row brand-preview">
            <span className="monogram">
              {s.logo ? <img src={s.logo} alt="Logótipo local" /> : "EM"}
            </span>
            <div>
              <strong>Monograma Provisório</strong>
              <p>Imagem PNG, JPEG ou WebP para pré-visualização local.</p>
            </div>
          </div>
          <div>
            <label htmlFor="settings-logo">Substituir Logótipo</label>
            <input
              id="settings-logo"
              aria-label="Substituir Logótipo"
              name="logo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
            />
          </div>
          <div className="two">
            <div>
              <label htmlFor="settings-name">Nome da Marca</label>
              <input
                id="settings-name"
                aria-label="Nome da Marca"
                name="name"
                defaultValue={s.name}
                required
                maxLength={55}
              />
            </div>
            <div>
              <label htmlFor="settings-tagline">Subtítulo Editorial</label>
              <input
                id="settings-tagline"
                aria-label="Subtítulo Editorial"
                name="tagline"
                defaultValue={s.tagline}
                required
                maxLength={100}
              />
            </div>
          </div>
        </section>
        <section className="panel stack">
          <h2>Contactos & Localização (Demo)</h2>
          <div className="two">
            <div>
              <label htmlFor="settings-phone">Telefone</label>
              <input
                id="settings-phone"
                aria-label="Telefone"
                name="phone"
                type="tel"
                defaultValue={s.phone}
                required
                maxLength={30}
              />
            </div>
            <div>
              <label htmlFor="settings-email">E-mail de Orçamentos</label>
              <input
                id="settings-email"
                aria-label="E-mail de Orçamentos"
                name="email"
                type="email"
                defaultValue={s.email}
                required
                maxLength={100}
              />
            </div>
          </div>
          <div>
            <label htmlFor="settings-location">Morada do Atelier</label>
            <input
              id="settings-location"
              aria-label="Morada do Atelier"
              name="location"
              defaultValue={s.location}
              required
              maxLength={150}
            />
          </div>
        </section>
        <section className="panel stack">
          <h2>Configuração Geral</h2>
          <label className="check">
            <input
              name="highlight"
              type="checkbox"
              aria-label="Destacar o selo editorial de demonstração"
              defaultChecked={s.highlight}
            />{" "}
            Destacar o selo editorial de demonstração
          </label>
          <p>Os avisos essenciais de demonstração nunca são removidos.</p>
        </section>
        <div className="row spread">
          {notice && <output className="notice">{notice}</output>}
          <button className="btn" disabled={busy}>
            {busy ? "A preparar…" : "Guardar Definições (Demo)"}
          </button>
        </div>
      </form>
    </>
  );
}
