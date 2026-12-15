// Builds the static site into dist/: one page per language from the content below.
// Run: node build.mjs
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';

const SITE = 'https://paulinabojorquez.com';
const EMAIL = 'apaubojorquez@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/paulinabojorquez';
const GITHUB = 'https://github.com/paulina-a11y';
const BOOKING = 'https://calendar.app.google/Bz1hPw199SUqB7g37';
const BOOKING_EMBED = 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ18WGOyBQA_z-KNwksOwNZX4sGKR_nFupW4KYzRLCTkdTetZLsrjNsNoH7F3FA-XT7oQO7X44vt?gv=true';
// The CV must never include her phone number. When replacing it, re-render static/cv/page-N.webp from the new PDF,
// update CV_PAGES, and check the PDF text for a phone before committing.
const CV_URL = '/cv/paulina-bojorquez-cv.pdf';
const CV_PAGES = 3;
// Named on the site since Dec 2026, when it went live and joined the portfolio.
const STARTUP_NAME = 'Lindero';

const posts = [
  { date: '2026-12-11', lang: 'EN', title: 'My AI career copilot doesn\'t go easy on me', href: 'https://www.linkedin.com/feed/update/urn:li:share:7537241364175155201' },
  { date: '2026-12-02', lang: 'EN', title: 'Books vs toolbox', href: 'https://www.linkedin.com/feed/update/urn:li:share:7533972116707323904' },
  { date: '2026-11-30', lang: 'EN', title: 'Is your media agency failing your B2B SaaS startup?', href: 'https://www.linkedin.com/feed/update/urn:li:share:7533283474137419776' },
  { date: '2026-11-27', lang: 'EN', title: 'In order to go fast, first you need to go deep', href: 'https://www.linkedin.com/feed/update/urn:li:share:7532175392644837376' },
  { date: '2026-11-20', lang: 'EN', title: "I'm partnering with an entrepreneur (GTM for an AI product)", href: 'https://lnkd.in/p/gQSSEPNj' },
  { date: '2026-11-10', lang: 'EN', title: 'Why would you take a paid media manager course if you can just create a media manager agent?', href: 'https://www.linkedin.com/feed/update/urn:li:share:7526016555047014402' },
  { date: '2026-11-06', lang: 'ES', title: '¿Tu CRM es solo una costosa herramienta de pipeline?', href: 'https://lnkd.in/p/gKwMTYmm' },
  { date: '2026-11-05', lang: 'EN', title: 'You start tomorrow: how would you decide which features to prioritize?', href: 'https://www.linkedin.com/feed/update/urn:li:share:7524200297922166784' }
];

const startup = { en: STARTUP_NAME ?? 'AI startup for real estate agents', es: STARTUP_NAME ?? 'Startup de IA para agentes inmobiliarios' };

