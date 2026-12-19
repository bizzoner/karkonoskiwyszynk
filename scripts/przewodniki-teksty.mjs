// Jedna kolumna na język, w kolejności pl, en, de, cs.
// Numery odpowiadają kluczom d…_n w karcie. Ceny i porcje czyta generator.
export const tematy = [
  {
    slug: 'gdzie-zjesc',
    foto: 'wnetrze-przy-oknie-1200',
    alt: ['Stoły przy oknach Wyszynku', 'Tables by the windows at Wyszynk', 'Tische am Fenster im Wyszynk', 'Stoly u oken ve Wyszynku'],
    tytul: ['Gdzie zjeść w Szklarskiej Porębie?', 'Where to eat in Szklarska Poręba', 'Wo essen in Szklarska Poręba?', 'Kam na jídlo ve Szklarské Porębě?'],
    wstep: [
      'W centrum, przy Jedności Narodowej 18, szukaj szyldu Karkonoski Wyszynk. Na parterze Villi Bożena można usiąść przy rodzinnym stole albo wpaść na samą zupę.',
      'Look for the Karkonoski Wyszynk sign at Jedności Narodowej 18 in the town centre. Join us on the ground floor of Villa Bożena for a family lunch or just a bowl of soup.',
      'Mitten im Ort, in der Straße Jedności Narodowej 18, finden Sie das Schild des Karkonoski Wyszynk. Im Erdgeschoss der Villa Bożena ist Platz für ein Familienessen oder eine kurze Suppenpause.',
      'V centru na adrese Jedności Narodowej 18 hledejte vývěsní štít Karkonoski Wyszynk. V přízemí Villy Bożena se můžete zastavit na rodinný oběd nebo jen na polévku.'
    ],
    naglowek: ['Ile kosztuje rodzinny obiad?', 'How much is a family lunch?', 'Was kostet ein Familienessen?', 'Kolik stojí rodinný oběd?'],
    opis: [
      'Policzmy obiad dla dwóch dorosłych i dziecka. Na stół trafiają schabowy z kością, pierogi z gęsiną i mała porcja pulpetów z indyka. Każde danie można zamówić osobno.',
      'For two adults and a child, try a bone-in pork chop, goose pierogi and a small portion of turkey meatballs. Each dish is ordered separately.',
      'Für zwei Erwachsene und ein Kind rechnen wir mit einem Kotelett am Knochen, Piroggen mit Gans und einer kleinen Portion Putenfleischbällchen. Jedes Gericht ist einzeln bestellbar.',
      'Pro dva dospělé a dítě jsme vybrali vepřovou kotletu s kostí, husí pirohy a malou porci krůtích kuliček. Každé jídlo lze objednat zvlášť.'
    ],
    dania: [20, 12, 30], suma: true
  },
  {
    slug: 'kuchnia-regionalna',
    foto: 'pstrag',
    alt: ['Pieczony pstrąg podgórzyński', 'Baked trout from Podgórzyn', 'Gebackene Forelle aus Podgórzyn', 'Pečený pstruh z Podgórzynu'],
    tytul: ['Kuchnia regionalna w Karkonoszach', 'Regional food in the Karkonosze Mountains', 'Regionale Küche im Riesengebirge', 'Regionální kuchyně v Krkonoších'],
    wstep: [
      'Co łączy Podgórzyn ze Szklarską Porębą? W naszej kuchni to pstrąg. Przyjeżdża z karkonoskiej hodowli, a na stół trafia w całości, z masłem z sardeli.',
      'What connects Podgórzyn and Szklarska Poręba? In our kitchen it is trout. We bake the fish from a local mountain farm whole and serve it with anchovy butter.',
      'Was verbindet Podgórzyn und Szklarska Poręba? Bei uns ist es die Forelle. Sie kommt aus einer Fischzucht im Riesengebirge und wird im Ganzen mit Sardellenbutter serviert.',
      'Co spojuje Podgórzyn se Szklarskou Porębou? V naší kuchyni je to pstruh z krkonošského chovu. Pečeme ho vcelku a podáváme se sardelovým máslem.'
    ],
    naglowek: ['Od kwaśnicy po śląskie kluski', 'From sour cabbage soup to Silesian dumplings', 'Von der Sauerkrautsuppe bis zu schlesischen Klößen', 'Od zelné polévky po slezské noky'],
    opis: [
      'Dwie kwaśne zupy, dwa różne smaki. W kwaśnicy czuć kiszoną kapustę i wędzone żeberko, a w żurze nasz zakwas i białą kiełbasę. Jeśli wolisz zacząć od drugiego dania, obok pstrąga warto rozważyć gulasz z suszonymi podgrzybkami.',
      'Two soups get their tang in different ways. Kwaśnica combines sauerkraut and smoked ribs. Żur pairs a fermented starter with white sausage. For a main course, choose between trout and goulash with dried mushrooms.',
      'Zwei Suppen, zwei Arten von Säure. In der Kwaśnica schmeckt man Sauerkraut und geräucherte Rippchen. Im Żur treffen Sauerteig und weiße Wurst aufeinander. Als Hauptgericht empfehlen wir Forelle oder Gulasch mit getrockneten Pilzen.',
      'Dvě kyselé polévky, dvě různé chuti. V polévce kwaśnica ucítíte kysané zelí a uzené žebírko, v polévce żur domácí kvásek a bílou klobásu. Jako hlavní chod zkuste pstruha nebo guláš se sušenými houbami.'
    ],
    dania: [4, 3, 22, 18]
  },
  {
    slug: 'pierogi',
    foto: 'pierogi',
    alt: ['Talerz pierogów w Wyszynku', 'A plate of pierogi at Wyszynk', 'Ein Teller Piroggen im Wyszynk', 'Talíř pirohů ve Wyszynku'],
    tytul: ['Ręcznie lepione pierogi w Szklarskiej Porębie', 'Handmade pierogi in Szklarska Poręba', 'Handgemachte Piroggen in Szklarska Poręba', 'Ručně dělané pirohy ve Szklarské Porębě'],
    wstep: [
      'Wolisz spróbować kilku farszów? W Karkonoskim Miksie podajemy po dwa pierogi z jeleniem, gęsiną, twarogiem sudeckim i wędzonym serem górskim.',
      'Want to taste several fillings? Our mixed plate comes with two pierogi each of venison, goose, local curd cheese and smoked mountain cheese.',
      'Sie möchten mehrere Füllungen probieren? Auf unserem gemischten Teller liegen je zwei Piroggen mit Hirsch, Gans, Sudetenquark und geräuchertem Bergkäse.',
      'Chcete ochutnat víc náplní? Na míchaném talíři najdete po dvou pirozích s jelením masem, husou, sudetským tvarohem a uzeným horským sýrem.'
    ],
    naglowek: ['Jeden farsz czy cztery?', 'One filling or four?', 'Eine Füllung oder vier?', 'Jedna náplň, nebo čtyři?'],
    opis: [
      'Do jelenia robimy sos z ciemnego piwa, musztardy i karmelizowanej cebuli. Gęsinę podajemy z masłem i żurawiną. Dla dzieci mamy po cztery pierogi, a w sezonie po jagodowe zajrzyj też do deserów.',
      'Venison comes with a dark beer, mustard and caramelised onion sauce. Goose comes with butter and cranberries. Children can order four pierogi. In season, look for bilberry pierogi on the dessert menu too.',
      'Zum Hirsch gibt es eine Soße aus dunklem Bier, Senf und karamellisierten Zwiebeln. Zur Gans reichen wir Butter und Preiselbeeren. Für Kinder gibt es vier Stück. In der Saison finden Sie Heidelbeerpiroggen auch unter den Desserts.',
      'K jelenímu masu připravujeme omáčku z tmavého piva, hořčice a karamelizované cibule. Husí pirohy podáváme s máslem a brusinkami. Pro děti máme porci čtyř kusů. V sezóně najdete mezi dezerty i borůvkové pirohy.'
    ],
    dania: [15, 11, 12, 13, 14, 31, 27]
  },
  {
    slug: 'kuchnia-czeska',
    foto: 'hermelin',
    alt: ['Pieczony Hermelín z żurawiną', 'Baked Hermelín with cranberries', 'Gebackener Hermelín mit Preiselbeeren', 'Pečený Hermelín s brusinkami'],
    tytul: ['Czeska kuchnia i piwo w Szklarskiej Porębie', 'Czech food and beer in Szklarska Poręba', 'Tschechische Küche und Bier in Szklarska Poręba', 'Česká kuchyně a pivo ve Szklarské Porębě'],
    wstep: [
      'Na początek kulajda z grzybami, koperkiem i jajkiem. A potem ser. W Wyszynku podajemy go na dwa sposoby, z różnymi dodatkami.',
      'Start with kulajda, a creamy mushroom soup with dill and egg. Then try the cheese. We serve two Czech favourites with quite different sides.',
      'Zum Auftakt gibt es Kulajda, eine Pilzsuppe mit Dill und Ei. Danach kommt der Käse. Wir servieren zwei tschechische Klassiker mit ganz unterschiedlichen Beilagen.',
      'Na začátek kulajda s houbami, koprem a vejcem. A potom sýr. Ve Wyszynku připravujeme dvě české klasiky, každou s jinou přílohou.'
    ],
    naglowek: ['Hermelín czy smažený sýr?', 'Hermelín or smažený sýr?', 'Hermelín oder Smažený sýr?', 'Hermelín, nebo smažený sýr?'],
    opis: [
      'Jeśli chcesz podzielić się przekąską, wybierz Hermelín. Podajemy go prosto z pieca na żeliwnej patelni, a precel można maczać w ciepłym serze. Na większy głód polecamy smažený sýr z frytkami i sosem tatarskim.',
      'To share a starter, order Hermelín. It comes from the oven in a cast-iron pan. Tear off a piece of pretzel and dip it into the warm cheese. For a full meal, try smažený sýr with chips and tartare sauce.',
      'Zum Teilen empfehlen wir den Hermelín in der gusseisernen Pfanne. Brechen Sie ein Stück Brezel ab und tauchen Sie es in den warmen Käse. Für den großen Hunger gibt es Smažený sýr mit Pommes und Tatarensoße.',
      'Na společný předkrm se hodí Hermelín. Z trouby ho neseme na litinové pánvi a do teplého sýra si můžete namáčet kousky preclíku. Na větší hlad doporučujeme smažený sýr s hranolky a tatarkou.'
    ],
    dania: [2, 5, 23, 16], piwo: true
  },
  {
    slug: 'obiad-po-szrenicy',
    foto: 'wszystkie-zupy',
    alt: ['Zupy z karty Wyszynku', 'Soups from our menu', 'Suppen aus unserer Karte', 'Polévky z našeho jídelního lístku'],
    tytul: ['Gdzie zjeść po zejściu ze Szrenicy?', 'Where to eat after hiking up Szrenica', 'Einkehren nach dem Abstieg vom Reifträger', 'Kam na jídlo po sestupu ze Szrenice?'],
    wstep: [
      'Schodzisz ze Szrenicy do Szklarskiej Poręby? Jeszcze przed powrotem do centrum sprawdź, do której mamy dziś otwarte. Jeśli zejście się przedłużyło, zadzwoń i zapytaj o stolik.',
      'Heading back to Szklarska Poręba from Szrenica? Check today’s opening hours before walking into town. If the descent took longer than expected, call us about a table.',
      'Auf dem Rückweg von der Szrenica nach Szklarska Poręba? Prüfen Sie vor dem Weg ins Zentrum die heutigen Öffnungszeiten. Hat der Abstieg länger gedauert, rufen Sie uns wegen eines Tisches an.',
      'Vracíte se ze Szrenice do Szklarské Poręby? Než zamíříte do centra, ověřte si dnešní otevírací dobu. Pokud se sestup protáhl, zavolejte nám kvůli volnému stolu.'
    ],
    naglowek: ['Coś na rozgrzewkę', 'A warming meal', 'Etwas zum Aufwärmen', 'Něco na zahřátí'],
    opis: [
      'Na krótką przerwę proponujemy rosół z domowymi szpeclami i ciepły strudel. Po długim dniu na szlaku można zacząć od razu od golonki z chrzanem, kapustą i ciemnym chlebem.',
      'For a short break, try broth with homemade spaetzle and warm strudel. After a long day on the trail, go straight for pork knuckle with horseradish, sauerkraut and dark bread.',
      'Für die kurze Rast empfehlen wir Brühe mit hausgemachten Spätzle und warmen Strudel. Nach einem langen Wandertag gibt es Haxe mit Meerrettich, Sauerkraut und dunklem Brot.',
      'Na krátkou zastávku doporučujeme vývar s domácími špeclemi a teplý štrúdl. Po dlouhém dni na hřebenech můžete rovnou zkusit koleno s křenem, zelím a tmavým chlebem.'
    ],
    dania: [1, 25, 17], szlak: true
  }
];
