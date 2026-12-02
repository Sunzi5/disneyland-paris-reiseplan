// Disney pins use guest-entrance or viewing-area coordinates from the official resort map.
// The two street addresses use France's national address geocoder.
export const mapForDay = {
  '2027-01-06': 'transfer',
  '2027-01-07': 'disneyland',
  '2027-01-08': 'adventure',
  '2027-01-09': 'paris-saturday',
  '2027-01-10': 'paris-sunday'
};

const disneyMap = {
  label: 'Offizielle Disney-Karte',
  url: 'https://www.disneylandparis.com/en-int/maps'
};
const ratp = {
  label: 'RATP-Verbindungen',
  url: 'https://www.ratp.fr/en/visiting-paris/transport-operating-hours-airport-links'
};
const chatelet = ['Châtelet–Les Halles', 48.8618, 2.3470, 'RER A, B und D. Umstieg zum Flughafen auf den RER B Richtung Aéroport Charles de Gaulle.'];
const cityLocker = ['City Locker Châtelet', 48.864584, 2.354317, '82 Rue des Gravilliers. Laut Anbieter täglich 08:00–22:00.', 'https://www.citylocker.paris/en/luggage-storage-in-paris/2-chatelet-luggage-locker.html'];
const accommodation = ['Unterkunft Bmyguest', 48.858676, 2.783269, '10 Cours du Rhin, 77700 Serris.', 'https://www.booking.com/hotel/fr/cours-du-rhin-disneyland-bmyguest-serris.de.html'];

