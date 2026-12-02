export const airportFeed = 'https://viennaairport.com/jart/prj3/va/data/flights/out.json';
export const gateFeed = 'https://raw.githubusercontent.com/Sunzi5/disneyland-paris-reiseplan/flight-gates/flight-gates.json';

export const flights = [
  { number: 'AF1139', date: '2027-01-06', departure: '12:50', arrival: '15:05', duration: '2 Std. 15 Min.' },
  { number: 'AF1239', date: '2027-01-10', departure: '06:15', arrival: '08:35', duration: '2 Std. 20 Min.' }
];

const hour = 60 * 60 * 1000;

export function gateWindow(flight, now) {
  const departure = Date.parse(`${flight.date}T${flight.departure}:00+01:00`);
  if (now < departure - 26 * hour) return 'upcoming';
  if (now > departure + 4 * hour) return 'past';
  return 'active';
}
