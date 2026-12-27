import { useEffect, useRef, useState } from "react";
import { BUILT_IN_THEME_NAMES, SidebarToggle, TreeView } from "@gridra-ui/react";
import type { BuiltInThemeName, TreeViewItem } from "@gridra-ui/react";
import { version } from "../../../../package.json";
import { CodeBlock } from "./code-block";
import { CopyButton } from "./copy-button";
import { componentDocs } from "./data";
import { getDocFile } from "./doc-file";
import { DocsPreview, ExampleCard } from "./preview";
import { PropsTable } from "./props-table";
import { MobileNavigation, useMobileDocs } from "./mobile-navigation";

const repoUrl = "https://github.com/MasafumiYamaguchi/Gridra-UI";
const categories = Array.from(new Set(componentDocs.map((doc) => doc.category)));

export function ComponentDocsPage({ onThemeChange, theme }: {
  onThemeChange: (theme: BuiltInThemeName) => void;
  theme: BuiltInThemeName;
}) {
  const isMobile = useMobileDocs();
  const menuRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const readerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [focusSearchOnOpen, setFocusSearchOnOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("preview");
  const [activeDocName, setActiveDocName] = useState(() => {
    const name = window.location.hash.replace("#docs-", "").split("/")[0];
    return componentDocs.some((doc) => doc.name === name) ? name : componentDocs[0].name;
  });
  const [expandedCategories, setExpandedCategories] = useState<string[]>(() => {
    const doc = componentDocs.find((doc) => doc.name === activeDocName);
    return doc ? [doc.category] : [];
  });
  const [searchExpandedCategories, setSearchExpandedCategories] = useState<string[]>([]);
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredDocs = componentDocs.filter((doc) =>
    `${doc.name} ${doc.category}`.toLowerCase().includes(normalizedQuery)
  );
  const treeItems: TreeViewItem[] = categories
    .filter((category) => filteredDocs.some((doc) => doc.category === category))
    .map((category) => ({
      id: category,
      label: category,
      children: filteredDocs.filter((doc) => doc.category === category)
        .map((doc) => ({ id: doc.name, label: doc.name })),
    }));
  const expandedIds = normalizedQuery ? searchExpandedCategories : expandedCategories;
  const allExpanded = treeItems.every((item) => expandedIds.includes(item.id));
  const activeDoc = componentDocs.find((doc) => doc.name === activeDocName) ?? componentDocs[0];
  const activeIndex = componentDocs.indexOf(activeDoc);
  const docFile = getDocFile(activeDoc.name);
  const hasNotes = Boolean(activeDoc.notes || activeDoc.features.length || activeDoc.options.length ||
    (!activeDoc.usage && (activeDoc.avoid || activeDoc.compositions?.length)));
  const sections = [
    { id: "preview", label: "Preview" },
    ...(activeDoc.description ? [{ id: "overview", label: "Overview" }] : []),
    ...(activeDoc.usage ? [{ id: "usage", label: "Usage" }] : []),
    ...(activeDoc.states?.length ? [{ id: "states", label: "States" }] : []),
    ...(activeDoc.examples.length ? [{ id: "examples", label: "Examples" }] : []),
    ...(activeDoc.props.length ? [{ id: "props", label: "Props" }] : []),
    ...(hasNotes ? [{ id: "notes", label: "Notes" }] : []),
    ...(activeDoc.accessibility ? [{ id: "accessibility", label: "Accessibility" }] : []),
  ];

  function sectionTitle(id: string, label: string) {
    return <h3 className="docs-section__title">
      <span className="docs-section__number" aria-hidden="true">
        {String(sections.findIndex((section) => section.id === id)).padStart(2, "0")}
      </span>{label}
    </h3>;
  }

  function selectDoc(name: string) {
    const doc = componentDocs.find((doc) => doc.name === name);
    if (!doc) return;
    setActiveDocName(name);
    setExpandedCategories((current) => current.includes(doc.category) ? current : [...current, doc.category]);
    if (mobileNavOpen) returnFocusRef.current = titleRef.current;
    setMobileNavOpen(false);
    window.history.replaceState(null, "", `#docs-${name}`);
    if (readerRef.current) readerRef.current.scrollTop = 0;
    setActiveSection("preview");
  }

  function goToSection(id: string, smooth = true) {
    const reader = readerRef.current;
    const section = reader?.querySelector<HTMLElement>(`[data-section="${id}"]`);
    if (!reader || !section) return;
    const top = section.getBoundingClientRect().top - reader.getBoundingClientRect().top + reader.scrollTop - 32;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    reader.scrollTo({ top: Math.max(0, top), behavior: smooth && !reducedMotion ? "smooth" : "instant" });
    setActiveSection(id);
  }

  useEffect(() => {
    if (readerRef.current) readerRef.current.scrollTop = 0;
    setActiveSection("preview");
    const section = window.location.hash.split("/")[1];
    if (section) goToSection(section, false);
  }, [activeDocName]);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isMobile && !mobileNavOpen) {
          returnFocusRef.current = menuRef.current;
          setFocusSearchOnOpen(true);
          setMobileNavOpen(true);
        } else searchRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isMobile, mobileNavOpen]);

  useEffect(() => {
    if (!isMobile) {
      returnFocusRef.current = titleRef.current;
      setMobileNavOpen(false);
    }
  }, [isMobile]);

  useEffect(() => {
    function syncHash() {
      const [name, section] = window.location.hash.replace("#docs-", "").split("/");
      const doc = componentDocs.find((item) => item.name === name);
      if (mobileNavOpen) returnFocusRef.current = titleRef.current;
      setMobileNavOpen(false);
      if (!doc) return;
      setActiveDocName(name);
      setExpandedCategories((current) => current.includes(doc.category) ? current : [...current, doc.category]);
      if (name === activeDocName) {
        if (section) goToSection(section, false);
        else {
          if (readerRef.current) readerRef.current.scrollTop = 0;
          setActiveSection("preview");
        }
      }
    }
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [activeDocName, mobileNavOpen]);

  const search = <div className="docs-search">
    <span className="docs-search__icon" aria-hidden="true" />
    <input ref={searchRef} aria-label="Search components" type="search" placeholder="Search docs..."
      value={searchQuery} onChange={(event) => {
        const query = event.target.value.trim().toLowerCase();
        setSearchQuery(event.target.value);
        setSearchExpandedCategories(categories.filter((category) => componentDocs.some((doc) =>
          doc.category === category && `${doc.name} ${doc.category}`.toLowerCase().includes(query)
        )));
      }} />
    <kbd>Ctrl K</kbd>
  </div>;

  const navigation = <nav id="docs-component-nav" aria-label="Component documentation" onClick={(event) => {
      const target = event.target as HTMLElement;
      if (target.closest("a[href]")) setMobileNavOpen(false);
      // 表示中の項目はTreeViewが通知しないため、ここで選び直してドロワーを閉じる。
      const row = target.closest(".gridra-tree-view__row");
      if (row?.querySelector('[aria-current="page"]')) selectDoc(activeDoc.name);
    }}
    className="docs-sidebar__nav">
    <div className="docs-sidebar__intro">
      <h2 className="docs-eyebrow">Getting started</h2>
      <a href={`${repoUrl}/blob/main/README.md#installation`}>Installation</a>
      <a href={`${repoUrl}/blob/main/THEMING.md`}>Theming</a>
      <button type="button" onClick={() => selectDoc("useCanvas")}>Canvas interactions</button>
    </div>
    <div className="docs-sidebar__tree-heading">
      <span className="docs-eyebrow">Components</span>
      <button type="button" aria-label={allExpanded ? "Collapse all" : "Expand all"}
        title={allExpanded ? "Collapse all" : "Expand all"} onClick={() => {
          const next = allExpanded ? [] : treeItems.map((item) => item.id);
          if (normalizedQuery) setSearchExpandedCategories(next);
          else setExpandedCategories(next);
        }}>{allExpanded ? "−" : "+"}</button>
    </div>
    {filteredDocs.length === 0 ? <p className="docs-sidebar__empty">No matches</p> :
      <TreeView aria-label="Components" items={treeItems} expandedIds={expandedIds} value={activeDoc.name}
        onExpandedIdsChange={(next) => {
          if (normalizedQuery) setSearchExpandedCategories(next);
          else setExpandedCategories(next);
        }} onValueChange={(next) => { if (next) selectDoc(next); }} onKeyDownCapture={(event) => {
          // SpaceもEnterと同じく開閉・移動する。先にpreventDefaultして、TreeViewの選択と二重にしない。
          const row = event.target as HTMLElement;
          if (event.key !== " " || !row.matches(".gridra-tree-view__row")) return;
          event.preventDefault();
          if (!event.repeat) row.click();
        }} renderItem={(item, state) => (
          <span aria-current={!state.hasChildren && item.id === activeDoc.name ? "page" : undefined}
            className={state.hasChildren ? "docs-tree-category" : "docs-tree-component"}>
            {!state.hasChildren && <span className="docs-tree-marker" aria-hidden="true" />}
            <span>{item.label}</span>
          </span>
        )} />
    }
  </nav>;

  return (
    <div className={`docs-root gridra-theme-${theme}`}>
      <div className="docs-page">
        <header className="docs-header">
          {isMobile && <SidebarToggle ref={menuRef}
            aria-label="Open navigation" open={mobileNavOpen} aria-controls="docs-mobile-navigation"
            onOpenChange={(next) => {
              returnFocusRef.current = menuRef.current;
              setFocusSearchOnOpen(false);
              setMobileNavOpen(next);
            }} />}
          <a className="docs-brand" href="/" aria-label="Gridra UI playground">
            <span className="docs-brand__mark" aria-hidden="true" />
            <span>GRIDRA UI</span><span className="docs-version">v{version}</span>
          </a>
          <nav className="docs-header__links" aria-label="Main navigation">
            <a href="/docs" aria-current="page">Components</a>
            <a href={`${repoUrl}/blob/main/THEMING.md`}>Theming</a>
            <a href={`${repoUrl}/blob/main/MIGRATION.md`}>Migration</a>
            <a href="/">Playground</a>
          </nav>
          <div className="docs-header__tools">
            {!isMobile && search}
            <label className="docs-theme-select">
              <span>Theme</span>
              <select aria-label="Documentation theme" value={theme}
                onChange={(event) => onThemeChange(event.target.value as BuiltInThemeName)}>
                {BUILT_IN_THEME_NAMES.map((name) =>
                  <option key={name} value={name}>{name[0].toUpperCase() + name.slice(1)}</option>
                )}
              </select>
            </label>
            <a className="docs-github" href={repoUrl} aria-label="GitHub repository">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.6 9.6 0 0 1 12 6.82c.85 0 1.71.11 2.51.34 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
              </svg>
            </a>
          </div>
        </header>

        <div className="docs-page__layout">
          {isMobile ? <MobileNavigation open={mobileNavOpen} onDismiss={() => setMobileNavOpen(false)}
            returnFocusRef={returnFocusRef} fallbackFocusRef={titleRef}
            initialFocusRef={focusSearchOnOpen ? searchRef : undefined} search={search}>
            {navigation}
          </MobileNavigation> : <aside className="docs-sidebar">{navigation}</aside>}

          <main ref={readerRef} className="docs-reader" onScroll={() => {
            const reader = readerRef.current;
            if (!reader) return;
            let current = "preview";
            const limit = reader.getBoundingClientRect().top + 120;
            reader.querySelectorAll<HTMLElement>("[data-section]").forEach((section) => {
              if (section.getBoundingClientRect().top <= limit) current = section.dataset.section!;
            });
            setActiveSection(current);
          }}>
            <div className="docs-reader__layout">
              <article className="docs-detail" id={`docs-${activeDoc.name}`}>
                <header className="docs-detail__header">
                  <div className="docs-breadcrumb" aria-label="Breadcrumb">
                    <span>Components</span><span aria-hidden="true">/</span><span>{activeDoc.category}</span>
                    <span aria-hidden="true">/</span><strong>{activeDoc.name}</strong>
                  </div>
                  <h2 ref={titleRef} tabIndex={-1} className="docs-detail__title">{activeDoc.name}</h2>
                  <p className="docs-detail__summary">{activeDoc.summary}</p>
                  <div className="docs-detail__meta">
                    <span className="docs-tag">{activeDoc.category}</span>
                    {activeDoc.category === "Layout" && <span className="docs-tag">Primitive</span>}
                    <span className="docs-detail__meta-divider" />
                    <a href={`${repoUrl}/search?q=${encodeURIComponent(activeDoc.name)}&type=code`}>Source ↗</a>
                    <a href={`${repoUrl}/edit/main/apps/playground/src/componentDocs/data/components/${docFile}.tsx`}>Edit this page ↗</a>
                  </div>
                </header>

                {activeDoc.importExample && <div className="docs-import-block">
                  <CodeBlock code={activeDoc.importExample} header={false} />
                  <CopyButton text={activeDoc.importExample} />
                </div>}

                <section data-section="preview" aria-label="Component preview" className="docs-preview-section">
                  <DocsPreview key={activeDoc.name} preview={activeDoc.preview}
                    code={activeDoc.previewCode ?? activeDoc.examples[0]?.code ?? activeDoc.importExample} theme={theme} />
                </section>

                {activeDoc.description && <section data-section="overview" className="docs-section">
                  {sectionTitle("overview", "Overview")}
                  <p className="docs-detail__description">{activeDoc.description}</p>
                </section>}

                {activeDoc.usage && <section data-section="usage" className="docs-section">
                  {sectionTitle("usage", "Usage")}
                  <p className="docs-detail__description">{activeDoc.usage}</p>
                  {(activeDoc.compositions?.length || activeDoc.avoid) ? <div className="docs-callouts">
                    {!!activeDoc.compositions?.length && <div className="docs-callout docs-callout--compose">
                      <h4>Compose with</h4>
                      {activeDoc.compositions.map((text) => <p key={text}>{text}</p>)}
                    </div>}
                    {activeDoc.avoid && <div className="docs-callout docs-callout--avoid">
                      <h4>Avoid</h4><p>{activeDoc.avoid}</p>
                    </div>}
                  </div> : null}
                </section>}

                {!!activeDoc.states?.length && <section data-section="states" className="docs-section">
                  {sectionTitle("states", "States")}
                  <div className="docs-examples">{activeDoc.states.map((example, index) =>
                    <ExampleCard key={example.title} example={example} theme={theme}
                      number={`${sections.findIndex((section) => section.id === "states")}.${index + 1}`} />
                  )}</div>
                </section>}

                {!!activeDoc.examples.length && <section data-section="examples" className="docs-section">
                  {sectionTitle("examples", "Examples")}
                  <div className="docs-examples">{activeDoc.examples.map((example, index) =>
                    <ExampleCard key={example.title} example={example} theme={theme}
                      number={`${sections.findIndex((section) => section.id === "examples")}.${index + 1}`} />
                  )}</div>
                </section>}

                {!!activeDoc.props.length && <section data-section="props" className="docs-section">
                  {sectionTitle("props", "Props")}
                  {activeDoc.propsDescription && <p className="docs-detail__description">{activeDoc.propsDescription}</p>}
                  <PropsTable props={activeDoc.props} />
                </section>}

                {hasNotes && <section data-section="notes" className="docs-section">
                  {sectionTitle("notes", "Notes")}
                  {activeDoc.notes && <p className="docs-detail__description">{activeDoc.notes}</p>}
                  {!activeDoc.usage && activeDoc.avoid && <p className="docs-detail__description">{activeDoc.avoid}</p>}
                  {!activeDoc.usage && activeDoc.compositions?.map((text) => <p key={text}>{text}</p>)}
                  {activeDoc.features.length > 0 && <div className="docs-notes-group">
                    <h4>Features</h4><ul className="docs-card__list">{activeDoc.features.map((text) => <li key={text}>{text}</li>)}</ul>
                  </div>}
                  {activeDoc.options.length > 0 && <div className="docs-notes-group">
                    <h4>Design choices</h4><ul className="docs-card__list">{activeDoc.options.map((text) => <li key={text}>{text}</li>)}</ul>
                  </div>}
                </section>}

                {activeDoc.accessibility && <section data-section="accessibility" className="docs-section">
                  {sectionTitle("accessibility", "Accessibility")}
                  <p className="docs-detail__description">{activeDoc.accessibility}</p>
                </section>}

                <nav className="docs-pagination" aria-label="Previous and next components">
                  {activeIndex > 0 ? <button type="button" onClick={() => selectDoc(componentDocs[activeIndex - 1].name)}>
                    <span>← Previous</span><strong>{componentDocs[activeIndex - 1].name}</strong>
                  </button> : <button type="button" onClick={() => selectDoc("useCanvas")}>
                    <span>← Previous</span><strong>Canvas interactions</strong>
                  </button>}
                  {activeIndex < componentDocs.length - 1 && <button type="button"
                    onClick={() => selectDoc(componentDocs[activeIndex + 1].name)}>
                    <span>Next →</span><strong>{componentDocs[activeIndex + 1].name}</strong>
                  </button>}
                </nav>
              </article>

              <nav className="docs-toc" aria-label="On this page">
                <h2 className="docs-eyebrow">On this page</h2>
                {sections.map((section) => <a key={section.id} href={`#docs-${activeDoc.name}/${section.id}`}
                  aria-current={activeSection === section.id ? "location" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    window.history.replaceState(null, "", `#docs-${activeDoc.name}/${section.id}`);
                    goToSection(section.id);
                  }}>{section.label}</a>)}
              </nav>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