const T = {
  en: {
    htmlLang: 'en', other: 'es',
    title: 'Paulina Bojórquez — Product, GTM & Business Operations',
    description: 'Paulina Bojórquez: 14 years in B2B connecting business, customers and technical delivery. Product, GTM and business operations, hands-on with applied AI. Remote from Ensenada, Mexico.',
    contact: 'get in touch', book: 'book a call', bookTitle: 'Book a call', download: 'download CV',
    nav: { about: 'about me', impact: 'impact', experience: 'experience', portfolio: 'portfolio', building: 'building', writing: 'writing', skills: 'skills', book: 'book a call', cv: 'cv.pdf', snake: 'snake.exe' },
    files: { about: 'about-me.txt', impact: 'impact/', experience: 'experience/', portfolio: 'portfolio/', building: 'building/', writing: 'writing/', skills: 'skills-and-education.txt', book: 'book-a-call.ics', cv: 'cv.pdf', snake: 'snake.exe' },
    snake: { board: 'Snake game. Arrow keys or WASD to move, space to pause, Enter to start.', move: '↑↓←→ / WASD  MOVE', pauseKey: 'SPACE  PAUSE', extraKeys: 'M  MUSIC · F  FULL', music: 'Music and sound effects', full: 'Full screen', nameLabel: 'YOUR NAME', save: 'SAVE', skip: 'SKIP', errEmpty: 'TYPE A NAME', errBlocked: 'TRY ANOTHER', errSave: 'COULD NOT SAVE', offline: 'LEADERBOARD OFFLINE', empty: 'NO SCORES YET', help: 'arrows / WASD to move · space to pause', up: 'Up', down: 'Down', left: 'Left', right: 'Right' },
    hint: 'click an icon to open it.', close: 'Close window', replay: 'Replay photo loading', loading: 'loading paulina.jpg…',
    hi: "hi, i'm Paulina.",
    headline: 'Product, GTM & Business Operations · B2B SaaS · Applied AI',
    bio1: '14 years in B2B connecting business, customers and technical delivery. consultant at Accenture, NEORIS and Deloitte, then an operator at a B2B fintech startup, and now co-founder of Lindero.',
    bio2: "my rule is diagnosis first, execution later. i look for the real problem in the product or the revenue system before touching the solution (usually it's hiding in data nobody trusts), and when priorities are unclear i start with whatever has a baseline and a measurable outcome. not fancy, but it works.",
    bio3: "if that sounds like what your team needs, let's have an honest conversation about what's possible.",
    open: 'open to remote roles in product, GTM and operations', where: 'Remote · Ensenada, MX (PT)',
    impactTitle: 'Selected impact', impactIntro: 'numbers i can stand behind, and where they happened.',
    impact: [
      ['2.8x', 'Pipeline in two months', 'Fixed CRM attribution and pipeline data first, then ran 30+ ICP/message experiments with scale-or-pivot criteria. Qualified pipeline: MXN 600K → 1.7M in potential MRR.', 'Moffin'],
      ['~100%', 'Proposals out the day of the demo', 'Built a modular pricing model and, with Claude Code and the sales team, prototyped a quoting tool and an AI proposal agent. Down from up to two weeks.', 'Moffin'],
      ['LATAM', 'Salesforce rollout across Latin America (Abbott, Deloitte)', "Client-facing lead of Abbott's Salesforce field-sales rollout across Latin America, coordinating Asia, LATAM and the U.S.; ran a train-the-trainer program.", 'Deloitte'],
      ['2x', 'MRR at the largest accounts', '~50 accounts including 3 enterprise; the two largest doubled their MRR and one implementation became core platform features.', 'Moffin'],
      ['3x', 'Application volume per analyst', 'Automation and AI tooling.', 'Moffin'],
      ['0 → 30+', 'Clients for a new business line', 'Go-to-market and nationwide operations from zero; doubled sales.', 'Alto Golfo Seafoods']
    ],
    expIntro: 'Consulting → operator → founder.',
    experience: [
      ['2026 – now', 'Co-founder', startup.en, 'An agentic platform for independent real estate agents in Mexico.'],
      ['2025 – 2026', 'Sr Business Analyst → Implementation Lead → Growth Lead', 'Moffin', 'B2B fintech. Three roles in 18 months; led teams of up to 8.', 'Qualified pipeline 2.8x in two months (MXN 600K → 1.7M potential MRR); two largest accounts doubled MRR; ~100% of proposals out the same day as the demo.'],
      ['2022 – 2025', 'Independent Consultant & Operator', 'Ensenada', "Alto Golfo Seafoods, GTM advisory, taught Retail Marketing at CETYS, Master's in Social Business.", 'Alto Golfo Seafoods: new business line from zero to 30+ clients; doubled sales.'],
      ['2019 – 2021', 'Senior Consultant', 'Deloitte', 'Product Owner proxy on SAP Commerce and Salesforce programs for AT&T, Telcel and Abbott.', "Client-facing lead on Abbott's Salesforce field-sales rollout across Latin America; 20+ person team across Asia, LATAM and the U.S.; train-the-trainer program."],
      ['2018 – 2019', 'Innovation Consultant', 'NEORIS', 'Innovation consulting and B2B commerce solution design.', "Took a new e-commerce product from inception to launch inside CEMEX's innovation hub."],
      ['2015 – 2018', 'Enterprise Technology Analyst', 'Accenture', 'Requirements, testing and delivery on enterprise programs.', "Business–engineering liaison for McKesson; agile delivery for Soriana's e-commerce launch."]
    ],
    buildingTitle: "What I'm building", buildingIntro: 'projects, described as what they are.',
    building: [
      ['live', startup.en, 'AI for prospecting, client profiling, property management, scheduling and follow-ups. Live at lindero.ai.'],
      ['prototype', 'Quoting tool + AI proposal agent', 'Built with Claude Code alongside the sales team.'],
      ['shipped at Moffin', 'AI agents with human review', 'Voice agents for outbound qualification, LLM analysis of call data, paid-media analysis agents.'],
      ['live', 'paulinabojorquez.com', 'This site, on GitHub + Netlify.']
    ],
    portfolioTitle: 'Portfolio', portfolioIntro: 'things that are live, so you can click around and judge for yourself.', visit: 'visit ↗', openSite: 'Open {host} in a new tab', shotOf: 'Screenshot of {host}',
    projects: [
      { host: 'github.com/paulina-a11y/jobsy-daisy', url: 'https://github.com/paulina-a11y/jobsy-daisy', img: '/img/portfolio/jobsy-daisy.webp', when: '2026', badge: 'Open source',
        what: 'A free AI job-search copilot for Claude · for getting back up after a layoff', role: 'Creator · Product, design & code',
        did: ['Built it from my own job search: every module comes from something that worked, every rule from a correction along the way.', 'Career strategy first, then CV, tracker, interview practice with scored voice answers, debriefs and offers. It never invents a fact and never sends a message.', 'Packaged as a Claude skill and a Claude Code plugin, with a pixel daisy designed in Claude Design. Open source under MIT.'],
        essay: ['My AI career copilot doesn\'t go easy on me', 'The LinkedIn post where I launched it', 'https://www.linkedin.com/feed/update/urn:li:share:7537241364175155201'],
        tools: ['Claude', 'Claude Code', 'Claude Design', 'Agent Skills', 'GitHub'] },
      { host: 'lindero.ai', url: 'https://lindero.ai', img: '/img/portfolio/lindero.webp', when: '2026 – now', badge: 'Live',
        what: 'AI for independent real estate agents in Mexico', role: 'Co-founder · Go-to-market, creative & web',
        did: ['Own go-to-market: positioning, prospecting strategy in Muse and every prospect interaction tracked in HubSpot.', 'Creative direction and every line of copy on the site.', 'Built the site myself: designed in Claude Design, illustrations with OpenAI, code with Claude Code, shipped on GitHub + Vercel.'],
        tools: ['Claude Design', 'Claude Code', 'OpenAI', 'Vercel', 'HubSpot', 'Muse'] },
      { host: 'altogolfo.com', url: 'https://www.altogolfo.com', img: '/img/portfolio/altogolfo.webp', when: '2021 – now', badge: 'Site relaunched 2026',
        what: 'Family seafood business since 1987 · wild Chione clam from the Upper Gulf of California', role: 'Co-creator · Brand, commercial & web',
        metric: ['0 → 30+', 'clients for a new business line · sales doubled'],
        did: ['Registered the Alto Golfo trademark in 2021 and led the rebrand from Mariscos Meza with Salt & Pepper, a studio in Ensenada.', 'Opened a new business line from zero to 30+ clients, doubling sales.', 'Relaunched the site: designed in Claude Design, built with Claude Code, optimized for search engines and AI agents. All the copy is mine.', 'Directed the photography and video with Irazoki Virgen Martínez.'],
        essay: ['Un diminuto tsunami', 'An essay this project inspired, first published in El Septentrión', 'https://www.altogolfo.com/blog/un-diminuto-tsunami/'],
        tools: ['Claude Design', 'Claude Code', 'SEO + GEO', 'Branding', 'Copywriting'] }
    ],
    writingTitle: 'Writing', expTitle: 'Experience',
    writingIntro: 'notes on product, GTM and applied AI, mostly written while figuring things out. full posts live on LinkedIn for now, and comments (and pushback) are welcome there.',
    skillsTitle: 'Skills & education', skillsIntro: 'the keyword list, for humans and ATS alike.',
    skills: [
      ['Product', 'Discovery and user interviews, PRDs, user stories, prototyping (Claude Design, Figma), prioritization, roadmapping, experiment design, pricing and packaging, unit economics'],
      ['Delivery', 'Sprint and release planning, UAT, release notes, change management, multi-country rollouts; Scrum, SAFe; Jira, Linear, Monday'],
      ['Go-to-market', 'ICPs and segmentation, positioning, launches, lead scoring, CRM architecture (Salesforce, Monday), paid media (Meta, Google, OpenAI Ads), SEO and GEO, outbound (Instantly), enrichment (Clay), Stripe, Aircall'],
      ['Analytics', 'PostHog, GA4, Hotjar, Search Console, Metabase, SQL'],
      ['Technical & AI', 'APIs and integrations, GitHub, CI/CD with GitHub and Netlify, Google Cloud, Python; LLM workflows, multi-step and voice agents, human-in-the-loop review, Claude Code, Claude Agent SDK + MCP, Activepieces'],
      ['Languages', 'Spanish (native), English (fluent)']
    ],
    education: [
      ['2022 – 2024', "Master's in Social Business", 'Universidad Autónoma de Baja California (scholarship)'],
      ['2009 – 2013', 'B.A. Marketing & Business Administration', 'CETYS Universidad'],
      ['2021', 'Business Innovation Program', 'CEDIM'],
      ['2020', 'Creative Leadership Journey', 'School of Change'],
      ['2016', 'CBAP™ preparation program (BABOK® Guide v2.0)', 'Accenture']
    ],
    bookIntro: "pick a slot that works for you. no pitch, just an honest conversation about what's possible.", openBooking: 'open booking page ↗', calTitle: 'Booking calendar',
    cvOpen: 'open in new tab ↗', cvViewer: 'CV preview', cvEmail: 'send by email', cvPage: 'CV, page', cvOf: 'of',
    cvMailSubject: 'CV — Paulina Bojórquez', cvMailBody: "Paulina Bojórquez's CV (Product, GTM & Business Operations):"
  },
  es: {
    htmlLang: 'es', other: 'en',
    title: 'Paulina Bojórquez — Producto, GTM y operaciones de negocio',
    description: 'Paulina Bojórquez: 14 años en B2B conectando negocio, clientes y entrega técnica. Producto, GTM y operaciones, con IA aplicada. Remoto desde Ensenada, México.',
    contact: 'escríbeme', book: 'agenda conmigo', bookTitle: 'Agenda conmigo', download: 'descargar CV',
    nav: { about: 'sobre mí', impact: 'impacto', experience: 'experiencia', portfolio: 'portafolio', building: 'en curso', writing: 'escritos', skills: 'skills', book: 'agenda', cv: 'cv.pdf', snake: 'snake.exe' },
    files: { about: 'sobre-mi.txt', impact: 'impacto/', experience: 'experiencia/', portfolio: 'portafolio/', building: 'en-curso/', writing: 'escritos/', skills: 'skills-y-educacion.txt', book: 'agenda.ics', cv: 'cv.pdf', snake: 'snake.exe' },
    snake: { board: 'Juego de la viborita. Flechas o WASD para moverte, espacio para pausar, Enter para empezar.', move: '↑↓←→ / WASD  MOVER', pauseKey: 'ESPACIO  PAUSA', extraKeys: 'M  MÚSICA · F  COMPLETA', music: 'Música y efectos de sonido', full: 'Pantalla completa', nameLabel: 'TU APODO', save: 'GUARDAR', skip: 'SALTAR', errEmpty: 'ESCRIBE UN APODO', errBlocked: 'PRUEBA OTRO', errSave: 'NO SE PUDO GUARDAR', offline: 'RANKING NO DISPONIBLE', empty: 'AÚN NO HAY RÉCORDS', help: 'flechas / WASD para moverte · espacio para pausar', up: 'Arriba', down: 'Abajo', left: 'Izquierda', right: 'Derecha' },
    hint: 'haz clic en un ícono para abrirlo.', close: 'Cerrar ventana', replay: 'Repetir la carga de la foto', loading: 'cargando paulina.jpg…',
    hi: 'hola, soy Paulina.',
    headline: 'Producto, GTM y operaciones · B2B SaaS · IA aplicada',
    bio1: '14 años en B2B conectando negocio, clientes y entrega técnica. fui consultora en Accenture, NEORIS y Deloitte, después operadora en una startup fintech B2B, y hoy soy cofundadora de Lindero.',
    bio2: 'mi regla es primero diagnóstico, después ejecución. busco el problema de fondo en el producto o en el sistema de revenue antes de tocar la solución (casi siempre está escondido en datos en los que nadie confía), y cuando las prioridades no están claras empiezo por lo que tiene línea base y un resultado medible. no es fancy, pero funciona.',
    bio3: 'si eso es lo que tu equipo necesita, platiquemos con honestidad sobre lo que es posible.',
    open: 'abierta a roles remotos de producto, GTM y operaciones', where: 'Remoto · Ensenada, MX (PT)',
    impactTitle: 'Impacto seleccionado', impactIntro: 'números que puedo sostener, y dónde pasaron.',
    impact: [
      ['2.8x', 'Pipeline en dos meses', 'Primero arreglé la atribución y los datos del CRM; luego 30+ experimentos de ICP y mensaje con criterios de escalar o pivotear. Pipeline calificado: MXN 600K → 1.7M en MRR potencial.', 'Moffin'],
      ['~100%', 'Propuestas el mismo día del demo', 'Modelo de precios modular, y con Claude Code y el equipo de ventas, un cotizador y un agente de propuestas. Antes tardaban hasta dos semanas.', 'Moffin'],
      ['LATAM', 'Rollout de Salesforce en Latinoamérica (Abbott, Deloitte)', 'Líder frente al cliente del rollout de Salesforce para la fuerza de ventas de Abbott en Latinoamérica, con equipo en Asia, LATAM y EE. UU.; programa train-the-trainer.', 'Deloitte'],
      ['2x', 'MRR en las cuentas más grandes', 'Cartera de ~50 cuentas, 3 enterprise; las dos más grandes duplicaron su MRR y una implementación se volvió funcionalidad core.', 'Moffin'],
      ['3x', 'Volumen por analista', 'Automatización y herramientas de IA para procesar el triple de solicitudes.', 'Moffin'],
      ['0 → 30+', 'Clientes en una línea nueva', 'Go-to-market y operación nacional desde cero; ventas duplicadas.', 'Alto Golfo Seafoods']
    ],
    expIntro: 'Consultoría → operación → fundadora.',
    experience: [
      ['2026 – hoy', 'Cofundadora', startup.es, 'Plataforma agéntica para agentes inmobiliarios independientes en México.'],
      ['2025 – 2026', 'Sr Business Analyst → Implementation Lead → Growth Lead', 'Moffin', 'Fintech B2B. Tres roles en 18 meses; equipos de hasta 8 personas.', 'Pipeline calificado 2.8x en dos meses (MXN 600K → 1.7M en MRR potencial); las dos cuentas más grandes duplicaron su MRR; ~100% de las propuestas salen el mismo día del demo.'],
      ['2022 – 2025', 'Consultora y operadora independiente', 'Ensenada', 'Alto Golfo Seafoods, asesoría de GTM, profesora de Retail Marketing en CETYS, maestría en Negocios Sociales.', 'Alto Golfo Seafoods: línea de negocio nueva de cero a 30+ clientes; ventas duplicadas.'],
      ['2019 – 2021', 'Senior Consultant', 'Deloitte', 'Product Owner proxy en programas de SAP Commerce y Salesforce para AT&T, Telcel y Abbott.', 'Líder frente al cliente del rollout de Salesforce para la fuerza de ventas de Abbott en Latinoamérica; equipo de 20+ personas en Asia, LATAM y EE. UU.; programa train-the-trainer.'],
      ['2018 – 2019', 'Innovation Consultant', 'NEORIS', 'Consultoría de innovación y diseño de soluciones de comercio B2B.', 'Llevé un producto nuevo de e-commerce de la idea al lanzamiento en el hub de innovación de CEMEX.'],
      ['2015 – 2018', 'Enterprise Technology Analyst', 'Accenture', 'Requerimientos, pruebas y entrega en programas enterprise.', 'Enlace entre negocio e ingeniería para McKesson; entrega ágil del lanzamiento de e-commerce de Soriana.']
    ],
    buildingTitle: 'Lo que estoy construyendo', buildingIntro: 'proyectos, contados como lo que son.',
    building: [
      ['en vivo', startup.es, 'IA para prospección, perfilamiento de clientes, gestión de propiedades, citas y seguimiento. En vivo en lindero.ai.'],
      ['prototipo', 'Cotizador + agente de propuestas', 'Hechos con Claude Code junto al equipo de ventas.'],
      ['en producción en Moffin', 'Agentes de IA con revisión humana', 'Agentes de voz para calificación outbound, análisis de llamadas con LLM, agentes de análisis de pauta.'],
      ['en vivo', 'paulinabojorquez.com', 'Este sitio, en GitHub + Netlify.']
    ],
    portfolioTitle: 'Portafolio', portfolioIntro: 'cosas que están en vivo, para que les des clic y juzgues tú.', visit: 'visitar ↗', openSite: 'Abrir {host} en otra pestaña', shotOf: 'Captura de {host}',
    projects: [
      { host: 'github.com/paulina-a11y/jobsy-daisy', url: 'https://github.com/paulina-a11y/jobsy-daisy', img: '/img/portfolio/jobsy-daisy.webp', when: '2026', badge: 'Código abierto',
        what: 'Copiloto de IA gratuito para buscar trabajo, dentro de Claude · para levantarse después de un despido', role: 'Creadora · Producto, diseño y código',
        did: ['Lo construí desde mi propia búsqueda de trabajo: cada módulo viene de algo que funcionó y cada regla de una corrección en el camino.', 'Primero la estrategia de carrera; luego CV, tracker, práctica de entrevistas con respuestas por voz calificadas, debriefs y ofertas. Nunca inventa un dato ni envía un mensaje.', 'Empaquetado como skill de Claude y plugin de Claude Code, con una daisy pixel diseñada en Claude Design. Código abierto con licencia MIT.'],
        essay: ['My AI career copilot doesn\'t go easy on me', 'El post de LinkedIn con el que la lancé', 'https://www.linkedin.com/feed/update/urn:li:share:7537241364175155201'],
        tools: ['Claude', 'Claude Code', 'Claude Design', 'Agent Skills', 'GitHub'] },
      { host: 'lindero.ai', url: 'https://lindero.ai', img: '/img/portfolio/lindero.webp', when: '2026 – hoy', badge: 'En vivo',
        what: 'IA para asesores inmobiliarios independientes en México', role: 'Cofundadora · Go-to-market, creativo y web',
        did: ['Llevo el go-to-market: posicionamiento, estrategia de prospección en Muse y el registro de cada interacción con prospectos en HubSpot.', 'Dirección creativa y todos los textos del sitio.', 'Construí el sitio: diseñado en Claude Design, ilustraciones con OpenAI, código con Claude Code, publicado con GitHub + Vercel.'],
        tools: ['Claude Design', 'Claude Code', 'OpenAI', 'Vercel', 'HubSpot', 'Muse'] },
      { host: 'altogolfo.com', url: 'https://www.altogolfo.com', img: '/img/portfolio/altogolfo.webp', when: '2021 – hoy', badge: 'Sitio relanzado en 2026',
        what: 'Empresa familiar de mariscos desde 1987 · almeja Chione silvestre del Alto Golfo de California', role: 'Cocreadora · Marca, comercial y web',
        metric: ['0 → 30+', 'clientes en una nueva línea de negocio · ventas al doble'],
        did: ['Registré la marca Alto Golfo en 2021 y dirigí el rebranding de Mariscos Meza con Salt & Pepper, un estudio de Ensenada.', 'Abrí una nueva línea de negocio de cero a más de 30 clientes y duplicamos las ventas.', 'Relancé el sitio: diseñado en Claude Design, construido con Claude Code, optimizado para buscadores y agentes de IA. Todos los textos son míos.', 'Dirigí la fotografía y el video con Irazoki Virgen Martínez.'],
        essay: ['Un diminuto tsunami', 'Un texto que inspiró este proyecto, publicado originalmente en El Septentrión', 'https://www.altogolfo.com/blog/un-diminuto-tsunami/'],
        tools: ['Claude Design', 'Claude Code', 'SEO + GEO', 'Branding', 'Copywriting'] }
    ],
    writingTitle: 'Escritos', expTitle: 'Experiencia',
    writingIntro: 'notas de producto, GTM e IA aplicada, casi siempre escritas mientras lo voy entendiendo. por ahora los posts completos viven en LinkedIn, y ahí se valen comentarios (y desacuerdos).',
    skillsTitle: 'Skills y educación', skillsIntro: 'la lista de palabras clave, para humanos y para ATS.',
    skills: [
      ['Producto', 'Discovery y entrevistas con usuarios, PRDs, historias de usuario, prototipos (Claude Design, Figma), priorización, roadmap, diseño de experimentos, pricing y empaquetado, unit economics'],
      ['Entrega', 'Planeación de sprints y releases, UAT, release notes, gestión del cambio, rollouts multipaís; Scrum, SAFe; Jira, Linear, Monday'],
      ['Go-to-market', 'ICPs y segmentación, posicionamiento, lanzamientos, lead scoring, arquitectura de CRM (Salesforce, Monday), pauta (Meta, Google, OpenAI Ads), SEO y GEO, outbound (Instantly), enriquecimiento (Clay), Stripe, Aircall'],
      ['Analítica', 'PostHog, GA4, Hotjar, Search Console, Metabase, SQL'],
      ['Técnico e IA', 'APIs e integraciones, GitHub, CI/CD con GitHub y Netlify, Google Cloud, Python; flujos con LLM, agentes multipaso y de voz, revisión humana, Claude Code, Claude Agent SDK + MCP, Activepieces'],
      ['Idiomas', 'Español (nativo), inglés (fluido)']
    ],
    education: [
      ['2022 – 2024', 'Maestría en Negocios Sociales', 'Universidad Autónoma de Baja California (beca)'],
      ['2009 – 2013', 'Lic. en Mercadotecnia y Administración de Empresas', 'CETYS Universidad'],
      ['2021', 'Business Innovation Program', 'CEDIM'],
      ['2020', 'Creative Leadership Journey', 'School of Change'],
      ['2016', 'Programa de preparación CBAP™ (BABOK® Guide v2.0)', 'Accenture']
    ],
    bookIntro: 'escoge el horario que te acomode. sin pitch, solo una plática honesta sobre lo que es posible.', openBooking: 'abrir agenda ↗', calTitle: 'Agenda de citas',
    cvOpen: 'abrir en otra pestaña ↗', cvViewer: 'Vista previa del CV', cvEmail: 'enviar por correo', cvPage: 'CV, página', cvOf: 'de',
    cvMailSubject: 'CV — Paulina Bojórquez', cvMailBody: 'CV de Paulina Bojórquez (Producto, GTM y operaciones):'
  }
};

