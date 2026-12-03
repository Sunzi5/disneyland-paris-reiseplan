import { mapViews } from './map-data.js';

const { stops } = mapViews.find(({ id }) => id === 'paris-saturday');
const { stops: [accommodation] } = mapViews.find(({ id }) => id === 'transfer');
const [eiffelTower, trocadero, citeIsland, notreDame, pontNeuf, cruisePier, louvre,
  tuileries, concorde, champsElysees, arc, sacreCoeur, moulinRouge] = stops;

const pin = ([, latitude, longitude]) => `${latitude},${longitude}`;
const home = pin(accommodation);
const valDEurope = 'Gare de Val d’Europe, Serris, France';
const etoile = 'Station Charles de Gaulle–Étoile, Paris';
const birHakeim = 'Station Bir-Hakeim, Paris';
const cite = 'Station de métro Cité, Paris';
const boat = 'Vedettes du Pont Neuf, 1 Square du Vert Galant, Paris';

function directions(mode, origin, destination, waypoints = []) {
  const url = new URL('https://www.google.com/maps/dir/');
  url.search = new URLSearchParams({ api: '1', origin, destination, travelmode: mode });
  if (waypoints.length) url.searchParams.set('waypoints', waypoints.join('|'));
  return url.href;
}

export const saturdayOverviewUrl = 'https://www.google.com/maps/d/viewer?mid=1BrDV89fSffl0bulvrdyas8CE3V6qVyc';

export const saturdayRoutes = [
  ['Unterkunft bis Val d’Europe', 'Zu Fuß', directions('walking', home, valDEurope)],
  ['Val d’Europe bis Charles de Gaulle–Étoile', 'RER A', directions('transit', valDEurope, etoile)],
  ['Charles de Gaulle–Étoile bis Bir-Hakeim', 'Métro 6', directions('transit', etoile, birHakeim)],
  ['Bir-Hakeim bis Trocadéro', 'Zu Fuß über den Eiffelturm', directions('walking', birHakeim, pin(trocadero), [pin(eiffelTower)])],
  ['Trocadéro bis Métro-Station Cité', 'Mit öffentlichen Verkehrsmitteln', directions('transit', pin(trocadero), cite)],
  ['Métro-Station Cité bis zum Bootsanleger', 'Zu Fuß über die Île de la Cité, Notre-Dame und Pont Neuf',
    directions('walking', cite, boat, [pin(citeIsland), pin(notreDame), pin(pontNeuf)])],
  ['Seine-Rundfahrt', 'Anbieter und Abfahrten ab Square du Vert-Galant', cruisePier[4]],
  ['Bootsanleger bis Louvre', 'Zu Fuß', directions('walking', boat, pin(louvre))],
  ['Louvre bis Arc de Triomphe', 'Zu Fuß durch die Tuilerien, über die Place de la Concorde und die Champs-Élysées',
    directions('walking', pin(louvre), pin(arc), [pin(tuileries), pin(concorde), pin(champsElysees)])],
  ['Arc de Triomphe bis Sacré-Cœur', 'Mit öffentlichen Verkehrsmitteln', directions('transit', pin(arc), pin(sacreCoeur))],
  ['Sacré-Cœur bis Moulin Rouge', 'Zu Fuß durch Montmartre', directions('walking', pin(sacreCoeur), pin(moulinRouge))],
  ['Moulin Rouge bis zur Unterkunft', 'Mit öffentlichen Verkehrsmitteln', directions('transit', pin(moulinRouge), home)]
];
