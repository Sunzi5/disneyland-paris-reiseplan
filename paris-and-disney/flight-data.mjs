export const airportFeed = 'https://viennaairport.com/jart/prj3/va/data/flights/out.json';
export const gateFeed = 'https://raw.githubusercontent.com/Sunzi5/disneyland-paris-reiseplan/flight-gates/flight-gates.json';

const vienna = { city: 'Wien', code: 'VIE', name: 'Flughafen Wien-Schwechat', terminal: '1' };
const paris = { city: 'Paris', code: 'CDG', name: 'Paris–Charles de Gaulle', terminal: '2F' };

export const flights = [
  {
    number: 'AF1139', date: '2027-01-06', departure: '12:50', arrival: '15:05', duration: '2 Std. 15 Min.',
    from: vienna, to: paris, checkIn: 'Derzeit Schalter 151–162',
    scheduleUrl: 'https://www.flight.info/AF1139'
  },
  {
    number: 'AF1238', date: '2027-01-10', departure: '20:50', arrival: '22:50', duration: '2 Std.',
    from: paris, to: vienna, checkIn: 'Schalter laut Abflugtafel',
    scheduleUrl: 'https://flyteam.jp/en/airline_route/cdg_vie/flight_schedule/2027/01/10',
    gateStatusUrl: 'https://wwws.airfrance.at/en/flight-status'
  }
];

const hour = 60 * 60 * 1000;

export function gateWindow(flight, now) {
  const departure = Date.parse(`${flight.date}T${flight.departure}:00+01:00`);
  if (now < departure - 26 * hour) return 'upcoming';
  if (now > departure + 4 * hour) return 'past';
  return 'active';
}
