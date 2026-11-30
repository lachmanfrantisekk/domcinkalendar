# Domii's Christmas – adventní kalendář 2026

Statická webová aplikace (PWA) bez databáze a administrace.

## Lokální náhled

Neotvírejte `index.html` dvojklikem, protože PWA offline funkce a ukládání service workeru vyžadují webový server. Ve složce spusťte například:

```bash
python -m http.server 8000
```

Potom otevřete `http://localhost:8000/?preview=1`.

Parametr `?preview=1` odemkne všechna okénka pouze pro testování. Na ostré adrese jej nepoužívejte.

## Nasazení na GitHub Pages

Nahrajte obsah celé této složky do kořenové složky GitHub repozitáře a v **Settings → Pages** nastavte publikování z větve `main`, složky `/ (root)`. V poli Custom domain nastavte `domcinkalendar.frantiseklachman.com` a uložte. DNS záznam subdomény musí ukazovat na GitHub Pages podle aktuálních pokynů GitHubu.

## Chování

- Okénka se odemykají podle data v časovém pásmu Europe/Prague.
- Na testování použijte `?preview=1`.
- Výběry a odložená překvapení se ukládají do `localStorage` v konkrétním prohlížeči.
- Víkendové překvapení lze přesunout na následující pondělí nebo na jiný den do 24. 12. 2026.
- Aplikaci je možné nainstalovat na plochu po nasazení na HTTPS.

## Důležité

Protože aplikace nemá backend, stav se nesynchronizuje mezi různými telefony nebo prohlížeči. Po vymazání dat webu v prohlížeči se lokální postup může ztratit. Před nasazením ověřte, že custom domain a HTTPS fungují.

## Verze 2 – přehlednější okénka

- Každý domeček nyní zobrazuje typ překvapení, krátký název a popis ještě před otevřením.
- Zprávy v okénkách mají sjednocené zarovnání, větší čitelnost a lepší zalamování textu na telefonech.
- Výběrové dny 9 a 21 byly upraveny na Hug / Kiss / Cuddle, aby nevyžadovaly kupování ani chystání dalších věcí.
- Cache service workeru byla navýšena na v2, aby se po nasazení stáhly opravené soubory.
- Lokální klíč úložiště je v2, takže staré testovací volby se nepřenesou do nové verze.