const ICONS = {
  portfolio: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ip1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7FD8C6"/><stop offset="1" stop-color="#2F9483"/></linearGradient></defs><ellipse cx="26" cy="48" rx="18" ry="2.6" fill="#000" opacity="0.18"/><path d="M5 14c0-2 1.5-3.5 3.5-3.5h11l3.5 4h20.5c2 0 3.5 1.5 3.5 3.5V41c0 2-1.5 3.5-3.5 3.5h-35C6.5 44.5 5 43 5 41z" fill="url(#ip1)" stroke="#2A2522"/><rect x="12" y="19" width="28" height="20" rx="2" fill="#FFF" stroke="#2A2522"/><rect x="12" y="19" width="28" height="5" rx="2" fill="#E4E1DA" stroke="#2A2522"/><circle cx="15.5" cy="21.5" r="1" fill="#FF7A5C"/><circle cx="18.5" cy="21.5" r="1" fill="#D7F26B"/><circle cx="21.5" cy="21.5" r="1" fill="#5FBFB5"/><rect x="15" y="27" width="10" height="9" fill="#5FBFB5"/><rect x="27" y="27" width="10" height="2" fill="#2A2522"/><rect x="27" y="31" width="8" height="2" fill="#B9BDB3"/><rect x="27" y="35" width="9" height="1.5" fill="#B9BDB3"/></svg>`,
  snake: `<svg viewBox="0 0 52 52" aria-hidden="true"><ellipse cx="26" cy="48" rx="18" ry="2.6" fill="#000" opacity="0.18"/><rect x="7" y="6" width="38" height="38" rx="6" fill="#17181C" stroke="#2A2522"/><g fill="#5FBFB5"><rect x="13" y="30" width="5" height="5"/><rect x="18" y="30" width="5" height="5"/><rect x="23" y="30" width="5" height="5"/><rect x="23" y="25" width="5" height="5"/><rect x="23" y="20" width="5" height="5"/><rect x="28" y="20" width="5" height="5"/></g><rect x="33" y="20" width="5" height="5" fill="#EEF0EA"/><rect x="34" y="12" width="4" height="4" fill="#FF7A5C"/></svg>`,
  about: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><radialGradient id="ia1" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stop-color="#FFE9D2"/><stop offset="1" stop-color="#E0A07A"/></radialGradient><radialGradient id="ia2" cx="0.35" cy="0.25" r="0.9"><stop offset="0" stop-color="#7FE0CF"/><stop offset="1" stop-color="#1F6F6B"/></radialGradient><linearGradient id="ia3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A65A2E"/><stop offset="1" stop-color="#5A2A14"/></linearGradient></defs><ellipse cx="26" cy="48" rx="17" ry="2.8" fill="#000" opacity="0.18"/><path d="M14 21c0-8 5-13 12-13s12 5 12 13c0 6 2 9 3 13-3 1-6 0-7-3l-1-7H20l-1 7c-1 3-4 4-7 3 1-4 2-7 2-13z" fill="url(#ia3)" stroke="#2A2522" stroke-width="0.9" stroke-linejoin="round"/><path d="M11 46c0-9 6-15 15-15s15 6 15 15z" fill="url(#ia2)" stroke="#2A2522" stroke-width="1" stroke-linejoin="round"/><path d="M16 38c2-3 5-4.5 8-5" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/><circle cx="26" cy="21" r="9" fill="url(#ia1)" stroke="#2A2522" stroke-width="0.9"/><path d="M17 19c1-6 5-9 9-9s8 3 9 9c-3-3-6-4.5-9-4.5S20 16 17 19z" fill="url(#ia3)" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><ellipse cx="22.5" cy="17" rx="2.6" ry="1.6" fill="#FFF" opacity="0.55"/></svg>`,
  impact: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ib1" x1="0" x2="1"><stop offset="0" stop-color="#7FD8C6"/><stop offset="1" stop-color="#2F9483"/></linearGradient><linearGradient id="ib2" x1="0" x2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#D9A21E"/></linearGradient><linearGradient id="ib3" x1="0" x2="1"><stop offset="0" stop-color="#FF8E73"/><stop offset="1" stop-color="#C23A22"/></linearGradient></defs><ellipse cx="27" cy="46.5" rx="20" ry="3" fill="#000" opacity="0.18"/><path d="M6 44h38" stroke="#2A2522" stroke-width="1.2"/><rect x="10" y="28" width="8" height="16" fill="url(#ib1)" stroke="#2A2522" stroke-width="0.8"/><path d="M10 28l4-3h8l-4 3z" fill="#B8F0E4" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><path d="M18 28l4-3v16l-4 3z" fill="#1F6A5E" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><rect x="21" y="20" width="8" height="24" fill="url(#ib2)" stroke="#2A2522" stroke-width="0.8"/><path d="M21 20l4-3h8l-4 3z" fill="#FFF1C2" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><path d="M29 20l4-3v24l-4 3z" fill="#A87A10" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><rect x="32" y="11" width="8" height="33" fill="url(#ib3)" stroke="#2A2522" stroke-width="0.8"/><path d="M32 11l4-3h8l-4 3z" fill="#FFC4B5" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><path d="M40 11l4-3v33l-4 3z" fill="#8E2614" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/></svg>`,
  experience: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ic1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A52"/><stop offset="1" stop-color="#7A4620"/></linearGradient><linearGradient id="ic2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0A8"/><stop offset="1" stop-color="#C99A1C"/></linearGradient></defs><ellipse cx="26" cy="47" rx="21" ry="3" fill="#000" opacity="0.18"/><path d="M19 16v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" fill="none" stroke="#2A2522" stroke-width="3"/><path d="M19 16v-4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4" fill="none" stroke="#8A5530" stroke-width="1.6"/><rect x="5" y="16" width="42" height="28" rx="4" fill="url(#ic1)" stroke="#2A2522"/><path d="M7 19h38" stroke="#E7B788" stroke-width="1.2" stroke-linecap="round" opacity="0.8"/><path d="M5 28h42" stroke="#5A3214" stroke-width="1.2"/><rect x="22" y="25" width="8" height="7" rx="1" fill="url(#ic2)" stroke="#2A2522" stroke-width="0.8"/></svg>`,
  building: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="id1" x1="0" x2="1"><stop offset="0" stop-color="#E9F6FF"/><stop offset="1" stop-color="#A9C9DE"/></linearGradient><linearGradient id="id2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9BEA6B"/><stop offset="1" stop-color="#2E8F2A"/></linearGradient></defs><ellipse cx="26" cy="47.5" rx="17" ry="2.6" fill="#000" opacity="0.18"/><path d="M21 9v12L9 41a3.5 3.5 0 0 0 3 5h28a3.5 3.5 0 0 0 3-5L31 21V9z" fill="url(#id1)" stroke="#2A2522" stroke-linejoin="round"/><path d="M15.5 31h21L43 41a3.5 3.5 0 0 1-3 5H12a3.5 3.5 0 0 1-3-5z" fill="url(#id2)" stroke="#2A2522" stroke-width="0.8" stroke-linejoin="round"/><rect x="19" y="5" width="14" height="5" rx="1.5" fill="#B07A45" stroke="#2A2522" stroke-width="0.8"/><path d="M24 13v8l-6 11" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" opacity="0.85"/><circle cx="27" cy="38" r="2.2" fill="#D9FFC2"/><circle cx="33" cy="35" r="1.4" fill="#D9FFC2"/><circle cx="22" cy="41" r="1.2" fill="#D9FFC2"/></svg>`,
  writing: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ie1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE38C"/><stop offset="1" stop-color="#E0A52A"/></linearGradient></defs><ellipse cx="26" cy="47" rx="22" ry="3" fill="#000" opacity="0.18"/><path d="M4 12h15l4 4h25v28H4z" fill="#C98F1E" stroke="#2A2522" stroke-linejoin="round"/><rect x="10" y="9" width="28" height="22" fill="#FFF" stroke="#2A2522" stroke-width="0.8" transform="rotate(-4 24 20)"/><path d="M14 15h18M14 19h20M14 23h14" stroke="#7A8794" stroke-width="1.2" stroke-linecap="round" transform="rotate(-4 24 20)"/><path d="M3 22h46l-3 22H6z" fill="url(#ie1)" stroke="#2A2522" stroke-linejoin="round"/><path d="M5 24.5h42" stroke="#FFF6CF" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  skills: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ij1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A5C"/><stop offset="1" stop-color="#B32E1E"/></linearGradient><linearGradient id="ij2" x1="0" x2="1"><stop offset="0" stop-color="#F4F4F4"/><stop offset="1" stop-color="#8A8A8A"/></linearGradient></defs><ellipse cx="26" cy="47.5" rx="21" ry="2.8" fill="#000" opacity="0.18"/><path d="M19 18v-5h14v5" fill="none" stroke="#2A2522" stroke-width="3"/><path d="M19 18v-5h14v5" fill="none" stroke="url(#ij2)" stroke-width="1.6"/><rect x="5" y="18" width="42" height="26" rx="3" fill="url(#ij1)" stroke="#2A2522"/><path d="M7 21h38" stroke="#FFB4A3" stroke-width="1.2" stroke-linecap="round"/><path d="M5 29h42" stroke="#7E1D11" stroke-width="1.2"/><rect x="21" y="26" width="10" height="6" rx="1" fill="url(#ij2)" stroke="#2A2522" stroke-width="0.8"/></svg>`,
  book: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="if1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF"/><stop offset="1" stop-color="#D9D6CF"/></linearGradient><linearGradient id="if2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A5C"/><stop offset="1" stop-color="#B32E1E"/></linearGradient><linearGradient id="if3" x1="0" x2="1"><stop offset="0" stop-color="#F4F4F4"/><stop offset="1" stop-color="#8A8A8A"/></linearGradient></defs><ellipse cx="26" cy="47.5" rx="20" ry="2.8" fill="#000" opacity="0.18"/><rect x="7" y="10" width="38" height="35" rx="3" fill="url(#if1)" stroke="#2A2522"/><path d="M7 13a3 3 0 0 1 3-3h32a3 3 0 0 1 3 3v7H7z" fill="url(#if2)" stroke="#2A2522"/><rect x="15" y="6" width="4" height="9" rx="2" fill="url(#if3)" stroke="#2A2522" stroke-width="0.8"/><rect x="33" y="6" width="4" height="9" rx="2" fill="url(#if3)" stroke="#2A2522" stroke-width="0.8"/><text x="26" y="39" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="600" font-size="17" fill="#2A2522">27</text></svg>`,
  cv: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ig1" x1="0" x2="1"><stop offset="0" stop-color="#FFF"/><stop offset="1" stop-color="#DCDAD4"/></linearGradient><linearGradient id="ig2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF6B57"/><stop offset="1" stop-color="#B8241A"/></linearGradient></defs><ellipse cx="27" cy="48" rx="16" ry="2.6" fill="#000" opacity="0.18"/><path d="M12 4h20l10 10v32H12z" fill="url(#ig1)" stroke="#2A2522" stroke-linejoin="round"/><path d="M32 4v10h10z" fill="#BDBAB2" stroke="#2A2522" stroke-linejoin="round"/><path d="M17 18h12M17 22h18M17 26h16" stroke="#8A949E" stroke-width="1.2" stroke-linecap="round"/><rect x="8" y="31" width="30" height="11" rx="2" fill="url(#ig2)" stroke="#2A2522" stroke-width="0.8"/><text x="23" y="39.5" text-anchor="middle" font-family="monospace" font-weight="600" font-size="8" fill="#FFF">PDF</text></svg>`,
  github: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ik1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A4F57"/><stop offset="1" stop-color="#16181C"/></linearGradient></defs><ellipse cx="26" cy="48" rx="18" ry="2.6" fill="#000" opacity="0.18"/><rect x="7" y="6" width="38" height="38" rx="8" fill="url(#ik1)" stroke="#2A2522"/><path d="M11 16c0-5 4-7 8-7h14c4 0 8 2 8 7-6 3-24 3-30 0z" fill="#FFF" opacity="0.2"/><text x="26" y="34" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-weight="600" font-size="14" fill="#D7F26B">&lt;/&gt;</text></svg>`,
  linkedin: `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="ih1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4FA3E6"/><stop offset="1" stop-color="#0A4F94"/></linearGradient></defs><ellipse cx="26" cy="48" rx="18" ry="2.6" fill="#000" opacity="0.18"/><rect x="7" y="6" width="38" height="38" rx="8" fill="url(#ih1)" stroke="#2A2522"/><path d="M11 16c0-5 4-7 8-7h14c4 0 8 2 8 7-6 3-24 3-30 0z" fill="#FFF" opacity="0.35"/><text x="26" y="37" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="22" fill="#FFF">in</text></svg>`
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CLOSE = `<span class="bevel"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.8"/></svg></span>`;

function win(id, t, body) {
  return `<section class="window" id="${id}" aria-labelledby="${id}-t">
  <div class="titlebar"><h2 id="${id}-t" tabindex="-1">${esc(t.files[id])}</h2><button class="close" type="button" aria-label="${esc(t.close)}">${CLOSE}</button></div>
  <div class="body">${body}</div>
</section>`;
}

function page(lang) {
  const t = T[lang];
  const url = `${SITE}/${lang}/`;
  const cvMail = `mailto:?subject=${encodeURIComponent(t.cvMailSubject)}&body=${encodeURIComponent(`${t.cvMailBody}\n${SITE}${CV_URL}`)}`;
  const ogAlt = lang === 'en' ? 'Paulina Bojórquez — Product, GTM & Business Operations. paulinabojorquez.com' : 'Paulina Bojórquez — Producto, GTM y operaciones de negocio. paulinabojorquez.com';
  const iconOrder = ['about', 'impact', 'experience', 'portfolio', 'building', 'writing', 'skills', 'book', 'cv'];
  const person = {
    '@context': 'https://schema.org', '@type': 'Person', name: 'Paulina Bojórquez', url: SITE,
    image: `${SITE}/img/paulina-lofi.png`, jobTitle: 'Product, GTM & Business Operations',
    address: { '@type': 'PostalAddress', addressLocality: 'Ensenada', addressRegion: 'Baja California', addressCountry: 'MX' },
    alumniOf: ['CETYS Universidad', 'Universidad Autónoma de Baja California'],
    knowsLanguage: ['es', 'en'], sameAs: [LINKEDIN, GITHUB]
  };

  return `<!doctype html>
<html lang="${t.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>
// hide inactive windows from first paint; if app.js never arrives, fall back to showing everything
document.documentElement.classList.add('js');
setTimeout(function () { var c = document.documentElement.classList; if (!c.contains('ready')) c.remove('js'); }, 3000);
</script>
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="es" href="${SITE}/es/">
<link rel="alternate" hreflang="x-default" href="${SITE}/en/">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${url}">
<meta property="og:site_name" content="Paulina Bojórquez">
<meta property="og:image" content="${SITE}/img/og.png?v=3">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'es_MX'}">
<meta property="og:locale:alternate" content="${lang === 'en' ? 'es_MX' : 'en_US'}">
<meta property="profile:first_name" content="Paulina">
<meta property="profile:last_name" content="Bojórquez">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.title)}">
<meta name="twitter:description" content="${esc(t.description)}">
<meta name="twitter:image" content="${SITE}/img/og.png?v=3">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify(person)}</script>
</head>
<body>
<header class="top">
  <a class="brand" href="/${lang}/">paulinabojorquez.com</a>
  <div class="actions">
    <nav class="lang" aria-label="Language">
      <a href="/en/" hreflang="en" lang="en" aria-current="${lang === 'en'}">EN</a>
      <a href="/es/" hreflang="es" lang="es" aria-current="${lang === 'es'}">ES</a>
    </nav>
    <a class="pill" href="mailto:${EMAIL}">${esc(t.contact)}</a>
  </div>
</header>
<main>
  <nav class="icons" aria-label="Desktop">
${iconOrder.map((id) => `    <a class="icon" href="#${id}" data-open="${id}">${ICONS[id]}<span>${esc(t.nav[id])}</span></a>`).join('\n')}
    <a class="icon" href="${LINKEDIN}" target="_blank" rel="noopener">${ICONS.linkedin}<span>LinkedIn ↗</span></a>
    <a class="icon" href="${GITHUB}" target="_blank" rel="noopener">${ICONS.github}<span>GitHub ↗</span></a>
    <a class="icon" href="#snake" data-open="snake">${ICONS.snake}<span>${esc(t.nav.snake)}</span></a>
  </nav>
  <div class="stage">
    <p class="hint" hidden>${esc(t.hint)}</p>
${win('about', t, `<div class="about">
    <figure class="photo">
      <button id="replay" type="button" aria-label="${esc(t.replay)}"><img id="photo" class="bevel" src="/img/paulina-lofi.png" alt="Paulina Bojórquez" width="168" height="168"></button>
      <div class="progress" aria-hidden="true"><div></div></div>
      <figcaption id="photo-caption" data-loading="${esc(t.loading)}">paulina.jpg</figcaption>
    </figure>
    <div class="intro">
      <h1>${esc(t.hi)}</h1>
      <p class="headline">${esc(t.headline)}</p>
      <p>${esc(t.bio1)}</p>
      <p class="soft">${esc(t.bio2)}</p>
      <p class="soft">${esc(t.bio3)}</p>
      <span class="open">${esc(t.open)}</span>
      <span class="where">${esc(t.where)}</span>
      <div class="buttons">
        <a class="btn primary" href="mailto:${EMAIL}">${esc(t.contact)}</a>
        <a class="btn" href="${CV_URL}" download>${esc(t.download)}</a>
        <a class="btn" href="#book" data-open="book">${esc(t.book)}</a>
      </div>
    </div>
  </div>`)}
${win('impact', t, `<h3 class="title">${esc(t.impactTitle)}</h3><p class="lede">${esc(t.impactIntro)}</p>
  <div class="cards">${t.impact.map(([m, h, p, w]) => `<article class="card"><span class="metric">${esc(m)}</span><h4>${esc(h)}</h4><p>${esc(p)}</p><span class="where">${esc(w)}</span></article>`).join('')}</div>`)}
${win('experience', t, `<h3 class="title">${esc(t.expTitle)}</h3><p class="lede">${esc(t.expIntro)}</p>
  <ol class="rows">${t.experience.map(([y, r, o, d, out]) => `<li><span class="when">${esc(y)}</span><span class="what"><strong>${esc(r)} <span class="org">· ${esc(o)}</span></strong><span class="desc">${esc(d)}</span>${out ? `<span class="outcome">${esc(out)}</span>` : ''}</span></li>`).join('')}</ol>`)}
${win('portfolio', t, `<h3 class="title">${esc(t.portfolioTitle)}</h3><p class="lede">${esc(t.portfolioIntro)}</p>
  <div class="projects">${t.projects.map((p) => `<article class="project">
    <div class="project-side">
      <a class="shot" href="${p.url}" target="_blank" rel="noopener" aria-label="${esc(t.openSite.replace('{host}', p.host))}"><span class="shot-bar" aria-hidden="true"><i></i><i></i><i></i><span>${esc(p.host)}</span><b>${esc(t.visit)}</b></span><img src="${p.img}" alt="${esc(t.shotOf.replace('{host}', p.host))}" width="1120" height="700" loading="lazy"></a>
      <span class="open">${esc(p.badge)}</span>
      ${p.metric ? `<p class="project-metric"><span class="metric">${esc(p.metric[0])}</span> ${esc(p.metric[1])}</p>` : ''}
    </div>
    <div class="project-main">
      <div class="project-head"><h4><a href="${p.url}" target="_blank" rel="noopener">${esc(p.host)}</a></h4><span class="when">${esc(p.when)}</span></div>
      <p class="project-what">${esc(p.what)}</p>
      <p class="headline">${esc(p.role)}</p>
      <ul class="project-did">${p.did.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      ${p.essay ? `<a class="essay" href="${p.essay[2]}" target="_blank" rel="noopener"><strong>“${esc(p.essay[0])}” ↗</strong><span>${esc(p.essay[1])}</span></a>` : ''}
      <div class="chips">${p.tools.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</div>
    </div>
  </article>`).join('')}</div>`)}
${win('building', t, `<h3 class="title">${esc(t.buildingTitle)}</h3><p class="lede">${esc(t.buildingIntro)}</p>
  <ul class="rows">${t.building.map(([s, n, d]) => `<li><span class="when">${esc(s)}</span><span class="what"><strong>${esc(n)}</strong><span class="desc">${esc(d)}</span></span></li>`).join('')}</ul>`)}
${win('writing', t, `<h3 class="title">${esc(t.writingTitle)}</h3><p class="lede">${esc(t.writingIntro)}</p>
  <ul class="rows">${posts.map((p) => `<li><span class="when">${p.date}</span><a class="what" href="${p.href}" target="_blank" rel="noopener" lang="${p.lang.toLowerCase()}">${esc(p.title)}</a><span class="tag">${p.lang}</span></li>`).join('')}</ul>`)}
${win('skills', t, `<h3 class="title">${esc(t.skillsTitle)}</h3><p class="lede">${esc(t.skillsIntro)}</p>
  <dl class="skills">${t.skills.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <ul class="rows" style="margin-top:24px">${t.education.map(([y, n, o]) => `<li><span class="when">${esc(y)}</span><span class="what"><strong>${esc(n)}</strong><span class="desc">${esc(o)}</span></span></li>`).join('')}</ul>`)}
${win('book', t, `<h3 class="title">${esc(t.bookTitle)}</h3><p class="lede">${esc(t.bookIntro)}</p>
  <iframe class="calendar" data-src="${BOOKING_EMBED}" title="${esc(t.calTitle)}"></iframe>
  <noscript><iframe class="calendar" src="${BOOKING_EMBED}" title="${esc(t.calTitle)}" loading="lazy"></iframe></noscript>
  <p class="wip"><a href="${BOOKING}" target="_blank" rel="noopener">${esc(t.openBooking)}</a></p>`)}
${win('cv', t, `<div class="toolbar">
    <a class="tool" href="${CV_URL}" download>⬇ ${esc(t.download)}</a>
    <a class="tool" href="${esc(cvMail)}">✉ ${esc(t.cvEmail)}</a>
    <a class="tool" href="${CV_URL}" target="_blank" rel="noopener">${esc(t.cvOpen)}</a>
  </div>
  <div class="viewer" tabindex="0" role="region" aria-label="${esc(t.cvViewer)}">${Array.from({ length: CV_PAGES }, (_, i) => `<img class="page" src="/cv/page-${i + 1}.webp" alt="${esc(`${t.cvPage} ${i + 1} ${t.cvOf} ${CV_PAGES}`)}" width="1224" height="1584" loading="lazy">`).join('')}</div>`)}
${win('snake', t, `<div class="snake" data-err-empty="${esc(t.snake.errEmpty)}" data-err-blocked="${esc(t.snake.errBlocked)}" data-err-save="${esc(t.snake.errSave)}" data-offline="${esc(t.snake.offline)}" data-empty="${esc(t.snake.empty)}">
    <div class="snake-score"><span>SCORE <b data-score>000</b></span><span>HI <b data-hi>000</b></span></div>
    <div class="snake-board" tabindex="0" role="application" aria-label="${esc(t.snake.board)}">
      <canvas width="320" height="320"></canvas>
      <div class="sx" data-screen="attract">
        <strong class="sx-title">SNAKE.EXE</strong>
        <span class="sx-go blink">▶ PRESS START</span>
        <span class="sx-small">${esc(t.snake.move)}</span>
        <span class="sx-small">${esc(t.snake.pauseKey)}</span>
        <span class="sx-small">${esc(t.snake.extraKeys)}</span>
        <span class="sx-hi">HI-SCORE <span data-hi>000</span> <span data-hi-name>---</span></span>
      </div>
      <div class="sx" data-screen="pause" hidden>
        <strong class="sx-title">PAUSED</strong>
        <span class="sx-go blink">▶ PRESS START TO RESUME</span>
      </div>
      <div class="sx" data-screen="over" hidden>
        <strong class="sx-title sx-red">GAME OVER</strong>
        <span>SCORE <span data-score>000</span></span>
        <span class="sx-go blink" data-ready hidden>▶ PRESS START</span>
      </div>
      <form class="sx" data-screen="enter" hidden>
        <strong class="sx-title sx-red">GAME OVER</strong>
        <span>SCORE <span data-score>000</span></span>
        <span class="sx-go">★ NEW HIGH SCORE · #<span data-rank>1</span></span>
        <label class="sx-small" for="snake-nick">${esc(t.snake.nameLabel)}</label>
        <input id="snake-nick" class="sx-nick" type="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false">
        <span class="sx-row sx-small"><span><span data-nick-len>0</span>/12</span><span data-nick-hint>A-Z 0-9 _ -</span></span>
        <span class="sx-row"><button class="arc arc-main" type="submit">${esc(t.snake.save)}</button><button class="arc" type="button" data-skip>${esc(t.snake.skip)}</button></span>
      </form>
      <div class="sx" data-screen="board" hidden>
        <strong class="sx-title sx-lime">HIGH SCORES</strong>
        <ol class="sx-list" data-list></ol>
        <span class="sx-go blink">▶ PRESS START</span>
      </div>
    </div>
    <div class="snake-pad">
      <button class="pad" type="button" data-dir="L" aria-label="${esc(t.snake.left)}">←</button><button class="pad" type="button" data-dir="U" aria-label="${esc(t.snake.up)}">↑</button><button class="pad" type="button" data-dir="D" aria-label="${esc(t.snake.down)}">↓</button><button class="pad" type="button" data-dir="R" aria-label="${esc(t.snake.right)}">→</button><button class="pad pad-start" type="button" data-start>START</button>
    </div>
    <div class="snake-toggles">
      <button class="pad pad-start" type="button" data-music aria-pressed="false" aria-label="${esc(t.snake.music)}">♪ MUSIC OFF</button><button class="pad pad-start" type="button" data-full aria-pressed="false" aria-label="${esc(t.snake.full)}">⛶ FULL SCREEN</button>
    </div>
    <p class="snake-help">${esc(t.snake.help)}</p>
  </div>`)}
  </div>
</main>
<footer>
  <nav aria-label="Contact"><a href="mailto:${EMAIL}">email</a><a href="${LINKEDIN}" target="_blank" rel="noopener">linkedin</a><a href="${GITHUB}" target="_blank" rel="noopener">github</a><a href="/${t.other}/" hreflang="${t.other}">${t.other === 'es' ? 'Español' : 'English'}</a></nav>
</footer>
<script src="/track.js"></script>
<script src="/snake-audio.js"></script>
<script src="/snake.js"></script>
<script src="/app.js"></script>
</body>
</html>
`;
}

// llms.txt (llmstxt.org): a plain-markdown summary for AI assistants and search crawlers, built
// from the same English content as the page so the two never drift apart.
function llms() {
  const t = T.en;
  const md = (x) => String(x).replace(/\s+/g, ' ').trim();
  return `# Paulina Bojórquez

> ${md(t.description)}

${md(t.bio1).replace(/^[^.]*\.\s*/, '')} ${md(t.bio2)} ${md(t.bio3)}

- Role: ${md(t.headline)}
- Status: ${md(t.open)}
- Location: ${md(t.where)}
- Site: ${SITE}/en/ (English), ${SITE}/es/ (Spanish)

## Contact

- [Email](mailto:${EMAIL})
- [Book a call](${BOOKING})
- [LinkedIn](${LINKEDIN})
- [GitHub](${GITHUB})
- [CV (PDF)](${SITE}${CV_URL})

## Selected impact

${t.impact.map(([m, h, p, w]) => `- ${md(m)}: ${md(h)}. ${md(p)} (${md(w)})`).join('\n')}

## Experience

${t.experience.map(([y, r, o, d, out]) => `- ${md(y)} · ${md(r)}, ${md(o)}. ${md(d)}${out ? ' ' + md(out) : ''}`).join('\n')}

## What I'm building

${t.building.map(([st, n, d]) => `- ${md(n)} (${md(st)}): ${md(d)}`).join('\n')}

## Portfolio

${t.projects.map((p) => `- [${md(p.host)}](${p.url}) (${md(p.when)}, ${md(p.badge)}): ${md(p.what)}. ${md(p.role)}.${p.metric ? ' ' + md(p.metric.join(': ')) + '.' : ''} ${p.did.map(md).join(' ')}`).join('\n')}

## Skills

${t.skills.map(([k, v]) => `- ${md(k)}: ${md(v)}`).join('\n')}

## Education

${t.education.map(([y, n, o]) => `- ${md(y)} · ${md(n)}, ${md(o)}`).join('\n')}

## Writing

${posts.map((p) => `- [${md(p.title)}](${p.href}) (${p.date}, ${p.lang})`).join('\n')}

## Optional

- [snake.exe](${SITE}/en/#snake): a small snake game on the site, with a global leaderboard
`;
}

rmSync('dist', { recursive: true, force: true });
cpSync('static', 'dist', { recursive: true });
for (const lang of ['en', 'es']) {
  mkdirSync(`dist/${lang}`, { recursive: true });
  writeFileSync(`dist/${lang}/index.html`, page(lang));
}
writeFileSync('dist/llms.txt', llms());
const today = new Date().toISOString().slice(0, 10);
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${['en', 'es'].map((l) => `  <url><loc>${SITE}/${l}/</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${SITE}/en/"/><xhtml:link rel="alternate" hreflang="es" href="${SITE}/es/"/></url>`).join('\n')}
</urlset>
`);
console.log('built dist/ (en, es)');
