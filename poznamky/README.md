# Poznámky

Webová aplikace na studijní poznámky organizované podle předmětů. Běží lokálně v prohlížeči, data ukládá do IndexedDB v zařízení. Nepotřebuje účet, server ani připojení k internetu (písmo Inter je součástí balíčku).

## Technologie

- React 18 + TypeScript, build přes Vite
- Tailwind CSS 4 (styly), Framer Motion (animace)
- Dexie (IndexedDB), přílohy uložené jako Blob přímo v databázi
- TipTap (editor formátovaného textu nad ProseMirror)
- pdf.js (vestavěný prohlížeč PDF), mammoth.js (převod DOCX na HTML)
- dnd-kit (řazení předmětů přetažením), Turndown (export do Markdownu)

## Instalace a spuštění

Vyžaduje Node.js 20 nebo novější.

```bash
npm install
npm run dev
```

Aplikace běží na adrese, kterou vypíše Vite (obvykle `http://localhost:5173`).

Produkční sestavení a jeho náhled:

```bash
npm run build
npm run preview
```

Výstup je ve složce `dist/`. Jde o statické soubory, které lze otevřít přes jakýkoli lokální webový server; otevření přes `file://` nefunguje kvůli modulům ES a webovému workeru pdf.js.

Data zůstávají v IndexedDB prohlížeče pro daný původ (adresu). Jiný port nebo jiný prohlížeč znamená jinou databázi.

## Struktura projektu

```
src/
  main.tsx                    vstupní bod, polyfill pro pdf.js
  App.tsx                     rozvržení do tří sloupců, globální zkratky, výběr dat
  index.css                   Tailwind, barevné tokeny, styly editoru
  db/
    types.ts                  datový model (Subject, Note, Attachment)
    db.ts                     Dexie databáze a indexy
    repo.ts                   operace nad daty (CRUD, kaskádové mazání, řazení)
    palette.ts                paleta osmi tlumených barev předmětů
    icons.ts                  sada šestnácti ikon předmětů
  hooks/
    useData.ts                živé dotazy nad databází (předměty, poznámky, přílohy)
    useTheme.ts               světlý a tmavý režim
    useHotkey.ts              globální klávesová zkratka (Ctrl+K / Cmd+K)
  lib/
    motion.ts                 varianty animací, easing, prefers-reduced-motion
    search.ts                 fulltextové vyhledávání a zvýraznění shod
    export.ts                 export do Markdownu a PDF
    docx.ts                   převod DOCX přes mammoth.js
    format.ts                 formátování dat, velikostí, skloňování
    polyfills.ts              Map.prototype.getOrInsertComputed pro pdf.js
    pdfWorker.ts              vstup webového workeru pdf.js
    cx.ts                     spojování tříd
  state/
    AppContext.tsx            vybraný předmět a poznámka, panel, stav ukládání
  components/
    layout/                   Header, SaveStatus
    sidebar/                  Sidebar, SubjectItem, SubjectDialog
    notes/                    NoteList, NoteListItem
    editor/                   NoteEditor, Toolbar, TagInput, LinkDialog
    attachments/              AttachmentList, PdfViewer
    search/                   SearchPalette
    ui/                       Button, IconButton, Dialog, ConfirmDialog, Menu, EmptyState
```

## Datový model

**Předmět (`Subject`)**: `id`, `name`, `color` (klíč z palety), `icon` (klíč ze sady ikon), `order` (pořadí v panelu), `createdAt`.

**Poznámka (`Note`)**: `id`, `subjectId`, `title`, `content` (HTML z editoru), `plainText` (čistý text odvozený z obsahu, slouží vyhledávání a náhledům), `tags`, `createdAt`, `updatedAt`, `favorite`.

**Příloha (`Attachment`)**: `id`, `noteId`, `name`, `mimeType`, `kind` (`pdf`, `docx`, `image`), `size`, `blob`, `createdAt`.

Indexy v Dexie pokrývají jen pole, podle kterých se dotazuje nebo řadí: `subjects: id, order`, `notes: id, subjectId, updatedAt, title, favorite, *tags`, `attachments: id, noteId, createdAt`. Smazání předmětu smaže jeho poznámky a jejich přílohy v jedné transakci; smazání poznámky smaže její přílohy.

## Ovládání