export const mapViews = [
  {
    id: 'paris-saturday', label: 'Paris · Sa', title: 'Samstag in Paris',
    caption: 'Vom Eiffelturm über die Île de la Cité bis nach Montmartre.',
    source: { label: 'RATP-Stadtplan', url: 'https://www.ratp.fr/plans' },
    lines: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]],
    stops: [
      ['Eiffelturm', 48.85826, 2.29450, 'Auffahrt geplant. Zeiten und Tickets beim Eiffelturm prüfen.', 'https://ticket.toureiffel.paris/en'],
      ['Trocadéro', 48.86294, 2.28762, 'Aussicht vom Palais de Chaillot auf den Eiffelturm. Métro 6 und 9.'],
      ['Île de la Cité', 48.85504, 2.34771, 'Seineinsel mit Notre-Dame und Pont Neuf.'],
      ['Notre-Dame', 48.85297, 2.34990, 'Außenbesichtigung laut Reiseplan.'],
      ['Pont Neuf', 48.85718, 2.34137, 'Brücke an der Westspitze der Île de la Cité.'],
      ['Seine-Rundfahrt', 48.85734, 2.34020, 'Möglicher Einstieg für die einstündige Fahrt am Square du Vert-Galant.', 'https://vedettesdupontneuf.com/cruises/'],
      ['Louvre', 48.86058, 2.33763, 'Startpunkt für den Weg durch die Tuilerien.'],
      ['Jardin des Tuileries', 48.86365, 2.32670, 'Zwischen Louvre und Place de la Concorde.'],
      ['Place de la Concorde', 48.86556, 2.32116, 'Am östlichen Ende der Champs-Élysées.'],
      ['Champs-Élysées', 48.86925, 2.30791, 'Von der Place de la Concorde Richtung Arc de Triomphe.'],
      ['Arc de Triomphe', 48.87379, 2.29503, 'An der Place Charles de Gaulle.'],
      ['Sacré-Cœur und Montmartre', 48.88670, 2.34307, 'Aussicht über Paris, danach Abendessen in Montmartre.'],
      ['Moulin Rouge', 48.88413, 2.33229, 'Letzter Stopp laut Reiseplan.']
    ]
  },
  {
    id: 'paris-sunday', label: 'Paris · So', title: 'Sonntag in Paris',
    caption: 'Gepäck abgeben, Opéra und Dachterrasse besuchen, zurück zum RER.',
    source: { label: 'RER B zum Flughafen', url: 'https://www.bonjour-ratp.fr/aeroports/roissy-charles-de-gaulle/acces/rer/' },
    lines: [[1, 2, 3, 4, 2, 1]],
    stops: [
      chatelet,
      cityLocker,
      ['Opéra Garnier', 48.87195, 2.33160, 'Palais Garnier an der Place de l’Opéra.'],
      ['Galeries Lafayette Haussmann', 48.87364, 2.33218, 'Besuch und Dachterrasse.']
    ]
  },
  {
    id: 'disneyland', label: 'Disneyland Park', title: 'Donnerstag im Disneyland Park',
    caption: 'Die Tagesroute verbindet die Themenbereiche. Weitere Pins markieren Attraktionen.',
    source: disneyMap,
    lines: [[1, 2, 3, 4, 5, 6]],
    stops: [
      ['Main Street U.S.A.', 48.87133, 2.77895, 'Hauptstraße ab dem Eingang.'],
      ['Adventureland', 48.87274, 2.77316, 'Orientierungspunkt an Adventure Isle.'],
      ['Frontierland', 48.87155, 2.77561, 'Wilder Westen mit Big Thunder Mountain und Phantom Manor.'],
      ['Fantasyland', 48.87391, 2.77517, 'Orientierungspunkt am Carrousel de Lancelot.'],
      ['Discoveryland', 48.87349, 2.77846, 'Orientierungspunkt am Orbitron.'],
      ['Disney Tales of Magic', 48.87262, 2.77676, 'Abendshow am Schloss und an Main Street.', 'https://www.disneylandparis.com/en-gb/entertainment/nighttime-spectacular'],
      ['Liberty Arcade', 48.87115, 2.77799, 'Westliche Passage parallel zur Main Street.'],
      ['Discovery Arcade', 48.87166, 2.77877, 'Östliche Passage parallel zur Main Street.'],
      ['Pirates of the Caribbean', 48.87349, 2.77338, 'Bootsfahrt in Adventureland.'],
      ['Indiana Jones and the Temple of Peril', 48.87243, 2.77203, 'Achterbahn in Adventureland.'],
      ['Pirate Galleon', 48.87293, 2.77362, 'Begehbares Piratenschiff.'],
      ['Aladdin-Rundgang', 48.87244, 2.77542, 'Le Passage Enchanté d’Aladdin.'],
      ['Big Thunder Mountain', 48.87153, 2.77479, 'Achterbahn in Frontierland.'],
      ['Phantom Manor', 48.87098, 2.77683, 'Geisterbahn in Frontierland.'],
      ['Thunder Mesa Riverboat Landing', 48.87117, 2.77656, 'Anleger für den Schaufelraddampfer.'],
      ['Dornröschenschloss', 48.87306, 2.77631, 'Schloss mit Galerie.'],
      ['Drachenhöhle', 48.87308, 2.77592, 'La Tanière du Dragon unter dem Schloss.'],
      ['Peter Pan’s Flight', 48.87384, 2.77408, 'Dark Ride in Fantasyland.'],
      ['Pinocchio', 48.87355, 2.77516, 'Les Voyages de Pinocchio.'],
      ['Schneewittchen', 48.87345, 2.77530, 'Blanche-Neige et les Sept Nains.'],
      ['Alice im Wunderland Labyrinth', 48.87446, 2.77452, 'Alice’s Curious Labyrinth.'],
      ['It’s a Small World', 48.87469, 2.77608, 'Bootsfahrt in Fantasyland.'],
      ['Mad Hatter’s Tea Cups', 48.87437, 2.77503, 'Teetassen-Karussell.'],
      ['Dumbo', 48.87415, 2.77461, 'Fahrgeschäft in Fantasyland.'],
      ['Buzz Lightyear Laser Blast', 48.87343, 2.77795, 'Interaktiver Dark Ride in Discoveryland.'],
      ['Star Tours', 48.87468, 2.77878, '3D-Flugsimulator.'],
      ['Star Wars Hyperspace Mountain', 48.87365, 2.77886, 'Indoor-Achterbahn.'],
      ['Autopia', 48.87342, 2.77880, 'Autofahrt in Discoveryland.']
    ]
  },
  {
    id: 'adventure', label: 'Adventure World', title: 'Freitag in Disney Adventure World',
    caption: 'Von Adventure Way und Arendelle über Pixar und Marvel zur Abendshow.',
    source: disneyMap,
    lines: [[1, 2, 3, 4, 5, 6]],
    stops: [
      ['Adventure Way · Rapunzel Tangled Spin', 48.86615, 2.77663, 'Rundfahrt und Promenade mit Gärten.'],
      ['World of Frozen · Frozen Ever After', 48.86411, 2.77351, 'Bootsfahrt und Dorf Arendelle.'],
      ['Worlds of Pixar · Ratatouille', 48.86757, 2.77622, '4D-Attraktion an der Place de Rémy.'],
      ['World Premiere Plaza', 48.86786, 2.78004, 'Eingangsbereich und Bühnenprogramm.'],
      ['Avengers Campus · Flight Force', 48.86545, 2.77941, 'Indoor-Achterbahn.'],
      ['Adventure Bay · Disney Cascade of Lights', 48.86523, 2.77519, 'Aussichtspunkt für die Abendshow am See.'],
      ['Crush’s Coaster', 48.86804, 2.77814, 'Achterbahn zu Findet Nemo.'],
      ['Cars ROAD TRIP', 48.86652, 2.77502, 'Themenfahrt.'],
      ['Cars Quatre Roues Rallye', 48.86773, 2.77785, 'Fahrgeschäft in Worlds of Pixar.'],
      ['RC Racer', 48.86690, 2.77665, 'Toy Story Playland.'],
      ['Toy Soldiers Parachute Drop', 48.86719, 2.77723, 'Toy Story Playland.'],
      ['Slinky Dog Zigzag Spin', 48.86714, 2.77696, 'Toy Story Playland.'],
      ['Tower of Terror', 48.86675, 2.77877, 'Freifallturm.'],
      ['Mickey and the Magician', 48.86812, 2.77917, 'Animagique Theater. Disney listet die Show bis einschließlich 10. Januar 2027.', 'https://www.disneylandparis.com/en-int/entertainment/shows-and-parades'],
      ['TOGETHER: A Pixar Musical Adventure', 48.86727, 2.78023, 'Bühnenshow im Studio Theater.'],
      ['Fliegender Teppich Aladdin', 48.86829, 2.77835, 'Les Tapis Volants.'],
      ['Spider-Man W.E.B. Adventure', 48.86611, 2.77937, 'Interaktive Attraktion im Avengers Campus.']
    ]
  },
  {
    id: 'transfer', label: 'Transfers', title: 'Bahnhöfe, Flughafen und Unterkunft',
    caption: 'Verbindungen im Überblick: RER A über Val d’Europe, RER B zum Flughafen und TGV ab Chessy.',
    source: ratp,
    lines: [[1, 2], [2, 3, 4], [4, 5], [2, 5], [5, 6]],
    stops: [
      accommodation,
      ['Marne-la-Vallée–Chessy', 48.87008, 2.78293, 'RER A und TGV. Der Bahnhof liegt neben den beiden Parks.', 'https://www.sncf-connect.com/en-en/train/route/roissy-charles-de-gaulle/marne-la-vallee-chessy'],
      ['Val d’Europe', 48.85554, 2.77354, 'RER A für Fahrten von Serris in die Pariser Innenstadt.'],
      chatelet,
      ['Aéroport Charles de Gaulle 2–TGV', 49.00347, 2.57112, 'RER-B-Endstation und TGV-Bahnhof bei Terminal 2.'],
      ['CDG Terminal 2F', 49.00435, 2.57955, 'Vom Bahnhof CDG 2–TGV etwa 10 Minuten zu Fuß.', 'https://www.parisaeroport.fr/docs/default-source/passager-fichiers/plans/terminal_2f-2g.pdf'],
      ['Disney Village', 48.86899, 2.78527, 'Restaurants und Shops außerhalb des Parkbereichs.']
    ]
  }
];
