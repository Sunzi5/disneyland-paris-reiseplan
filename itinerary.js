import { flights } from './flight-data.mjs';

const [initialFlight, returnFlight] = flights;
const linzDeparture = '09:00';
export const tripStart = `${initialFlight.date}T${linzDeparture}:00+01:00`;

// The itinerary follows the travel plan, with flight times from the published schedule.
export const days = [
  {
    date: '06.01.', iso: initialFlight.date, weekday: 'Mittwoch', title: 'Anreise', icon: 'plane',
    stops: [
      ['Abfahrt Linz', '', linzDeparture],
      ['Mazur-Parkplatz', 'Anschließend mit dem Mazur-Shuttle zum Terminal.', '', {
        address: 'Hainburger Bundesstraße 143, 2320 Schwechat',
        label: 'Anfahrt zum Mazur-Parkplatz',
        url: 'https://mazur-parken.at/?page_id=3#anfahrt'
      }],
      ['Abflug Wien', 'Air France AF 1139 · Terminal 1', initialFlight.departure],
      ['Ankunft Paris Charles de Gaulle', 'Flughafen CDG · Terminal 2F', initialFlight.arrival],
      ['Fahrt zur Unterkunft', 'Direkt per TGV ab CDG 2 bis Marne-la-Vallée–Chessy ist eine Option. Von dort weiter nach Serris. Shuttle oder Taxi sind Alternativen.'],
      ['Abend in Disney Village', 'Ausruhen oder eventuell essen gehen und durch Disney Village schlendern. Kein Parkticket nötig.']
    ]
  },
  {
    date: '07.01.', iso: '2027-01-07', weekday: 'Donnerstag', title: 'Disneyland Park', icon: 'sparkles',
    stops: [
      ['Main Street U.S.A.', 'Durch die Hauptstraße schlendern und Fotos machen.'],
      ['Adventureland', 'Pirates of the Caribbean und Indiana Jones.'],
      ['Frontierland', 'Big Thunder Mountain und Phantom Manor.'],
      ['Fantasyland', 'Schloss, Peter Pan, Pinocchio und Schneewittchen.'],
      ['Discoveryland', 'Star Wars, Buzz Lightyear und weitere Attraktionen.'],
      ['Disney Tales of Magic', 'Abendshow mit Feuerwerk am Schloss oder auf der Central Plaza.']
    ]
  },
  {
    date: '08.01.', iso: '2027-01-08', weekday: 'Freitag', title: 'Disney Adventure World', icon: 'sparkles',
    stops: [
      ['Adventure Way', 'Rapunzel Tangled Spin und Tangled Garden.'],
      ['World of Frozen', 'Direkt weiter zu Frozen Ever After. Die Show A Celebration in Arendelle kehrt laut Disney am 3. April 2027 zurück.'],
      ['Worlds of Pixar', 'Ratatouille, Crush’s Coaster, Cars und Toy Story.'],
      ['World Premiere Plaza', 'Tower of Terror, Mickey and the Magician und die Pixar-Show.'],
      ['Marvel Avengers Campus', 'Avengers Assemble: Flight Force und Spider-Man.'],
      ['Disney Cascade of Lights', 'Abendshow an Adventure Bay am Ende des Adventure Way.']
    ]
  },
  {
    date: '09.01.', iso: '2027-01-09', weekday: 'Samstag', title: 'Sightseeing in Paris', icon: 'pin',
    stops: [
      ['Fahrt nach Paris und Frühstück', 'RER A ab Val d’Europe bis Charles de Gaulle–Étoile. Von dort bringt euch die Métro 6 nach Bir-Hakeim für den Eiffelturm.'],
      ['Eiffelturm und Trocadéro', 'Auf den Eiffelturm fahren, Aussicht vom Trocadéro genießen und Baguette-Schwertkampf.'],
      ['Île de la Cité, Notre-Dame und Pont Neuf', 'Eine Stunde auf der Seine fahren und danach Mittag essen.'],
      ['Vom Louvre zum Arc de Triomphe', 'Über den Jardin des Tuileries, die Place de la Concorde und die Champs-Élysées.'],
      ['Montmartre und Sacré-Cœur', 'Abendessen in Montmartre.'],
      ['Moulin Rouge', 'Anschließend zurück zur Unterkunft.']
    ]
  },
  {
    date: '10.01.', iso: '2027-01-10', weekday: 'Sonntag', title: 'Paris und Heimreise', icon: 'plane',
    stops: [
      ['Frühstück und Fahrt nach Paris', 'RER A ab Val d’Europe nach Châtelet–Les Halles. City Locker liegt in der 82 Rue des Gravilliers.', '', {
        label: 'City Locker Châtelet',
        url: 'https://www.citylocker.paris/en/luggage-storage-in-paris/2-chatelet-luggage-locker.html'
      }],
      ['Opéra Garnier und Galeries Lafayette', 'Bummeln, die Aussicht von der Dachterrasse genießen und Mittag essen. Eventuell weitere Stopps (Schneckenmarkt?).'],
      ['Gepäck wieder abholen', 'Ab Châtelet–Les Halles mit der RER B Richtung Aéroport Charles de Gaulle 2–TGV.'],
      ['AF 1238 · Abflug Paris', `Paris–Charles de Gaulle · Terminal ${returnFlight.from.terminal}`, returnFlight.departure],
      ['AF 1238 · Ankunft Wien', `Flughafen Wien-Schwechat · Terminal ${returnFlight.to.terminal}`, returnFlight.arrival]
    ]
  }
];

