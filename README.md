# Domii's Christmas – v3.6

Osobní vánoční adventní kalendář pro Domii. Projekt zůstává statickou PWA hostovanou na GitHub Pages. Obsah se upravuje v `/admin/` a ukládá do `content-data.json` přes GitHub Contents API.

## Co projekt obsahuje

- `index.html`, `styles.css`, `app.js` – hlavní kalendář a jeho vzhled.
- `calendar-data.js` – výchozí obsah 24 dní a doplňkových sekcí.
- `content-data.json` – živé úpravy obsahu uložené z administrace; při aktualizaci zachovej svůj stávající soubor.
- `admin/` – přehledná administrace všech 24 okének a doplňkových vzkazů.
- `admin-config.js` – nastavení repozitáře, větve a jednoduchého hesla administrace (záměrně veřejné, dle přání majitele).
- `free-verze-test/` – samostatná neutrální ukázková verze bez osobních textů a bez administrace.
- `service-worker.js`, `manifest.webmanifest` – PWA a offline cache.

## Adventní pravidla

- Kiss je dostupný už od začátku spolu s objetím a mazlením; objetí se v nabídce objevuje častěji než polibky.
- 11. prosince je speciální den, kdy je jedinou volbou polibek. Teprve po jejím výběru se zobrazí osobní vzkaz, že Domii může při příštím setkání začít ona — kdykoliv bude chtít, bez termínu a bez povinnosti.
- Vánoční pečení je naplánované na pátek 18. prosince 2026.
- Vzkazy nelze odložit. Ostatní překvapení lze přesunout na vybraný následující pracovní den (pondělí až pátek).
- Zamčená okénka v uživatelském rozhraní neukazují název, typ ani popis překvapení.

## Administrace `/admin/`

Administrace je nyní přímočařejší: připojíš GitHub token a následně můžeš upravovat všech 24 dní na jednom místě. U každého dne lze upravit název, podnadpis, popisek v kalendáři, text dopisu a nabízené možnosti. Samostatně lze upravovat dopis „Open when you miss me“, důvody v dóze a večerní vzkazy.

### První připojení

1. Otevři https://github.com/settings/personal-access-tokens/new.
2. Vytvoř **Fine-grained personal access token**.
3. Jako Resource owner vyber svůj GitHub účet.
4. Repository access nastav na **Only select repositories** a vyber `domcinkalendar`.
5. V Repository permissions nastav **Contents → Read and write**.
6. Vytvoř token, zkopíruj ho a vlož do pole na `/admin/`.

Token se ukládá pouze do `sessionStorage` aktuální relace prohlížeče. Nikdy se nezapisuje do souborů projektu ani do commitu. Pokud token přestane fungovat, vytvoř nový a znovu ho připoj.

Při ukládání administrace ověřuje, zda se `content-data.json` mezitím nezměnil na GitHubu. Pokud ano, změny tiše nepřepíše — zobrazí upozornění a je potřeba stránku obnovit a načíst aktuální obsah.

## Testovací verze

- Osobní kalendář se všemi odemčenými dny: `https://domcinkalendar.frantiseklachman.com/?preview=1` (testovací postup se ukládá odděleně a neovlivní skutečný kalendář).
- Neutrální ukázková verze: `https://domcinkalendar.frantiseklachman.com/free-verze-test/`
- Neutrální ukázka se všemi odemčenými dny: `https://domcinkalendar.frantiseklachman.com/free-verze-test/?preview=1` (má vlastní oddělený testovací postup).

Testovací verze nepoužívá osobní obsah Domii, administrační přihlašování ani stejné lokální úložiště jako osobní kalendář. Je vhodná pro předvedení a vyzkoušení chování kalendáře.

## Nasazení přes GitHub Desktop

1. V GitHub Desktop otevři **Repository → Show in Explorer**.
2. Před kopírováním si ponech lokální repozitář a jeho skrytou složku `.git`.
3. Rozbal aktualizovaný ZIP a zkopíruj obsah složky projektu do kořene repozitáře `domcinkalendar`.
4. **Nepřepisuj svůj stávající `content-data.json`.** Aktualizační ZIP záměrně obsahuje pouze šablonu `content-data.example.json`, aby nepřišel o žádné texty uložené přes administraci. Pokud `content-data.json` v repozitáři vůbec nemáš, vytvoř ho z této šablony.
5. V GitHub Desktop zkontroluj seznam změněných souborů, vytvoř commit a klikni na **Push origin**.
6. Po úspěšném GitHub Pages deploymentu otevři web a proveď tvrdé obnovení `Ctrl + Shift + R`.

## Ukládání a důležité omezení

- Otevřené dny, vybrané možnosti, odložená překvapení a vylosované lístečky se ukládají lokálně v prohlížeči Domii.
- Texty a doplňkové vzkazy se ukládají do `content-data.json` v GitHubu.
- Lokální postup se automaticky nesynchronizuje mezi různými zařízeními.
- Service Worker má cache `domii-christmas-v3-6`; obsah `content-data.json` načítá network-first, aby se nové texty načetly po připojení.
- GitHub Pages je statický veřejný hosting. Obsah uložený v `calendar-data.js` a `content-data.json` lze technicky najít ve veřejných zdrojových souborech. Zamčená okénka skrývají spoilery pouze v uživatelském rozhraní, nejde o serverové zabezpečení obsahu.
