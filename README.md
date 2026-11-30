# Domii's Christmas – v3.4

Osobní vánoční PWA pro Domii. Hosting je GitHub Pages, editovatelný obsah je v `content-data.json` a spravuje se přes `/admin` pomocí GitHub Contents API. Není potřeba Cloudflare Worker ani D1.

## Zamčená okénka – bez spoilerů

Dokud den není odemčený, jeho kartička ukazuje pouze očíslovaný domeček a ikonu zámku. Nezobrazuje název, kategorii, popis ani stavový text. Stejné chování platí i pro `/free-verze-test/`.

## Co je v projektu

- `index.html`, `styles.css`, `app.js` – hlavní aplikace a adventní vesnička.
- `calendar-data.js` – výchozí rozpis 24 dní, výběry, dopisy a tři cozy sekce.
- `content-data.json` – živé úpravy textů z administrace.
- `admin/index.html`, `admin/admin.js`, `admin/admin.css` – editor obsahu na `/admin/`.
- `admin-config.js` – přihlašovací údaje jednoduché vstupní brány.
- `service-worker.js`, `manifest.webmanifest` – PWA a offline cache.

## Rozpis kalendáře

- 12 dopisových okének.
- 10 výběrových okének: Hug je v nabídce častěji než Kiss; Kiss se nabízí už od 2. prosince a v některých dalších výběrech.
- 11. prosince je výhradně Kiss. Po výběru se objeví osobní vzkaz, že Domii může při příštím setkání začít ona a dát první pusu – kdykoliv bude chtít, bez termínu a bez povinnosti.
- 18. prosince (pátek) je Christmas Baking.
- Vzkazy nelze odkládat. Ostatní překvapení lze přesunout na nejbližší následující pondělí až pátek.

## Administrace `/admin/`

Přihlašovací údaje vstupní brány jsou v `admin-config.js`. Majitel si vyžádal jednoduché řešení s údaji uloženými v repozitáři.

**Upozornění:** Pokud je repozitář veřejný, kdokoliv může otevřít zdrojový soubor `admin-config.js` a přečíst si přihlašovací údaje. Přihlašovací formulář je pouze jednoduchá vstupní brána, nikoliv skutečná ochrana soukromí.

### První připojení administrace k GitHubu

Administrace zapisuje `content-data.json` přímo do větve `main` přes GitHub Contents API. K tomu je potřeba Fine-grained Personal Access Token:

1. Otevři https://github.com/settings/personal-access-tokens/new.
2. Vyber svůj GitHub účet jako Resource owner.
3. Repository access nastav na **Only select repositories** a vyber `domcinkalendar`.
4. V Repository permissions nastav **Contents → Read and write**.
5. Vytvoř token a zkopíruj ho.
6. Otevři `/admin/`, přihlas se a token vlož do pole pro připojení GitHubu.

Token se ukládá jen do `sessionStorage` aktuálního prohlížeče a není součástí repozitáře. Po zavření relace může být potřeba token zadat znovu. Nikdy nevkládej token do veřejného souboru ani do commitu.

Po kliknutí na **Uložit na GitHub** administrace vytvoří commit do `main`; GitHub Pages následně změny publikuje. Úpravy budoucích dopisů jsou povolené, minulé dopisové dny jsou v editoru uzamčené.

## Testování

Otevři `https://domcinkalendar.frantiseklachman.com/?preview=1` pro odemčení všech 24 okének. Preview parametr nepoužívej v odkazu pro Domii.

Pro lokální test lze použít jednoduchý HTTP server z kořenové složky:

```bash
python -m http.server 8000
```

Potom otevři `http://localhost:8000/?preview=1`.

## Nasazení přes GitHub Desktop

1. Stáhni ZIP nové verze a rozbal ho.
2. V GitHub Desktop otevři **Repository → Show in Explorer**.
3. Zkopíruj obsah rozbalené složky do kořene lokálního repozitáře `domcinkalendar`; potvrď nahrazení souborů. Skrytou složku `.git` nemaž.
4. V GitHub Desktop vytvoř commit, například `Build Domii's Christmas v3.1`.
5. Klikni na **Push origin** a počkej na úspěšný GitHub Pages deployment.
6. Otevři web a otestuj `?preview=1`.

## Ukládání a offline režim

- Kalendářní postup, vybrané dárky, odložené překvapení a vylosované lístečky se ukládají lokálně v prohlížeči Domii.
- Texty dopisů, Open when you miss me, Jar Full of Reasons a Goodnight zprávy se ukládají do `content-data.json` v GitHubu.
- Úpravy v administraci vyžadují internet a GitHub token.
- PWA ukládá statické soubory do cache. `content-data.json` se načítá network-first, aby se nové úpravy po připojení dostaly do aplikace.
- Lokální postup se nesynchronizuje mezi různými zařízeními.

## Zamčená okénka a free test verze

- Zamčené domečky zobrazují pouze číslo dne, stav „Zamčeno“ a neutrální text. Název, typ, ikona a popis překvapení se vykreslí až po odemčení.
- `/free-verze-test/` je samostatná neutrální bezplatná ukázka. Nepoužívá osobní obsah Domii, administrační soubory ani její lokální úložiště. Jméno a postup v ukázce se ukládají jen v daném prohlížeči.
- Pro odemčení všech dní v ukázce lze použít `/free-verze-test/?preview=1`.
- Bezplatná ukázka je statická a neobsahuje administraci ani synchronizaci mezi zařízeními.

Poznámka: Vzhledem k tomu, že GitHub Pages je statický veřejný hosting, texty v souborech `calendar-data.js` a `content-data.json` lze technicky najít ve zdrojových souborech i před odemčením. Tato změna skryje obsah v uživatelském rozhraní, nejde však o serverové zabezpečení obsahu.


## Oprava administrace v3.4

- GitHub REST API požadavek z prohlížeče už neposílá hlavičku `X-GitHub-Api-Version`. GitHub ve své dokumentaci CORS uvádí povolené hlavičky `Authorization` a `Content-Type`, nikoliv tuto doplňkovou hlavičku; její přítomnost mohla způsobit zamítnutí CORS preflightu a chybu `Failed to fetch`.
- GitHub API požadavky používají `cache: no-store`, aby se nevracely zastaralé odpovědi.
- Service Worker má novou cache verzi `domii-christmas-v3-4`.
