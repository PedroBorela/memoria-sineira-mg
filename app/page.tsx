"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CloseIcon, SearchIcon } from "./icons";

type RecordItem = {
  id: number;
  title: string;
  place: string;
  city: "Ouro Preto" | "Mariana";
  kind: "Sino" | "Sineiro" | "Documento" | "Paisagem sonora";
  image: string;
  accent: string;
  description: string;
  meta: string;
  year: string;
};

const records: RecordItem[] = [
  {
    id: 1,
    title: "Bronze que atravessa gerações",
    place: "Basílica de Nossa Senhora do Pilar",
    city: "Ouro Preto",
    kind: "Sino",
    image: "/photos/field-01.webp",
    accent: "#b85f3c",
    description:
      "A materialidade do sino — bronze, madeira, badalo e torre — sustenta uma linguagem sonora reconhecida pela comunidade.",
    meta: "Registro fotográfico · ficha do bem",
    year: "Acervo piloto",
  },
  {
    id: 2,
    title: "Quem faz o metal vibrar",
    place: "Centro histórico",
    city: "Mariana",
    kind: "Sineiro",
    image: "/photos/field-08.webp",
    accent: "#315b4c",
    description:
      "Relatos de vida registram modos de aprender, ensinar e reconhecer cada toque — um saber transmitido pela prática.",
    meta: "História oral · memória",
    year: "Acervo piloto",
  },
  {
    id: 3,
    title: "Entre a torre e a cidade",
    place: "Igreja de São Francisco de Assis",
    city: "Ouro Preto",
    kind: "Paisagem sonora",
    image: "/photos/field-09.webp",
    accent: "#33495f",
    description:
      "O som percorre ruas e morros, anuncia o tempo religioso e participa da identidade acústica da cidade.",
    meta: "Áudio · mapa sonoro",
    year: "Acervo piloto",
  },
  {
    id: 4,
    title: "Registro e salvaguarda",
    place: "Dossiê do Toque dos Sinos",
    city: "Mariana",
    kind: "Documento",
    image: "/photos/field-04.webp",
    accent: "#8b6b32",
    description:
      "Documentos públicos ajudam a acompanhar as políticas de conservação e os efeitos do Registro realizado em 2009.",
    meta: "Fonte pública · pesquisa",
    year: "2009–2026",
  },
];

const filters = ["Todos", "Sino", "Sineiro", "Documento", "Paisagem sonora"];

type CityMap = {
  slug: string;
  name: string;
  ibge: string;
  index: string;
  tags: string;
};

const cityMaps: CityMap[] = [
  { slug: "ouro-preto", name: "Ouro Preto", ibge: "3146107", index: "01", tags: "memória · política · comunidade" },
  { slug: "mariana", name: "Mariana", ibge: "3140001", index: "02", tags: "tradição · salvaguarda · transmissão" },
];

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

const fieldPhotos = [
  { src: "/photos/field-01.webp", alt: "Campanário observado durante a pesquisa de campo", caption: "Campanário e sino" },
  { src: "/photos/field-02.webp", alt: "Casario histórico e igreja sob o céu azul", caption: "Arquitetura e paisagem" },
  { src: "/photos/field-03.webp", alt: "Igreja histórica registrada durante a pesquisa", caption: "Arquitetura religiosa" },
  { src: "/photos/field-04.webp", alt: "Tapete de celebração feito sobre a rua de pedra", caption: "Festa e comunidade" },
  { src: "/photos/field-05.webp", alt: "Cortejo atravessando o casario histórico", caption: "Rito e circulação" },
  { src: "/photos/field-06.webp", alt: "Edificação histórica com pequeno sino", caption: "Sino na paisagem" },
  { src: "/photos/field-07.webp", alt: "Rua histórica ocupada por participantes de uma celebração", caption: "Cidade em celebração" },
  { src: "/photos/field-08.webp", alt: "Procissão descendo uma escadaria histórica", caption: "Procissão e memória" },
  { src: "/photos/field-09.webp", alt: "Vista do casario e dos morros durante a festa", caption: "Paisagem cultural" },
  { src: "/photos/field-10.webp", alt: "Praça histórica decorada com bandeirolas", caption: "Território festivo" },
  { src: "/photos/field-11.webp", alt: "Fachada de igreja entre bandeirolas coloridas", caption: "Fé e patrimônio" },
  { src: "/photos/field-12.webp", alt: "Fachada histórica decorada para celebração", caption: "Marcas da celebração" },
];