export const areas = [
  {
    id: 'park', label: 'Disneyland Park', groups: [
      ['Main Street U.S.A.', 'Eingang und Hauptstraße', [
        ['Liberty Arcade mit Statue und Discovery Arcade'],
        ['Blick aufs Schloss'],
        ['Disney Tales of Magic', 'Feuerwerkshow', true]
      ]],
      ['Adventureland', 'Piraten, Dschungel und Orient', [
        ['Pirates of the Caribbean', 'Bootsfahrt', true],
        ['Indiana Jones and the Temple of Peril', 'Achterbahn', true],
        ['Adventure Isle'], ['Pirate Galleon', 'Begehbares Piratenschiff'], ['Aladdin-Rundgang']
      ]],
      ['Frontierland', 'Wilder Westen', [
        ['Big Thunder Mountain', 'Achterbahn', true], ['Phantom Manor', 'Geisterbahn', true],
        ['Thunder Mesa Riverboat Landing', 'Schaufelraddampfer'], ['Frontierland Theatre']
      ]],
      ['Fantasyland', 'Disney-Klassiker', [
        ['Dornröschenschloss', 'Auch von innen'], ['Drachenhöhle', 'La Tanière du Dragon'],
        ['Peter Pan’s Flight', 'Dark Ride', true], ['Pinocchio', 'Dark Ride', true],
        ['Schneewittchen', 'Dark Ride', true], ['Alice im Wunderland Labyrinth'],
        ['It’s a Small World', 'Bootsfahrt', true], ['Mad Hatter’s Tea Cups', 'Karussell', true],
        ['Dumbo', 'Fahrgeschäft']
      ]],
      ['Discoveryland', '', [
        ['Buzz Lightyear Laser Blast', 'Dark Ride', true], ['Orbitron', 'Fahrgeschäft'],
        ['Star Tours: The Adventures Continue', '3D-Simulator'],
        ['Star Wars Hyperspace Mountain', 'Indoor-Achterbahn', true],
        ['Mickey’s PhilharMagic'], ['Autopia', 'Autofahrt', true]
      ]]
    ]
  },
  {
    id: 'adventure', label: 'Disney Adventure World', groups: [
      ['Adventure Way', 'Promenade', [
        ['Rapunzel – Neu verföhnt', 'Rundfahrt', true], ['Tangled Garden'], ['Toy Story Garden']
      ]],
      ['World of Frozen', '', [
        ['Frozen Ever After', 'Bootsfahrt', true], ['Begehbare Frozen-Welt'], ['A Celebration in Arendelle', 'Laut Disney wieder ab 3. April 2027']
      ]],
      ['Worlds of Pixar', '', [
        ['Ratatouille', '4D-Dark-Ride', true], ['Crush’s Coaster', 'Findet Nemo · Achterbahn', true],
        ['Cars Themenfahrt durch die Welt von Cars', '', true], ['Cars Quatro Roues Rallye'],
        ['Toy Story', '', false, ['RC Racer', 'Toy Soldiers Parachute Drop', 'Slinky Dog Zigzag Spin', 'Toy Story Garden']]
      ]],
      ['World Premiere Plaza', '', [
        ['The Twilight Zone Tower of Terror', 'Freifall', true], ['Fliegender Teppich Aladdin'],
        ['Mickey and the Magician', 'Bühnenshow'], ['Together: a Pixar Musical Adventure']
      ]],
      ['Marvel Avengers Campus', '', [
        ['Avengers Assemble: Flight Force', 'Indoor-Achterbahn', true], ['Spider-Man W.E.B. Adventure']
      ]],
      ['Adventure Bay', '', [
        ['Disney Cascade of Lights', 'Abendshow mit Feuerwerk und Wasserprojektionen', true]
      ]]
    ]
  },
  {
    id: 'village', label: 'Disney Village', groups: [
      ['Disney Village', 'Ohne Parkticket zugänglich', [
        ['Frei zugänglicher Bereich außerhalb der Disney Parks'], ['Restaurants'], ['Shops']
      ]]
    ]
  },
  {
    id: 'paris', label: 'Paris City', groups: [
      ['Sehenswürdigkeiten in Paris', '', [
        ['Arc de Triomphe de l’Étoile'], ['Champs-Élysées', 'Bis zur Place de la Concorde'],
        ['Jardin des Tuileries', 'Richtung Louvre'], ['Louvre'], ['Notre-Dame', 'Von außen'],
        ['Seine-Rundfahrt mit dem Boot', 'Eventuell'], ['Pont Neuf'], ['Île de la Cité', 'Binneninsel in der Seine'],
        ['Moulin Rouge'], ['Eiffelturm', 'Mit Auffahrt · Reservierung empfohlen'],
        ['Eiffelturm bei Nacht', 'Eventuell'], ['Trocadéro'],
        ['Opéra und Galeries Lafayette', 'Mit Dachterrasse'], ['Montmartre und Sacré-Cœur']
      ]]
    ]
  }
];
