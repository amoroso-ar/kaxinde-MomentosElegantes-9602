export const brandAssets = {
  headerLogo: "/brand/KAXINDE_logo_cabecalho_champagne.png",
  fullLogo: "/brand/KAXINDE_logo_completo_champagne.png",
};
export const company = {
  name: "KAXINDE Office & Decor",
  tagline: "Decoração de Eventos & Arte Floral",
  description:
    "Da escolha da paleta à montagem, criamos ambientes que combinam flores, luz e mobiliário com o estilo da sua celebração.",
  location: "Luena, Angola",
  address: "Bairro Social",
  phone: "+244 932 891 040",
  whatsapp: "932 891 040",
  email: "",
  hours: "",
  instagram: "",
  facebook: "",
  tiktok: "",
};
export const phoneLink = (value: string) => `tel:${value.replace(/[^+\d]/g, "")}`;
export function whatsappLink(value: string) {
  const digits = value.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 9 ? `244${digits}` : digits}`;
}
export const socialLinks = (s: typeof company) =>
  (
    [
      ["Instagram", s.instagram],
      ["Facebook", s.facebook],
      ["TikTok", s.tiktok],
    ] as const
  ).filter(([, url]) => /^https?:\/\//i.test(url));
export const media = {
  hero: "/media/hero.webp",
  heroPoster: "/media/hero-video-poster.webp",
  centerpiece: "/media/centerpiece.webp",
  table: "/media/table.webp",
  video: "/videos/hero-cinematic.mp4",
};
export type Service = {
  id: string;
  name: string;
  event: string;
  image: string;
  intro: string;
  description: string;
  action: string;
  price: number;
  visible: boolean;
};
export const services: Service[] = [
  {
    id: "casamentos",
    name: "Casamentos",
    event: "Casamento",
    image: "wedding",
    intro: "Decoração da cerimónia à recepção.",
    description:
      "Desenhamos a entrada, o altar e a recepção como um conjunto. Coordenamos os arranjos florais, as mesas e a iluminação de acordo com a paleta e o espaço escolhidos.",
  },
  {
    id: "aniversarios",
    name: "Aniversários",
    event: "Aniversário",
    image: "birthday",
    intro: "Mesas, fundos decorativos e detalhes à sua medida.",
    description:
      "Para um jantar íntimo ou uma festa com muitos convidados, reunimos fundos decorativos, mesas e apontamentos florais num ambiente à medida da ocasião.",
  },
  {
    id: "noivados",
    name: "Noivados",
    event: "Noivado",
    image: "engagement",
    intro: "Um ambiente intimista para celebrar a dois ou em família.",
    description:
      "Criamos cenários para pedidos e festas de noivado. Têxteis, flores e iluminação suave ajudam a definir o ambiente sem tirar o protagonismo ao momento.",
  },
  {
    id: "cha-de-bebe",
    name: "Chá de Bebé",
    event: "Chá de Bebé",
    image: "baby",
    intro: "Paletas suaves e composições delicadas.",
    description:
      "Pensamos a decoração a partir do tema da família, ligando a mesa principal, o fundo fotográfico e os centros de mesa com cores e materiais coerentes.",
  },
  {
    id: "corporativo",
    name: "Eventos Empresariais",
    event: "Evento Empresarial",
    image: "corporate",
    intro: "Recepções, jantares e lançamentos de marca.",
    description:
      "Adaptamos a decoração à identidade do evento, da área de boas-vindas às mesas e ao palco. Propomos soluções adequadas ao espaço e à circulação dos convidados.",
  },
  {
    id: "igrejas",
    name: "Decoração de Igrejas",
    event: "Decoração de Igreja",
    image: "bespoke",
    intro: "Composições florais para entradas, corredores e altar.",
    description:
      "Preparamos a decoração de cerimónias em igrejas respeitando a arquitectura do local, as orientações da comunidade e o carácter da celebração.",
  },
  {
    id: "aluguer",
    name: "Aluguer de Materiais",
    event: "Aluguer de Materiais",
    image: "table",
    intro: "Peças decorativas para complementar o seu evento.",
    description:
      "Indique a data, o espaço e as peças de que precisa. Ajudamos a seleccionar materiais de decoração e confirmamos a disponibilidade sob consulta.",
  },
].map((service) => ({ ...service, price: 0, visible: true, action: "Solicitar Orçamento" }));
export const image = (name: string) => `/media/${name}.webp`;
export type GalleryItem = {
  id: string;
  title: string;
  category: string;
  image: string;
  description: string;
  featured: boolean;
};
export const gallery: GalleryItem[] = [
  {
    id: "salao",
    title: "Salão com lustres florais",
    category: "Casamentos",
    image: media.hero,
    description: "Flores suspensas e luz quente para enquadrar uma recepção.",
    featured: true,
  },
  {
    id: "mesa",
    title: "Mesa posta em champanhe",
    category: "Casamentos",
    image: media.table,
    description: "Tons neutros, dourado discreto e texturas sobrepostas.",
    featured: true,
  },
  {
    id: "lounge",
    title: "Lounge em tons de marfim",
    category: "Noivados",
    image: image("engagement"),
    description: "Tecidos claros e iluminação suave para um ambiente intimista.",
    featured: false,
  },
  {
    id: "jantar",
    title: "Jantar à luz de velas",
    category: "Aniversários",
    image: image("birthday"),
    description: "Uma paleta quente e centros de mesa que convidam a ficar.",
    featured: false,
  },
  {
    id: "gala",
    title: "Recepção de gala",
    category: "Eventos Empresariais",
    image: image("corporate"),
    description: "Linhas simétricas e iluminação cénica numa composição formal.",
    featured: false,
  },
  {
    id: "passarela",
    title: "Passarela espelhada e flores suspensas",
    category: "Casamentos",
    image: image("bespoke"),
    description: "Reflexos e volumes florais dão profundidade ao percurso.",
    featured: true,
  },
  {
    id: "conservatorio",
    title: "Marfim e linho",
    category: "Chá de Bebé",
    image: image("baby"),
    description: "Têxteis naturais e tons suaves para uma celebração em família.",
    featured: false,
  },
];
export const budgets = [
  "Até 2.500.000 Kz",
  "2.500.000 – 6.000.000 Kz",
  "6.000.000 – 12.000.000 Kz",
  "Acima de 12.000.000 Kz",
];
export const home = {
  heroKicker: "Cenografia de Eventos · Arte Floral",
  heroTitle: "Decoração que dá vida ao seu evento.",
  heroText: "Criamos ambientes para celebrações privadas, cerimónias e encontros empresariais.",
  quoteButton: "Solicitar Orçamento",
  galleryButton: "Galeria",
  atelierKicker: "O Nosso Atelier",
  atelierTitle: "Flores, luz e materiais pensados em conjunto.",
  atelierButton: "Conhecer o atelier",
  servicesKicker: "Especialidades",
  servicesTitle: "Serviços de Decoração",
  servicesButton: "Ver todos os serviços",
  galleryKicker: "Galeria de Inspiração",
  galleryTitle: "Composições seleccionadas",
  galleryText: "Referências visuais para planear o seu evento.",
  galleryMoreButton: "Abrir galeria completa",
  methodKicker: "Método de Trabalho",
  methodTitle: "Do primeiro encontro à montagem.",
  step1Title: "Conversa inicial",
  step1Text:
    "Ouvimos a sua ideia e reunimos as informações sobre a data, o espaço e os convidados.",
  step2Title: "Direcção artística",
  step2Text: "Propomos uma paleta, materiais e a disposição dos elementos no espaço.",
  step3Title: "Preparação",
  step3Text: "Coordenamos as peças, os materiais e os arranjos previstos na proposta.",
  step4Title: "Montagem",
  step4Text: "Instalamos a decoração no local e afinamos os últimos pormenores.",
  ideasKicker: "Ideias de Decoração",
  ideasTitle: "Duas formas de criar ambiente",
  idea1Title: "Casamento intimista",
  idea1Text:
    "Velas, flores em tons marfim e luz suave podem aproximar os convidados à volta de uma mesa comprida.",
  idea2Title: "Recepção empresarial",
  idea2Text:
    "Uma entrada bem iluminada e arranjos de linhas simples ajudam a receber os convidados sem desviar a atenção da marca.",
  finalKicker: "Proposta Personalizada",
  finalTitle: "Vamos conversar sobre o seu próximo evento?",
  finalText: "Partilhe a data, o local e o tipo de decoração que procura.",
  finalButton: "Pedir Orçamento Personalizado",
};
export const about = {
  kicker: "O Nosso Atelier",
  title: "Decoração pensada para o seu espaço.",
  intro:
    "Começamos por ouvir o que pretende e perceber como o espaço vai ser usado. A proposta nasce daí: definimos o que destacar, que materiais usar e como ligar cada zona do evento.",
  photo: media.centerpiece,
  photoCaption: "Inspiração floral: tons marfim e latão.",
  missionTitle: "Missão",
  mission: "Dar forma à intenção de cada celebração através da decoração.",
  valuesTitle: "Valores",
  values: "Cuidado no atendimento, rigor na montagem e respeito pelo espaço.",
  approachTitle: "Abordagem",
  approach: "Definir a composição e a luz antes de iniciar a montagem.",
  detailKicker: "Materiais & Pormenores",
  detailTitle: "Os detalhes ajudam a unir o espaço.",
  detail:
    "Escolhemos têxteis, flores e acabamentos em função da luz, das dimensões do local e da circulação dos convidados.",
  detailPhoto: media.table,
  detailPhotoCaption: "Inspiração para uma mesa em tons quentes.",
};
export type SiteContent = {
  settings: typeof company;
  services: Service[];
  gallery: GalleryItem[];
  home: typeof home;
  about: typeof about;
};
export const initialContent: SiteContent = { settings: company, services, gallery, home, about };
export const states = ["Novo", "Em Análise", "Confirmado", "Arquivado"] as const;
export type Status = (typeof states)[number];
export type Request = {
  id: string;
  name: string;
  category: string;
  date: string;
  guests: number;
  place: string;
  status: Status;
  notes: string;
};
export const requests: Request[] = [];
export const setupEvents: { date: string; title: string; detail: string; status: Status }[] = [];
export const asDate = (iso: string) => iso.split("-").reverse().join("/");
export const money = (value: number) => `${new Intl.NumberFormat("pt-AO").format(value)} Kz`;
