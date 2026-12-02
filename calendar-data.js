'use strict';

// Výchozí texty a překvapení. Vlastní úpravy z /admin se ukládají do content-data.json.
window.CALENDAR_DEFAULTS = {
  days: [
    { day: 1, title: 'Welcome, Domii 💕', subtitle: 'A little Christmas world just for you', type: 'letter', icon: '🎄', tileDetail: 'První dopis a začátek našeho malého adventu.', letter: `Ahoj Domii 💕\n\nChtěl jsem ti letos připravit něco trochu jiného. Malý vánoční svět, ve kterém na tebe každý den čeká něco milého.\n\nNěkdy to bude pár slov, jindy objetí nebo mazlení, které si můžeš schovat na den, kdy se zase uvidíme. Nemusíš nikam spěchat.\n\nPřeju ti krásný začátek prosince. Doufám, že ti tenhle malý dárek bude dělat radost. ❤️` },
    { day: 2, title: 'A Little Choice', subtitle: 'Choose a little something from me', type: 'choice', icon: '💕', tileDetail: 'Hug, Kiss nebo Cuddle — poprvé si můžeš vybrat.', choices: [ ['🤗','Long Hug','Jedno dlouhé objetí, ve kterém se nikam nespěchá.','hug'], ['💋','Sweet Kiss','Jedna sladká pusa jen pro tebe.','kiss'], ['🧸','Cozy Cuddle','Pohodlné mazlení a žádný spěch.','cuddle'] ] },
    { day: 3, title: 'Just a Little Reminder', subtitle: 'A few words from me', type: 'letter', icon: '💌', tileDetail: 'Malý vzkaz o tom, jak rád s tebou trávím čas.', letter: `Domii,\n\nJen jsem ti chtěl připomenout, že jsem opravdu rád, že se naše cesty potkaly. Líbí se mi, jak spolu dokážeme být, povídat si a smát se i úplným maličkostem.\n\nTěším se na další obyčejné chvíle, které budou díky tobě o něco hezčí. 💕` },
    { day: 4, title: 'A Softer Moment', subtitle: 'Pick your kind of affection', type: 'choice', icon: '🤍', tileDetail: 'Dvě varianty objetí a jedno klidné mazlení.', choices: [ ['🐻','Bear Hug','Pořádné medvědí objetí.','hug'], ['🫂','One More Hug','Ještě jedno objetí. Pro jistotu.','hug'], ['🌙','Quiet Cuddle','Jen být blízko a chvíli nic neřešit.','cuddle'] ] },
    { day: 5, title: 'A Little Weekend Hug', subtitle: 'A Saturday-sized surprise', type: 'choice', icon: '🤗', tileDetail: 'Víkendové objetí nebo pohodové mazlení.', choices: [ ['💕','Warm Hug','Objetí, které zahřeje.','hug'], ['🐻','Bear Hug','Největší medvědí objetí.','hug'], ['🎬','Movie Cuddle','Mazlení při společném filmu.','cuddle'] ] },
    { day: 6, title: 'Thinking of You', subtitle: 'A little Sunday letter', type: 'letter', icon: '💌', tileDetail: 'Nedělní dopis, i když zrovna nejste spolu.', letter: `Ahoj Domii 💕\n\nPosílám ti malé nedělní připomenutí, že na tebe myslím, i když zrovna nejsme spolu. Doufám, že máš klidný den, můžeš si odpočinout a najdeš si chvilku jen pro sebe.\n\nAž se zase uvidíme, jedno opravdové objetí už na tebe čeká. ❤️` },
    { day: 7, title: 'A Monday Pick-Me-Up', subtitle: 'A little start-of-week gift', type: 'choice', icon: '☀️', tileDetail: 'Objetí, pusa nebo chvilka mazlení pro hezčí pondělí.', choices: [ ['🤗','Double Hug','Dvě objetí místo jednoho.','hug'], ['😘','Forehead Kiss','Jemná pusa na čelo.','kiss'], ['🧸','Cuddle Break','Přestávka na mazlení.','cuddle'] ] },
    { day: 8, title: 'A Little Thing I Like', subtitle: 'Something I wanted you to know', type: 'letter', icon: '🌷', tileDetail: 'Pár osobních slov jen pro Domii.', letter: `Domii,\n\nMám rád tvoji společnost a to, jak se vedle tebe cítím. Je příjemné mít někoho, s kým se můžu smát, povídat si a těšit se na další společné chvíle.\n\nJsem rád, že se pořád poznáváme, a těším se, co všechno nás ještě čeká. 💕` },
    { day: 9, title: 'A Little Cuddle Break', subtitle: 'Choose your cozy moment', type: 'choice', icon: '🧸', tileDetail: 'Objetí a dvě útulné varianty mazlení.', choices: [ ['🫂','Long Hug','Jedno dlouhé objetí jen pro tebe.','hug'], ['🧸','Soft Cuddle','Jemné a pohodové mazlení.','cuddle'], ['💗','Stay Close','Chvilka, kdy jsme prostě blízko.','cuddle'] ] },
    { day: 10, title: 'Official Announcement', subtitle: 'A very important Christmas statement', type: 'letter', icon: '📜', tileDetail: 'Trochu vtipné, ale důležité oznámení.', letter: `OFICIÁLNÍ OZNÁMENÍ 💌\n\nPo důkladném a zcela nezávislém průzkumu bylo potvrzeno, že Domii je:\n\n• moc krásná,\n• skvělá společnost,\n• občas roztomile střelená,\n• a někdo, komu chci dělat radost.\n\nZávěrem se potvrzuje, že bych si ji vybral znovu.\n\nPodepsán: její osobní fanoušek. ❤️` },
    { day: 11, title: 'A Little Kiss 💋', subtitle: 'Choose your favorite little kiss', type: 'kiss', icon: '💋', tileDetail: 'Malé překvapení, ve kterém si vybereš svou oblíbenou pusu.', firstKiss: true, choices: [ ['😘','Cheek Kiss','Jemná pusa na tvář.','kiss'], ['💋','A Sweet Kiss','Jedna sladká pusa.','kiss'], ['😉','Surprise Kiss','Necháš mě překvapit.','kiss'] ], afterChoiceMessage: `A ještě něco… 💕\n\nAž se příště uvidíme, tentokrát můžeš začít ty a dát mi první pusu. Kdykoliv se ti bude chtít — bez termínu a bez spěchu. Jen mě tím krásně překvap. 💋` },
    { day: 12, title: 'A Weekend Hug', subtitle: 'A little Saturday surprise', type: 'choice', icon: '🤗', tileDetail: 'Víkendové objetí nebo pohodové mazlení.', choices: [ ['🫂','Long Hug','Dlouhé objetí na přivítanou.','hug'], ['🐻','Bear Hug','Medvědí objetí se vším všudy.','hug'], ['💞','Extra Cozy','Ještě chvilku být blízko.','cuddle'] ] },
    { day: 13, title: 'Even When We Are Apart', subtitle: 'A little note for your Sunday', type: 'letter', icon: '💌', tileDetail: 'Vzkaz, který připomene, že na ni myslíš.', letter: `Ahoj Domii,\n\nI když se zrovna nevidíme, neznamená to, že na tebe nemyslím. Někdy mi stačí vzpomenout si na něco, co jsme spolu zažili, a hned se usměju.\n\nDoufám, že máš hezkou neděli. Posílám ti jedno virtuální objetí a těším se, až se zase uvidíme. 💕` },
    { day: 14, title: 'A Cozy Cuddle', subtitle: 'A little comfort from me', type: 'choice', icon: '🧸', tileDetail: 'Objetí, pusa nebo mazlení — vyber si své.', choices: [ ['🧸','Unlimited Cuddles','Mazlení, které nikam nespěchá.','cuddle'], ['💋','Sweet Kiss','Jedna sladká pusa.','kiss'], ['💕','Extra Cozy','Ta nejútulnější varianta mazlení.','cuddle'] ] },
    { day: 15, title: 'Your Smile', subtitle: 'One of my favorite little things', type: 'letter', icon: '🌟', tileDetail: 'Dopis o jejím úsměvu a maličkostech.', letter: `Domii,\n\nMám rád tvůj úsměv. A ještě radši mám, když vím, že jsem k němu mohl aspoň trochu přispět.\n\nDoufám, že budeš mít dnes spoustu důvodů se usmívat. A kdyby náhodou ne, schovávám si pro tebe jedno pořádné objetí. 💕` },
    { day: 16, title: 'A Big Hug', subtitle: 'Choose your very own hug', type: 'choice', icon: '🤗', tileDetail: 'Dvě varianty objetí a jedno extra mazlení.', choices: [ ['🤗','Double Hug','Dvě objetí místo jednoho.','hug'], ['🐻','Bear Hug Plus','Velké medvědí objetí.','hug'], ['🌙','Quiet Cuddle','Jen klid a být blízko.','cuddle'] ] },
    { day: 17, title: 'Just a Little Note', subtitle: 'A few words before the weekend', type: 'letter', icon: '✉️', tileDetail: 'Krátký osobní dopis jen tak pro radost.', letter: `Moje milá Domii,\n\nChtěl jsem ti jen říct, že je mi s tebou hezky. Líbí se mi, že se pořád poznáváme a že spolu můžeme zažívat nové věci.\n\nDoufám, že si dnešek užiješ. A až se zase uvidíme, jedno objetí už mám připravené. ❤️` },
    { day: 18, title: 'Christmas Baking', subtitle: 'Let’s make something sweet', type: 'baking', icon: '🍪', tileDetail: 'Páteční vánoční pečení — vybereš, co upečete.', choices: [ ['🍪','Gingerbread Cookies','Voňavé perníčky a vánoční nálada.','baking'], ['🍫','Chocolate Cookies','Čokoládové sušenky, které zmizí rychlostí světla.','baking'], ['🥐','Vanilla Crescents','Křehké vanilkové rohlíčky.','baking'] ], letter: `Domii, dneska nás čeká něco sladkého! 🍪\n\nRád bych si s tebou užil trochu vánočního pečení. Trocha mouky, něco dobrého v troubě a hlavně příjemný čas spolu.\n\nVyber, na co máš chuť. Přesný čas si domluvíme tak, aby se nám to oběma hodilo. ❤️` },
    { day: 19, title: 'Weekend Cuddles', subtitle: 'A Saturday-sized dose of coziness', type: 'choice', icon: '🧸', tileDetail: 'Víkendové objetí nebo mazlení, které si můžeš schovat.', choices: [ ['🧸','Cuddle Time','Mazlení, dokud se nám bude chtít.','cuddle'], ['🤗','Warm Hug','Objetí, které zahřeje.','hug'], ['💗','Just Stay Close','Jen být chvíli blízko.','cuddle'] ] },
    { day: 20, title: 'A Little Christmas Note', subtitle: 'A warm Sunday letter', type: 'letter', icon: '🕯️', tileDetail: 'Trocha vánoční pohody a milých slov.', letter: `Domii 💕\n\nVánoce se pomalu blíží a já doufám, že si tenhle čas užíváš. Přeju ti pohodovou neděli, chvilku klidu a spoustu malých důvodů k radosti.\n\nJsem rád za čas, který spolu trávíme, a těším se na další společné chvíle. ❤️` },
    { day: 21, title: 'A Monday Hug', subtitle: 'A little something to brighten your day', type: 'choice', icon: '🤗', tileDetail: 'Vybereš si z objetí a jedné útulné chvilky.', choices: [ ['🤗','Big Hug','Pořádné objetí na lepší pondělí.','hug'], ['🫂','Comfort Hug','Objetí, když potřebuješ trochu klidu.','hug'], ['🧸','Cuddle Time','Chvilka mazlení bez spěchu.','cuddle'] ] },
    { day: 22, title: 'Something I Appreciate', subtitle: 'A little love letter', type: 'letter', icon: '💐', tileDetail: 'Pár slov o tom, čeho si na ní vážíš.', letter: `Domii,\n\nVážím si toho, jaká jsi, i všech těch malých věcí, které možná bereš jako samozřejmost. Mám radost, že spolu trávíme čas a že se můžeme postupně poznávat víc a víc.\n\nDěkuju za všechny hezké chvíle. A těším se na další. 💕` },
    { day: 23, title: 'One More Sleep', subtitle: 'A note before Christmas Eve', type: 'letter', icon: '⭐', tileDetail: 'Poslední dopis před Štědrým dnem.', letter: `Ahoj Domii 💕\n\nZítra už je Štědrý den! Chtěl jsem ti před Vánoci ještě jednou říct, že jsem rád, že tě mám ve svém životě.\n\nPřeju ti krásný, klidný večer plný pohody. Užij si zítřek, světýlka a všechny malé vánoční radosti.\n\nPosílám ti velké objetí. ❤️` },
    { day: 24, title: 'Merry Christmas, Domii', subtitle: 'The sweetest little Christmas ending', type: 'letter', icon: '🎁', tileDetail: 'Závěrečný vánoční dopis jen pro tebe.', letter: `Moje milá Domii 💕\n\nA jsme na konci našeho malého adventního dobrodružství. Doufám, že ti těchto 24 dní alespoň občas vykouzlilo úsměv na tváři. Přesně to jsem chtěl.\n\nChtěl jsem ti vytvořit něco malého, co ti každý den připomene, že na tebe myslím a že mi na tobě záleží.\n\nJsem rád, že se naše cesty potkaly. Těším se na všechny další chvíle, které nás čekají — na společný smích i obyčejné dny.\n\nVeselé Vánoce, Domii. Mám tě moc rád. ❤️` }
  ],
  missMe: {
    title: 'Open when you miss me 💌',
    subtitle: 'A little piece of me, whenever you need it',
    letter: `Ahoj Domii 💕\n\nJestli čteš tenhle dopis, asi ti zrovna trochu chybím. Tak ti chci poslat jedno veliké objetí alespoň takhle na dálku.\n\nI když zrovna nejsme vedle sebe, myslím na tebe a těším se na chvíli, kdy tě zase uvidím. Nemusíš dělat vůbec nic — jen si připomeň, že je tu někdo, kdo je moc rád, že tě má.\n\nAž se uvidíme, to opravdové objetí si vyberu já. Nebo ty. 💕` }
  ,
  reasons: [
    'Protože se s tebou směju i úplným maličkostem.',
    'Protože mi dokážeš zlepšit obyčejný den.',
    'Protože mám rád tvůj úsměv.',
    'Protože je mi s tebou jednoduše hezky.',
    'Protože se těším, až tě zase uvidím.',
    'Protože jsi právě ty — a to mi stačí.',
    'Protože i obyčejná chvíle je s tebou trochu výjimečná.',
    'Protože mám rád naše rozhovory.',
    'Protože se vedle tebe cítím dobře.',
    'Protože jsi moje oblíbená parťačka na mazlení.',
    'Protože umíš být roztomilá, aniž by ses o to snažila.',
    'Protože mi někdy stačí jen tvoje zpráva.',
    'Protože se pořád těším, co nového spolu zažijeme.',
    'Protože mám rád, jaká jsi.',
    'Protože s tebou chci tvořit další malé vzpomínky.',
    'Protože mi dělá radost, když se máš hezky.',
    'Protože se s tebou nenudím.',
    'Protože i když nejsme každý den spolu, pořád na tebe myslím.'
  ],
  goodnight: [
    'Dobrou noc, Domii 💕 Doufám, že se ti bude krásně spát. Posílám jedno veliké objetí.',
    'Ať se ti zdají ty nejsladší sny. Kdybych mohl, dal bych ti teď pusu na čelo. 🌙',
    'Už zavři oči a odpočívej. Zítra je nový den a já ti přeju, ať je na tebe hodný. ❤️',
    'Dobrou noc, moje milá. Děkuju, že jsi mi dnes zase vykouzlila úsměv, i kdyby jen v myšlenkách. ✨',
    'Posílám ti jednu virtuální pusu, jedno dlouhé objetí a přání těch nejhezčích snů. 💋',
    'Spi sladce, Domii. A nezapomeň, že někdo se těší na další chvíli s tebou. 💕',
    'Dnešní den už můžeš pustit z hlavy. Teď už jen pohodlí, klid a krásné sny. 🌙',
    'Kdybych teď mohl být vedle tebe, přitáhl bych si tě blíž a popřál ti dobrou noc. 🧸'
  ]
};