- **Ctrl+K** (na Macu **Cmd+K**): vyhledávání přes všechny poznámky, šipky a Enter pro výběr, Esc pro zavření
- **Ctrl+B / I / U**: tučné, kurzíva, podtržení; **Ctrl+Z / Y**: zpět a znovu
- **Ctrl+klik** na odkaz v poznámce ho otevře v nové kartě
- Soubory PDF, DOCX, PNG a JPG lze přetáhnout kamkoli do editoru nebo přiložit tlačítkem
- Předměty se řadí přetažením za úchyt vpravo (zobrazí se po najetí myší), funguje i z klávesnice (mezerník, šipky, mezerník)

## Návrhová rozhodnutí

**Editor: TipTap.** Pokrývá celý požadovaný seznam formátování, ukládá obsah jako HTML a má stabilní API pro vkládání obsahu (DOCX). Panel nástrojů čte aktivní stav přes `useEditorState`, takže se při psaní nepřekresluje celá poznámka. Tlačítka panelu zachytávají `mousedown`, aby editoru nesebrala fokus a výběr.

**Automatické ukládání.** Změny názvu i obsahu se slučují do jednoho čekajícího zápisu a ukládají 800 ms po poslední úpravě. Při přepnutí poznámky nebo zavření okna se čekající změny uloží hned. Stav ukládání (Neuložené změny, Ukládám, Uloženo HH:MM) je v hlavičce jako nenápadný text. Změna štítků a příznaku oblíbené se ukládá okamžitě; oblíbené nemění datum poslední úpravy.

**Vyhledávání v paměti.** Pro jednoho uživatele s řádově stovkami poznámek je nejrychlejší a nejspolehlivější prohledávat text v paměti: hledá se v názvu, obsahu i štítcích, bez ohledu na diakritiku a velikost písmen, shoda v názvu má vyšší váhu. Proto se u poznámky ukládá i `plainText`.

**DOCX se vkládá do textu a zůstává přílohou.** Převedený obsah se připojí na konec poznámky pod nadpisem s názvem souboru, takže je prohledávatelný a upravitelný; původní soubor je dál ke stažení. Obrázky z DOCX se do textu nevkládají, aby obsah poznámky nenarostl; zůstávají v původním souboru.

**Obrázky jako přílohy s náhledem.** PNG a JPG se ukládají jako Blob a zobrazují v seznamu příloh (náhled po rozbalení). Do HTML obsahu se nevkládají jako data URL, protože by se obsah poznámky ukládal při každé úpravě včetně obrázku.

**Export do PDF přes tiskový dialog prohlížeče.** Poznámka se vykreslí do skrytého rámce s tiskovými styly a otevře se dialog „Uložit jako PDF“. Výsledek je vektorový a text v něm lze vyhledávat; knihovny pro generování PDF v prohlížeči text rastrují nebo řeší formátování hůř. Export do Markdownu používá Turndown s vlastními pravidly pro zaškrtávací seznamy a podtržení.

**pdf.js a starší prohlížeče.** pdf.js 6 používá `Map.prototype.getOrInsertComputed`, což starší prohlížeče nemají. Aplikace proto doplňuje polyfill v hlavním vlákně i ve vlastním vstupu webového workeru (`lib/pdfWorker.ts`). Prohlížeč PDF i mammoth.js se načítají líně, takže hlavní balíček nezatěžují.

**Vzhled.** Neutrální teplé šedé, jedna akcentní barva (tlumená indigová) jen pro aktivní prvky, barvy předmětů z palety osmi tlumených odstínů s variantou pro tmavý režim. Tři velikosti textu (13, 15 a 26 px) a hierarchie přes váhu písma. Téma se nastaví ještě před vykreslením (skript v `index.html`), aby při načtení nebliklo světlé pozadí; výchozí hodnota sleduje systém, ruční přepnutí se uloží.

**Animace.** Všechny přechody používají easing `cubic-bezier(0.4, 0, 0.2, 1)` a délky 150 až 350 ms: otevření poznámky prolnutím s posunem 8 px, přepnutí předmětu prolnutím seznamu, sbalení panelu animací šířky, položky seznamu naskakují s odstupem 30 ms (zpoždění je omezené, aby dlouhý seznam nečekal). Při `prefers-reduced-motion` mají animace nulovou délku a `MotionConfig` navíc vypíná animace posunu a rozměrů.

**Sbalený panel** zůstává jako úzká lišta s ikonami předmětů, takže lze přepínat předměty i bez rozbalení.

**Co záměrně chybí.** Žádné přihlášení, synchronizace ani síťové požadavky. Nevratné akce (smazání poznámky, předmětu i přílohy) mají potvrzovací dialog; ostatní změny se ukládají bez dotazu.
