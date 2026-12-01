export const brand = {
  name: "Elegant Moments",
  caption: "Luanda · Atelier",
  demo: "Demo Ilustrativo",
  location: "Talatona, Luanda · Angola (localização ilustrativa)",
  email: "atelier@example.invalid",
  phone: "+244 9XX XXX XXX",
  tagline: "Cenografia de Luxo & Arte Floral",
};
export const media = {
  hero: "/media/hero.webp",
  mobile: "/media/hero-mobile.webp",
  centerpiece: "/media/centerpiece.webp",
  table: "/media/table.webp",
  video: import.meta.env.VITE_HERO_VIDEO_URL as string | undefined,
};
export const services = [
  {
    id: "casamentos",
    name: "Casamentos",
    event: "Casamento",
    image: "wedding",
    intro: "Arcos florais, iluminação cénica e mesas imperiais.",
    description:
      "Cenografia completa para cerimónia e copo-d’água: altares florais tridimensionais, mesas imperiais com cristais, iluminação quente e lounges de recepção.",
    action: "Pedir Orçamento para Casamento",
    price: 6000000,
  },
  {
    id: "aniversarios",
    name: "Aniversários",
    event: "Aniversário",
    image: "birthday",
    intro: "Jantares privados e celebrações marcantes.",
    description:
      "Jantares privados, celebrações de marcos e festas em residências ou salões com mesas em veludo champanhe, luz de velas e centros florais.",
    action: "Pedir Orçamento para Aniversário",
    price: 2500000,
  },
  {
    id: "noivados",
    name: "Noivados",
    event: "Noivado",
    image: "engagement",
    intro: "Lounges intimistas com seda marfim e lanternas.",
    description:
      "Ambientes intimistas para pedidos e festas de noivado com cortinados de seda marfim, arcos orgânicos 3D e lanternas de latão ao pôr-do-sol.",
    action: "Pedir Orçamento para Noivado",
    price: 2800000,
  },
  {
    id: "cha-de-bebe",
    name: "Chá de Bebé",
    event: "Chá de Bebé",
    image: "baby",
    intro: "Nuvens florais delicadas e linho natural.",
    description:
      "Composição serena em bege suave, creme e ouro discreto, com nuvens florais delicadas, linhos naturais e cerâmica artesanal para receber com ternura.",
    action: "Pedir Orçamento para Chá de Bebé",
    price: 2100000,
  },
  {
    id: "corporativo",
    name: "Eventos Corporativos",
    event: "Evento Corporativo",
    image: "corporate",
    intro: "Galas, palcos arquitectónicos e lançamentos de marca.",
    description:
      "Galas de prémios, jantares executivos e lançamentos de marca em Luanda com palcos arquitectónicos, monolitos florais e iluminação institucional.",
    action: "Pedir Orçamento Corporativo",
    price: 6500000,
  },
  {
    id: "personalizado",
    name: "Decorações Personalizadas",
    event: "Decoração Personalizada",
    image: "bespoke",
    intro: "Cenografias 3D exclusivas à medida.",
    description:
      "Cenografias exclusivas sob encomenda: passarelas espelhadas, instalações suspensas 3D e ambientes temáticos criados de raiz para a sua visão.",
    action: "Solicitar Projecto à Medida",
    price: 4500000,
  },
];
export const image = (name: string) => `/media/${name}.webp`;
export type GalleryItem = {
  id: string;
  title: string;
  category: string;
  image: string;
  featured: boolean;
};
export const gallery: GalleryItem[] = [
  {
    id: "salao",
    title: "Salão Imperial & Lustre Floral 3D",
    category: "casamentos",
    image: media.hero,
    featured: true,
  },
  {
    id: "mesa",
    title: "Mesa Posta Champanhe",
    category: "casamentos",
    image: media.table,
    featured: true,
  },
  {
    id: "lounge",
    title: "Lounge Seda Marfim",
    category: "noivados",
    image: image("engagement"),
    featured: false,
  },
  {
    id: "jantar",
    title: "Jantar à Luz de Velas",
    category: "aniversarios",
    image: image("birthday"),
    featured: false,
  },
  {
    id: "gala",
    title: "Gala Institucional",
    category: "corporativo",
    image: image("corporate"),
    featured: false,
  },
  {
    id: "passarela",
    title: "Passarela Espelhada & Nuvens Florais",
    category: "personalizado",
    image: image("bespoke"),
    featured: true,
  },
  {
    id: "conservatorio",
    title: "Conservatório Marfim & Linho",
    category: "cha-de-bebe",
    image: image("baby"),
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
  titles: [
    "Cenografia de eventos onde a luz, o volume e a flor ganham alma.",
    "Eventos com atmosfera cinematográfica.",
    "Eventos onde a luz e a flor ganham alma.",
  ],
  descriptions: [
    "Criamos atmosferas imersivas para casamentos, celebrações privadas e galas corporativas em Angola, unindo arquitectura espacial 3D e arranjos florais românticos.",
    "Casamentos, celebrações e galas em Angola com composição espacial tridimensional.",
    "Decoração imersiva para casamentos, celebrações e galas em Angola.",
  ],
  atelier:
    "Na Elegant Moments, cada evento nasce de um estudo tridimensional do espaço. Trabalhamos texturas nobres, florais orgânicos e iluminação dramática para transformar salões, jardins e residências privadas.",
  steps: [
    ["Briefing & Visita", "Ouvimos a sua visão e avaliamos as dimensões do espaço."],
    ["Direcção & 3D", "Apresentamos paleta, selecção floral e composição espacial tridimensional."],
    ["Produção Atelier", "Estruturas sob medida, têxteis, peças de latão e curadoria floral."],
    ["Montagem Cénica", "Montagem no local e afinação final de iluminação."],
  ],
  scenarios: [
    [
      "Casamento intimista",
      "Um salão em Talatona imaginado com velas, lustres florais suspensos e tons de marfim.",
    ],
    [
      "Gala institucional",
      "Uma recepção corporativa imaginada com iluminação em âmbar, linhas arquitectónicas e mesas em champanhe.",
    ],
  ],
};
export const about = {
  intro:
    "O atelier propõe uma abordagem em que a luz, a composição espacial e a arte floral são pensadas em conjunto. Luanda, Angola, inspira a nossa linguagem de cenografia.",
  pillars: [
    ["Missão", "Criar atmosferas que expressem a intenção de cada celebração."],
    ["Valores", "Sensibilidade estética, rigor de produção e respeito pelo espaço."],
    ["Abordagem 3D", "Visualizar volumes, materiais e luz antes da montagem."],
  ],
};
export const hours = [
  ["Segunda a Sexta", "09:00 – 18:00"],
  ["Sábados (por marcação)", "10:00 – 14:00"],
  ["Domingos", "Montagens de Eventos"],
];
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
export const requests: Request[] = [
  {
    id: "EM-2026-084",
    name: "Kiala & Soraia",
    category: "Casamento",
    date: "2027-02-14",
    guests: 220,
    place: "Talatona, Luanda",
    status: "Em Análise",
    notes: "Paleta champanhe e marfim, lustre floral sobre a mesa dos noivos e iluminação quente.",
  },
  {
    id: "EM-2026-085",
    name: "Empresa Horizonte",
    category: "Corporativo",
    date: "2026-12-19",
    guests: 240,
    place: "Luanda",
    status: "Confirmado",
    notes: "Cenografia em tons quentes e palco discreto.",
  },
  {
    id: "EM-2026-086",
    name: "Mónica Tavares",
    category: "Aniversário",
    date: "2027-01-08",
    guests: 45,
    place: "Luanda",
    status: "Novo",
    notes: "Jantar intimista.",
  },
  {
    id: "EM-2026-087",
    name: "Tchissola & Mauro",
    category: "Noivado",
    date: "2026-12-05",
    guests: 65,
    place: "Miramar, Luanda",
    status: "Confirmado",
    notes: "Lounge com linho marfim.",
  },
];
export const setupEvents = [
  {
    date: "2026-12-05",
    title: "Noivado Tchissola & Mauro",
    detail: "Montagem às 11:00 · Miramar, Luanda",
    status: "Confirmado",
  },
  {
    date: "2026-12-12",
    title: "Chá de Bebé Família Neto",
    detail: "Montagem às 09:30 · Talatona",
    status: "Em Análise",
  },
  {
    date: "2026-12-19",
    title: "Gala Anual Corporativa",
    detail: "Montagem às 08:00 · Luanda · 240 convidados",
    status: "Confirmado",
  },
];
export const activity = [
  "Orçamento #EM-084 revisto na demonstração.",
  "Pré-visualização de imagens na categoria Casamentos.",
  "Visita técnica fictícia em Talatona.",
];
export const asDate = (iso: string) => iso.split("-").reverse().join("/");
export const categoryName = (id: string) => services.find((s) => s.id === id)?.name ?? "Decoração";
export const money = (value: number) => `${new Intl.NumberFormat("pt-AO").format(value)} Kz`;