export default function Home() {
  const [filter, setFilter] = useState("Todos");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<RecordItem | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [brokenMaps, setBrokenMaps] = useState<Record<string, boolean>>({});
  const modalRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Escape to close, focus kept inside the dialog and handed back to the card
  // that opened it, page frozen behind the backdrop.
  useEffect(() => {
    if (!selected) return;

    const trigger = triggerRef.current;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    // Compensate the vanishing scrollbar so the page behind does not shift.
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    modalRef.current?.querySelector<HTMLElement>(".close-button")?.focus();

    function onKeyDown(event: KeyboardEvent) {
      const modal = modalRef.current;

      if (event.key === "Escape") {
        setSelected(null);
        return;
      }
      if (event.key !== "Tab" || !modal) return;

      const focusable = [...modal.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !modal.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
      trigger?.focus();
    };
  }, [selected]);

  const visibleRecords = useMemo(() => {
    const normalized = query.toLocaleLowerCase("pt-BR");
    return records.filter((record) => {
      const matchesFilter = filter === "Todos" || record.kind === filter;
      const haystack = `${record.title} ${record.place} ${record.city} ${record.kind}`.toLocaleLowerCase("pt-BR");
      return matchesFilter && haystack.includes(normalized);
    });
  }, [filter, query]);

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Memória Sineira, início">
          <span className="brand-mark" aria-hidden="true">M</span>
          <span><strong>Memória Sineira</strong><small>Ouro Preto · Mariana</small></span>
        </a>
        <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu" aria-expanded={menuOpen} aria-controls="main-nav">
          <span></span><span></span>
        </button>
        <nav id="main-nav" className={menuOpen ? "open" : ""} aria-label="Navegação principal">
          <a href="#acervo" onClick={() => setMenuOpen(false)}>Acervo</a>
          <a href="#territorio" onClick={() => setMenuOpen(false)}>Território</a>
          <a href="#projeto" onClick={() => setMenuOpen(false)}>O projeto</a>
          <a className="nav-cta" href="#colabore" onClick={() => setMenuOpen(false)}>Compartilhe uma memória</a>
        </nav>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-image" role="img" aria-label="Sino histórico em uma torre"></div>
        <div className="hero-wash"></div>
        <div className="hero-copy">
          <p className="eyebrow">Repositório digital do patrimônio sineiro mineiro</p>
          <h1>O bronze guarda<br/><em>muitas vozes.</em></h1>
          <p className="hero-intro">Um memorial vivo dos sinos, dos toques e das pessoas que fazem esse patrimônio ressoar.</p>
          <div className="hero-actions">
            <a className="primary-button" href="#acervo">Explorar o acervo <span aria-hidden="true"><ArrowDownRight /></span></a>
            <a className="text-link" href="#projeto">Conheça a pesquisa <span aria-hidden="true"><ArrowRight /></span></a>
          </div>
        </div>
        <div className="hero-note"><span>01</span><p>Madeira, bronze,<br/>memória e som.</p></div>
      </section>

      <section className="manifesto" id="projeto">
        <p className="section-kicker">Um patrimônio uno</p>
        <div className="manifesto-grid">
          <h2>Entre o que se toca<br/>e o que nos toca.</h2>
          <div>
            <p className="large-copy">Não existe o toque sem o sino, nem o sino sem quem conhece sua linguagem.</p>
            <p>Este repositório aproxima a materialidade dos campanários às lembranças, gestos e saberes de sineiros, fiéis, pesquisadores e comunidades. Cada registro é uma porta de entrada para essa história conectada.</p>
          </div>
        </div>
        <div className="principles">
          <article><b>01</b><h3>Ver</h3><p>Sinos, torres, estruturas e marcas do tempo.</p></article>
          <article><b>02</b><h3>Ouvir</h3><p>Toques, relatos e paisagens sonoras das cidades.</p></article>
          <article><b>03</b><h3>Lembrar</h3><p>Experiências que conectam memória e identidade.</p></article>
        </div>
      </section>

      <section className="collection" id="acervo">
        <div className="collection-heading">
          <div><p className="section-kicker">Acervo em construção</p><h2>Registros que ressoam</h2></div>
          <label className="search-box">
            <span className="sr-only">Buscar no acervo</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por igreja, cidade ou tema" />
            <span aria-hidden="true"><SearchIcon /></span>
          </label>
        </div>
        <div className="filter-row" aria-label="Filtrar acervo">
          {filters.map((item) => <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        <div className="record-grid">
          {visibleRecords.map((record) => (
            <button className="record-card" key={record.id} onClick={(event) => { triggerRef.current = event.currentTarget; setSelected(record); }} aria-haspopup="dialog" style={{"--accent": record.accent} as React.CSSProperties}>
              <div className="record-image"><img src={record.image} alt="" /><span>{record.kind}</span><i aria-hidden="true"><ArrowUpRight size={16} /></i></div>
              <div className="record-body"><p>{record.city} · {record.year}</p><h3>{record.title}</h3><span>{record.place}</span></div>
            </button>
          ))}
        </div>
        {visibleRecords.length === 0 && <p className="empty-state">Nenhum registro encontrado. Tente outro termo ou filtro.</p>}
      </section>

      <section className="field-notebook" aria-labelledby="field-notebook-title">
        <div className="field-notebook-heading">
          <div>
            <p className="section-kicker">Caderno de campo</p>
            <h2 id="field-notebook-title">Imagens de um<br/>território que ressoa.</h2>
          </div>
          <p>Uma seleção do levantamento fotográfico realizado em junho de 2025, reunindo campanários, celebrações, ruas e paisagens culturais.</p>
        </div>
        <div className="photo-mosaic">
          {fieldPhotos.map((photo, index) => (
            <figure key={photo.src} className={`field-photo field-photo-${(index % 6) + 1}`}>
              <img src={photo.src} alt={photo.alt} loading="lazy" />
              <figcaption><span>{String(index + 1).padStart(2, "0")}</span>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="territory" id="territorio">
        <div className="territory-copy">
          <p className="section-kicker">Território em escuta</p>
          <h2>Duas cidades.<br/>Muitos modos<br/>de ressoar.</h2>
          <p>A pesquisa observa como Ouro Preto e Mariana, separadas por poucos quilômetros, constroem relações próprias com o Toque dos Sinos e o Ofício de Sineiro.</p>
          <a href="#acervo" className="text-link light">Percorrer registros <span><ArrowRight /></span></a>
        </div>
        <div className="territory-maps" aria-label="Contornos territoriais oficiais de Ouro Preto e Mariana">
          {cityMaps.map((city) => (
            <article className={`city-map city-map-${city.slug}`} key={city.ibge}>
              <div className="city-map-drawing">
                {brokenMaps[city.ibge] ? (
                  <p className="city-map-fallback">Contorno territorial de {city.name} indisponível no momento.</p>
                ) : (
                  <img
                    src={`https://servicodados.ibge.gov.br/api/v3/malhas/municipios/${city.ibge}?formato=image/svg%2Bxml&qualidade=minima`}
                    alt={`Contorno territorial do município de ${city.name}`}
                    loading="lazy"
                    onError={() => setBrokenMaps((previous) => ({ ...previous, [city.ibge]: true }))}
                  />
                )}
                <span aria-hidden="true">{city.index}</span>
              </div>
              <div className="city-map-caption">
                <p>Município · código IBGE {city.ibge}</p>
                <h3>{city.name}</h3>
                <small>{city.tags}</small>
              </div>
            </article>
          ))}
          <p className="map-source">
            Malhas municipais em SVG fornecidas pela{" "}
            <a href="https://servicodados.ibge.gov.br/api/docs/malhas?versao=3" target="_blank" rel="noreferrer">
              API de Malhas Geográficas do IBGE
            </a>.
          </p>
        </div>
      </section>

      <section className="voices">
        <p className="quote-mark">“</p>
        <blockquote>Muito mais do que mostrar em pixels este universo, queremos atrelar as experiências daqueles que fazem o metal vibrar, <em>badalada por badalada.</em></blockquote>
        <p className="quote-source">Projeto de pesquisa · Produto final</p>
      </section>

      <section className="contribute" id="colabore">
        <div><p className="section-kicker">Acervo colaborativo</p><h2>Uma memória também<br/>pode começar com você.</h2></div>
        <div><p>Tem uma fotografia, gravação, documento ou história ligada aos sinos de Ouro Preto e Mariana? Ajude a ampliar este memorial.</p><a className="primary-button dark" href="mailto:pedro.roque@ufv.br?subject=Contribui%C3%A7%C3%A3o%20para%20o%20acervo%20Mem%C3%B3ria%20Sineira">Quero contribuir <span><ArrowUpRight /></span></a><small>Todo material passa por identificação, autorização de uso e curadoria.</small></div>
      </section>

      <footer>
        <div className="footer-brand"><span className="brand-mark">M</span><p><strong>Memória Sineira</strong><br/>Repositório digital</p></div>
        <p>Pesquisa vinculada ao Mestrado Profissional em Patrimônio Cultural, Paisagens e Cidadania · Universidade Federal de Viçosa.</p>
        <p className="credits">Pedro Henrique Rocha Roque<br/>© 2026</p>
      </footer>

      {selected && (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelected(null)}>
          <article className="record-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={modalRef} onMouseDown={(event) => event.stopPropagation()}>
            <button className="close-button" onClick={() => setSelected(null)} aria-label="Fechar ficha"><CloseIcon /></button>
            <img src={selected.image} alt="" />
            <div className="modal-copy"><p className="section-kicker">{selected.kind} · {selected.city}</p><h2 id="modal-title">{selected.title}</h2><h3>{selected.place}</h3><p>{selected.description}</p><dl><div><dt>Tipo de registro</dt><dd>{selected.meta}</dd></div><div><dt>Período</dt><dd>{selected.year}</dd></div></dl><p className="prototype-note">Ficha demonstrativa do acervo piloto. Os dados de catalogação serão ampliados durante a pesquisa.</p></div>
          </article>
        </div>
      )}
    </main>
  );
}
