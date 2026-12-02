import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { airportFeed, flights, gateWindow } from '../../paris-and-disney/flight-data.mjs';

const viennaOffset = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Vienna', timeZoneName: 'longOffset' });
const viennaDepartures = flights.filter((flight) => flight.from.code === 'VIE');

export function gateSnapshot(monitor, now) {
  const timestamp = monitor?.sendDate;
  const isLocal = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(timestamp);
  const offset = viennaOffset.formatToParts(now).find(({ type }) => type === 'timeZoneName').value.slice(3);
  const sourceUpdated = Date.parse(isLocal ? `${timestamp}${offset}` : timestamp);
  if (!Array.isArray(monitor?.departure) || !Number.isFinite(sourceUpdated)
      || sourceUpdated < now - 20 * 60 * 1000 || sourceUpdated > now + 2 * 60 * 1000) {
    throw new Error('Vienna Airport departures data is missing or stale');
  }

  return {
    checkedAt: new Date(now).toISOString(),
    sourceUpdatedAt: new Date(sourceUpdated).toISOString(),
    flights: viennaDepartures.map((flight) => {
      const { number, date } = flight;
      const state = gateWindow(flight, now);
      if (state !== 'active') return { number, date, state, gate: null };
      const departure = monitor.departure.find((row) =>
        row.fn?.replace(/\s/g, '') === number &&
        row.schedule?.startsWith(`${date}T`) &&
        row.destinations?.some((destination) => destination.iataCode === flight.to.code)
      );
      if (!departure) return { number, date, state: 'not-listed', gate: null };
      const gate = departure.gate?.trim().toUpperCase();
      if (/^[A-Z]{1,2}\d{1,3}[A-Z]?$/.test(gate ?? '')) {
        return { number, date, state: 'published', gate };
      }
      return { number, date, state: 'waiting', gate: null };
    })
  };
}

async function run() {
  const now = Date.now();
  if (process.env.GITHUB_EVENT_NAME === 'schedule' && !viennaDepartures.some((flight) => gateWindow(flight, now) === 'active')) {
    console.log('Outside the gate monitoring windows.');
    return;
  }

  const response = await fetch(airportFeed, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`Vienna Airport returned HTTP ${response.status}`);
  const { monitor } = await response.json();
  const snapshot = gateSnapshot(monitor, now);
  await writeFile(process.argv[2], `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`Read ${monitor.departure.length} departures. Saved exact-date statuses for ${snapshot.flights.length} flights.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await run();
