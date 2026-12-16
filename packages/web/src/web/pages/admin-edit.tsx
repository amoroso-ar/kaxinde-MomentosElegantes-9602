import { useEffect, useState, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "wouter";
import { Empty } from "../components/shell";
import { image, money, type GalleryItem, type Service, type SiteContent } from "../config/content";
import { client } from "../lib/api";
import { useDemo } from "../config/demo";
import { AdminIntro, StatusPill } from "./admin";
const applied = "Alterações guardadas na base de dados.";
const text = (data: FormData, key: string) => String(data.get(key) ?? "").trim();
function focusEditor(field: string) {
  requestAnimationFrame(() => document.getElementById(field)?.focus());
}
export function AdminServices() {
  const { services: [, setPublicServices] } = useDemo();
  const [list, setList] = useState<Service[]>([]);
  const [selected, setSelected] = useState("new");
  const [notice, setNotice] = useState("A carregar serviços…");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    client.listAdminServices()
      .then((records) => {
        if (!active) return;
        setList(records);
        setPublicServices(records);
        setSelected(records[0]?.id ?? "new");
        setNotice("");
      })
      .catch(() => {
        if (active) setNotice("Não foi possível carregar os serviços da base de dados.");
      });
    return () => { active = false; };
  }, []);
  const active = list.find((x) => x.id === selected);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("title")).trim(),
      description = String(fd.get("desc")).trim(),
      price = Number(fd.get("price"));
    if (
      !name ||
      !description ||
      !text(fd, "intro") ||
      !text(fd, "event") ||
      !text(fd, "action") ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setNotice("Preencha os campos obrigatórios e verifique o valor.");
      return;
    }
    const record = {
      id: active?.id ?? crypto.randomUUID(),
      name,
      event: text(fd, "event"),
      image: active?.image ?? "bespoke",
      intro: text(fd, "intro"),
      action: text(fd, "action"),
      visible: fd.has("visible"),
      description,
      price,
      position: active ? list.findIndex((item) => item.id === active.id) : list.length,
    };
    setBusy(true);
    setNotice("");
    try {
      const saved = await client.saveAdminService(record);
      const nextServices = list.filter((item) => item.id !== saved.id);
      nextServices.splice(Math.min(saved.position, nextServices.length), 0, saved);
      setList(nextServices);
      setPublicServices(nextServices);
      setSelected(saved.id);
      setNotice("Serviço guardado na base de dados.");
    } catch {
      setNotice("Não foi possível guardar o serviço. Verifique a ligação e tente novamente.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setNotice("");
    try {
      await client.deleteAdminService({ id: selected });
      const nextServices = list.filter((service) => service.id !== selected);
      setList(nextServices);
      setPublicServices(nextServices);
      setSelected("new");
      setNotice("Serviço removido da base de dados.");
    } catch {
      setNotice("Não foi possível remover o serviço.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AdminIntro
        title="Gestão de Serviços"
        description={`${list.filter((service) => service.visible).length} de ${list.length} serviços visíveis no site público.`}
      >
        <button
          className="btn"
          disabled={busy}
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
          {!list.length && <Empty>Nenhum serviço registado.</Empty>}
          {list.map((s) => (
            <button
              className="admin-service panel"
              aria-label={`Editar ${s.name}`}
              key={s.id}
              aria-pressed={selected === s.id}
              disabled={busy}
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
                  <StatusPill status={s.visible ? "Visível" : "Oculto"} />
                  {s.price > 0 && (
                    <small className="mono">{money(s.price)} · referência interna</small>
                  )}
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
          <div className="two">
            <TextField
              name="event"
              label="Nome no formulário de orçamento"
              value={active?.event}
              max={70}
              required
            />
            <TextField
              name="action"
              label="Texto do botão de orçamento"
              value={active?.action ?? "Solicitar Orçamento"}
              max={65}
              required
            />
          </div>
          <TextField
            name="intro"
            label="Resumo na página inicial"
            value={active?.intro}
            max={160}
            required
          />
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
            <label htmlFor="service-price">Valor base interno (Kz)</label>
            <input
              id="service-price"
              aria-label="Valor base interno (Kz)"
              name="price"
              type="number"
              defaultValue={active?.price ?? 0}
              min={0}
              max={1000000000}
              required
            />
          </div>
          <label className="check">
            <input
              name="visible"
              aria-label="Mostrar no site público"
              type="checkbox"
              defaultChecked={active?.visible ?? true}
            />{" "}
            Mostrar no site público
          </label>
          <div className="row admin-actions">
            <button className="btn" type="submit" disabled={busy}>
              Aplicar nesta sessão
            </button>
            {active && (
              <button className="btn outline" type="button" onClick={remove} disabled={busy}>
                <Trash2 size={16} /> Remover serviço
              </button>
            )}
          </div>
          {notice && <output className="notice">{notice}</output>}
        </form>
      </div>
    </>
  );
}
export function AdminGallery() {
  const {
    services: [services],
    gallery: [, setPublicGallery],
  } = useDemo();
  const [list, setList] = useState<GalleryItem[]>([]);
  const [id, setId] = useState(list[0]?.id ?? "new");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    client.listAdminGalleryItems()
      .then((records) => {
        if (!active) return;
        setList(records);
        setPublicGallery(records);
        setId(records[0]?.id ?? "new");
        setNotice("");
      })
      .catch(() => {
        if (active) setNotice("Não foi possível carregar a galeria da base de dados.");
      });
    return () => { active = false; };
  }, []);
  const selected = list.find((x) => x.id === id);
  const categories = [
    ...new Set([...services.map((service) => service.name), ...list.map((item) => item.category)]),
  ];
  const position = selected ? list.indexOf(selected) + 1 : list.length + 1;
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const title = String(fd.get("title")).trim();
    const category = text(fd, "category");
    let imageUrl = text(fd, "imageUrl");
    const imageFile = fd.get("imageFile");
    const hasImageFile = imageFile instanceof File && imageFile.size > 0;
    if (!title || !category || (!imageUrl && !hasImageFile)) {
      setNotice("Indique o título, a categoria e uma imagem ou endereço.");
      return;
    }
    if (!hasImageFile && (!(imageUrl.startsWith("/") || /^https:\/\//i.test(imageUrl)) || imageUrl.startsWith("//"))) {
      setNotice("Use um caminho local do site ou um endereço HTTPS para a imagem.");
      return;
    }
    setNotice("");
    setBusy(true);
    try {
      if (imageFile instanceof File && imageFile.size > 0) {
        const upload = new FormData();
        upload.append("image", imageFile);
        const response = await fetch("/api/admin/media", {
          method: "POST",
          credentials: "same-origin",
          body: upload,
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(result.error ?? "Não foi possível enviar a imagem.");
        imageUrl = result.url;
      }
      const record: GalleryItem = {
        id: selected?.id ?? crypto.randomUUID(),
        title,
        category,
        description: text(fd, "description"),
        image: imageUrl,
        featured: fd.has("featured"),
      };
      const nextPosition = Number(fd.get("position"));
      const saved = await client.saveAdminGalleryItem({
        id: record.id,
        title: record.title,
        category: record.category,
        imageUrl: record.image,
        description: record.description,
        featured: record.featured,
        position: Math.max(0, nextPosition - 1),
      });
      const nextGallery = list.filter((item) => item.id !== saved.id);
      nextGallery.splice(Math.min(Math.max(saved.position, 0), nextGallery.length), 0, saved);
      setList(nextGallery);
      setPublicGallery(nextGallery);
      setId(saved.id);
      setNotice("Imagem e detalhes guardados na base de dados. O ficheiro deve estar num endereço já disponível.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Não foi possível guardar a imagem.");
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    setBusy(true);
    setNotice("");
    try {
      await client.deleteAdminGalleryItem({ id });
      const nextGallery = list.filter((g) => g.id !== id);
      setList(nextGallery);
      setPublicGallery(nextGallery);
      setId("new");
      setNotice("Imagem removida da base de dados.");
    } catch {
      setNotice("Não foi possível remover a imagem.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <AdminIntro
        title="Gestão de Galeria"
        description="Organize as fotografias da galeria usando imagens já disponíveis no site ou endereços HTTPS. O armazenamento de novos ficheiros será ligado numa etapa própria."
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
            list.map((g, index) => (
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
                    {index + 1} · {g.category}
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
            <label htmlFor="project-title">Título da Fotografia</label>
            <input
              id="project-title"
              aria-label="Título da Fotografia"
              name="title"
              defaultValue={selected?.title}
              maxLength={90}
              required
            />
          </div>
          <div className="two">
            <div>
              <label htmlFor="project-category">Categoria</label>
              <input
                id="project-category"
                aria-label="Categoria"
                name="category"
                defaultValue={selected?.category}
                list="gallery-categories"
                required
                maxLength={65}
              />
              <datalist id="gallery-categories">
                {categories.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="project-position">Posição na galeria</label>
              <input
                id="project-position"
                aria-label="Posição na galeria"
                name="position"
                type="number"
                min={1}
                max={list.length + Number(!selected)}
                defaultValue={position}
                required
              />
            </div>
          </div>
          <TextField
            name="description"
            label="Descrição da fotografia"
            value={selected?.description}
            multiline
            max={350}
          />
          <div>
            <label htmlFor="gallery-image-url">Endereço da imagem (opcional se enviar ficheiro)</label>
            <input
              id="gallery-image-url"
              aria-label="Endereço da imagem"
              name="imageUrl"
              type="text"
              defaultValue={selected?.image}
              placeholder="/media/fotografia.webp ou https://..."
              maxLength={1000}
            />
          </div>
          <div>
            <label htmlFor="gallery-image-file">Enviar nova fotografia (JPEG, PNG ou WebP · máximo 4 MB)</label>
            <input
              id="gallery-image-file"
              aria-label="Enviar nova fotografia"
              name="imageFile"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy}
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
              {busy ? "A guardar…" : "Guardar na base de dados"}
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

type Field = {
  name: string;
  label: string;
  multiline?: boolean;
  required?: boolean;
  type?: "text" | "tel" | "email" | "url";
  max?: number;
};
function TextField({
  name,
  label,
  value,
  multiline,
  required,
  type = "text",
  max,
}: Field & { value?: string }) {
  const props = {
    id: `edit-${name}`,
    name,
    defaultValue: value,
    required,
    maxLength: max ?? (multiline ? 900 : 140),
  };
  return (
    <div>
      <label htmlFor={props.id}>{label}</label>
      {multiline ? (
        <textarea {...props} rows={3} />
      ) : (
        <input {...props} type={type} autoComplete="off" />
      )}
    </div>
  );
}
type TextGroup<T> = {
  title: string;
  fields: (Omit<Field, "name"> & { name: Extract<keyof T, string> })[];
};
const identityFields: TextGroup<SiteContent["settings"]>[] = [
  {
    title: "Identidade da empresa",
    fields: [
      { name: "name", label: "Nome da empresa", required: true, max: 75 },
      { name: "tagline", label: "Subtítulo da empresa", required: true },
      {
        name: "description",
        label: "Descrição da empresa (Início e Sobre Nós)",
        multiline: true,
        required: true,
      },
    ],
  },
  {
    title: "Morada e localização",
    fields: [
      { name: "location", label: "Localização", required: true },
      { name: "address", label: "Endereço", required: true },
    ],
  },
];
const contactFields: TextGroup<SiteContent["settings"]>[] = [
  {
    title: "Atendimento",
    fields: [
      { name: "phone", label: "Telefone", type: "tel", max: 30 },
      { name: "whatsapp", label: "WhatsApp", type: "tel", max: 30 },
      { name: "email", label: "E-mail", type: "email", max: 160 },
      { name: "hours", label: "Horário de atendimento", multiline: true, max: 350 },
    ],
  },
  {
    title: "Redes sociais",
    fields: [
      { name: "instagram", label: "Link do Instagram", type: "url", max: 300 },
      { name: "facebook", label: "Link do Facebook", type: "url", max: 300 },
      { name: "tiktok", label: "Link do TikTok", type: "url", max: 300 },
    ],
  },
];
const homeFields: TextGroup<SiteContent["home"]>[] = [
  {
    title: "Hero",
    fields: [
      { name: "heroKicker", label: "Subtítulo acima do Hero", max: 75 },
      { name: "heroTitle", label: "Título principal", max: 95, required: true },
      { name: "heroText", label: "Texto do Hero", multiline: true, max: 280 },
      { name: "quoteButton", label: "Botão de orçamento do Hero", max: 45, required: true },
      { name: "galleryButton", label: "Botão de galeria do Hero", max: 45, required: true },
    ],
  },
  {
    title: "Apresentação do atelier",
    fields: [
      { name: "atelierKicker", label: "Subtítulo do atelier" },
      { name: "atelierTitle", label: "Título do atelier", required: true },
      { name: "atelierButton", label: "Botão Sobre Nós", required: true },
    ],
  },
  {
    title: "Serviços e galeria",
    fields: [
      { name: "servicesKicker", label: "Subtítulo dos serviços" },
      { name: "servicesTitle", label: "Título dos serviços", required: true },
      { name: "servicesButton", label: "Botão da lista de serviços", required: true },
      { name: "galleryKicker", label: "Subtítulo da galeria" },
      { name: "galleryTitle", label: "Título da galeria em destaque", required: true },
      { name: "galleryText", label: "Texto da galeria em destaque", multiline: true },
      { name: "galleryMoreButton", label: "Botão da galeria em destaque", required: true },
    ],
  },
  {
    title: "Método de trabalho",
    fields: [
      { name: "methodKicker", label: "Subtítulo do método" },
      { name: "methodTitle", label: "Título do método", required: true },
      ...([1, 2, 3, 4] as const).flatMap((n) => [
        { name: `step${n}Title` as const, label: `Título da etapa ${n}`, required: true },
        { name: `step${n}Text` as const, label: `Texto da etapa ${n}`, multiline: true },
      ]),
    ],
  },
  {
    title: "Ideias e convite final",
    fields: [
      { name: "ideasKicker", label: "Subtítulo das ideias" },
      { name: "ideasTitle", label: "Título das ideias", required: true },
      { name: "idea1Title", label: "Título da ideia 1", required: true },
      { name: "idea1Text", label: "Texto da ideia 1", multiline: true },
      { name: "idea2Title", label: "Título da ideia 2", required: true },
      { name: "idea2Text", label: "Texto da ideia 2", multiline: true },
      { name: "finalKicker", label: "Subtítulo do convite final" },
      { name: "finalTitle", label: "Título do convite final", required: true },
      { name: "finalText", label: "Texto do convite final", multiline: true },
      { name: "finalButton", label: "Botão do convite final", required: true },
    ],
  },
];
const aboutFields: TextGroup<SiteContent["about"]>[] = [
  {
    title: "Apresentação",
    fields: [
      { name: "kicker", label: "Subtítulo da apresentação" },
      { name: "title", label: "Título de Sobre Nós", required: true },
      { name: "intro", label: "Apresentação de Sobre Nós", multiline: true, required: true },
      { name: "photoCaption", label: "Legenda da fotografia principal", required: true },
    ],
  },
  {
    title: "Missão, valores e abordagem",
    fields: [
      { name: "missionTitle", label: "Título da missão", required: true },
      { name: "mission", label: "Missão", multiline: true },
      { name: "valuesTitle", label: "Título dos valores", required: true },
      { name: "values", label: "Valores", multiline: true },
      { name: "approachTitle", label: "Título da abordagem", required: true },
      { name: "approach", label: "Abordagem", multiline: true },
    ],
  },
  {
    title: "Materiais e pormenores",
    fields: [
      { name: "detailKicker", label: "Subtítulo da secção complementar" },
      { name: "detailTitle", label: "Título da secção complementar", required: true },
      { name: "detail", label: "Texto sobre os materiais", multiline: true },
      { name: "detailPhotoCaption", label: "Legenda da fotografia complementar", required: true },
    ],
  },
];
function ContentForm<T extends Record<string, string>>({
  value,
  groups,
  onApply,
  photos = [],
}: {
  value: T;
  groups: TextGroup<T>[];
  onApply: (value: T) => void | Promise<void>;
  photos?: { name: Extract<keyof T, string>; label: string }[];
}) {
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  async function apply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const next = { ...value };
    setNotice("");
    setBusy(true);
    try {
      for (const { fields } of groups) {
        for (const field of fields) {
          const input = text(data, field.name);
          if (field.required && !input) throw new Error(`Preencha «${field.label}».`);
          if (field.type === "url" && input && !/^https?:\/\//i.test(input)) {
            throw new Error(`Use um endereço http ou https em «${field.label}».`);
          }
          if (
            field.type === "tel" &&
            input &&
            (!/^[+\d\s()-]+$/.test(input) || !/^\d{9,15}$/.test(input.replace(/\D/g, "")))
          ) {
            throw new Error(`Indique um número válido em «${field.label}».`);
          }
          Object.assign(next, { [field.name]: input });
        }
      }
      for (const photo of photos) {
        const file = data.get(photo.name);
        if (file instanceof File && file.size) {
          const upload = new FormData();
          upload.append("image", file);
          const response = await fetch("/api/admin/media", {
            method: "POST",
            credentials: "same-origin",
            body: upload,
          });
          const result = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(result.error ?? "Não foi possível enviar a fotografia.");
          Object.assign(next, { [photo.name]: result.url });
        }
      }
      await onApply(next);
      form.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => {
        input.value = "";
      });
      setNotice(applied);
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="stack settings-form editor" onSubmit={apply} aria-busy={busy}>
      {groups.map((group) => (
        <section className="panel stack" key={group.title}>
          <h2>{group.title}</h2>
          <div className="two">
            {group.fields.map((field) => (
              <TextField key={field.name} {...field} value={value[field.name]} />
            ))}
          </div>
        </section>
      ))}
      {photos.length > 0 && (
        <section className="panel stack">
          <h2>Fotografias de Sobre Nós</h2>
          <p>PNG, JPEG ou WebP até 4 MB por fotografia. Os logótipos da marca não são alterados.</p>
          <div className="two">
            {photos.map(({ name, label }) => (
              <div className="stack" key={name}>
                <img
                  className="edit-preview"
                  src={value[name]}
                  alt={`Imagem actual: ${label}`}
                  loading="lazy"
                />
                <div>
                  <label htmlFor={`photo-${name}`}>{label}</label>
                  <input
                    id={`photo-${name}`}
                    aria-label={label}
                    name={name}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={busy}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "A preparar…" : "Aplicar nesta sessão"}
        </button>
      </div>
      {notice && <output className="notice">{notice}</output>}
    </form>
  );
}

function AdminAccountSettings() {
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((result) => {
        if (active && result.authenticated) setEmail(result.user.email);
      })
      .catch(() => {
        if (active) setNotice("Não foi possível carregar os dados da conta.");
      });
    return () => {
      active = false;
    };
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get("currentPassword") ?? "");
    const newEmail = String(data.get("email") ?? "").trim();
    const newPassword = String(data.get("newPassword") ?? "");
    const confirmation = String(data.get("confirmPassword") ?? "");

    if (!newEmail && !newPassword) {
      setNotice("Indique o novo e-mail ou a nova palavra-passe.");
      return;
    }
    if (newPassword && newPassword.length < 12) {
      setNotice("A nova palavra-passe deve ter pelo menos 12 caracteres.");
      return;
    }
    if (newPassword !== confirmation) {
      setNotice("A confirmação da nova palavra-passe não coincide.");
      return;
    }

    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/admin/account", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          ...(newEmail ? { email: newEmail } : {}),
          ...(newPassword ? { newPassword } : {}),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setNotice(result.error ?? "Não foi possível actualizar a conta.");
        return;
      }
      setEmail(result.user.email);
      form.reset();
      setNotice("Credenciais actualizadas. As outras sessões foram terminadas.");
    } catch {
      setNotice("Não foi possível contactar o servidor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel stack editor" onSubmit={save} aria-busy={busy}>
      <div>
        <p className="eyebrow">Conta administrativa única</p>
        <h2>Credenciais de acesso</h2>
        <p>O e-mail e a palavra-passe podem ser alterados. Não existe uma credencial permanente definida no código.</p>
      </div>
      <div>
        <label htmlFor="account-current-email">E-mail actual</label>
        <input id="account-current-email" value={email} readOnly />
      </div>
      <div>
        <label htmlFor="account-new-email">Novo e-mail (opcional)</label>
        <input id="account-new-email" name="email" type="email" autoComplete="email" maxLength={254} disabled={busy} />
      </div>
      <div>
        <label htmlFor="account-current-password">Palavra-passe actual</label>
        <input id="account-current-password" name="currentPassword" type="password" autoComplete="current-password" required maxLength={200} disabled={busy} />
      </div>
      <div className="two">
        <div>
          <label htmlFor="account-new-password">Nova palavra-passe (opcional)</label>
          <input id="account-new-password" name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={200} disabled={busy} />
        </div>
        <div>
          <label htmlFor="account-confirm-password">Confirmar nova palavra-passe</label>
          <input id="account-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={200} disabled={busy} />
        </div>
      </div>
      <p className="notice">Por segurança, será sempre necessário confirmar a palavra-passe actual. Ao alterar as credenciais, as outras sessões serão terminadas.</p>
      <div>
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "A actualizar…" : "Guardar credenciais"}
        </button>
      </div>
      {notice && <output className="notice" role="status">{notice}</output>}
    </form>
  );
}

export function SettingsPage() {
  const {
    settings: [company, setCompany],
    home: [home, setHome],
    about: [about, setAbout],
  } = useDemo();
  const [section, setSection] = useState<(typeof sections)[number]>("Empresa");
  return (
    <>
      <AdminIntro
        title="Gestão de Conteúdos"
        description="Edite o site e pré-visualize as alterações no mesmo separador."
      >
        <Link className="btn outline" to="/">
          Ver site público
        </Link>
      </AdminIntro>
      <nav className="filters content-sections" aria-label="Conteúdos a editar">
        {sections.map((name) => (
          <button
            className="chip"
            key={name}
            type="button"
            aria-pressed={section === name}
            onClick={() => setSection(name)}
          >
            {name}
          </button>
        ))}
        <Link className="chip" to="/admin/servicos">
          Serviços
        </Link>
        <Link className="chip" to="/admin/galeria">
          Galeria
        </Link>
      </nav>
      {section === "Empresa" && (
        <ContentForm key="empresa" value={company} onApply={async (next) => { await client.saveAdminSiteContent({ key: "company", value: next }); setCompany(next); }} groups={identityFields} />
      )}
      {section === "Contactos" && (
        <ContentForm key="contactos" value={company} onApply={async (next) => { await client.saveAdminSiteContent({ key: "company", value: next }); setCompany(next); }} groups={contactFields} />
      )}
      {section === "Página Inicial" && (
        <>
          <p className="content-sections">
            A descrição institucional é editada em Empresa. Os botões mantêm as rotas do site.
          </p>
          <ContentForm key="inicio" value={home} onApply={async (next) => { await client.saveAdminSiteContent({ key: "home", value: next }); setHome(next); }} groups={homeFields} />
        </>
      )}
      {section === "Acesso" && <AdminAccountSettings />}
      {section === "Sobre Nós" && (
        <ContentForm
          key="sobre"
          value={about}
          onApply={async (next) => { await client.saveAdminSiteContent({ key: "about", value: next }); setAbout(next); }}
          groups={aboutFields}
          photos={[
            { name: "photo", label: "Substituir fotografia principal" },
            { name: "detailPhoto", label: "Substituir fotografia complementar" },
          ]}
        />
      )}
    </>
  );
}
const sections = ["Empresa", "Contactos", "Página Inicial", "Sobre Nós", "Acesso"] as const;
