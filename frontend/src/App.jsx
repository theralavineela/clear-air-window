import { useEffect, useMemo, useState } from 'react';
import { getDemoSnapshot, times } from './demoData';

const API_URL = import.meta.env.VITE_API_URL;

function ageLabel(reportedAt) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(reportedAt).getTime()) / 60000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} hr${hours === 1 ? '' : 's'} ago`;
}

function quality(pm25) {
  if (pm25 <= 35) return { label: 'Good for practice', className: 'good' };
  if (pm25 <= 50) return { label: 'Use caution', className: 'caution' };
  return { label: 'Poor air', className: 'poor' };
}

function GroundCard({ ground, selected, onSelect }) {
  const status = quality(ground.pm25);
  return (
    <button
      className={`ground-card ${selected ? 'selected' : ''}`}
      onClick={() => onSelect(ground.id)}
      type="button"
    >
      <div className="ground-top">
        <span className={`status-dot ${status.className}`} />
        <span className="ground-name">{ground.name}</span>
        <span className="pm25">{ground.pm25} <small>PM2.5</small></span>
      </div>
      <strong className={status.className}>{status.label}</strong>
      <div className="station-row">
        <span>{ground.stationName}</span>
        <span>{ground.stationDistanceKm} km away</span>
      </div>
      <div className="reported">
        Last reported <b>{ageLabel(ground.reportedAt)}</b>
      </div>
    </button>
  );
}

export default function App() {
  const [time, setTime] = useState('07:00');
  const [selectedId, setSelectedId] = useState('main-oval');
  const [readings, setReadings] = useState(() => getDemoSnapshot('07:00'));
  const [source, setSource] = useState(API_URL ? 'Loading AWS...' : 'Demo data');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!API_URL) {
        setReadings(getDemoSnapshot(time));
        setSource('Demo data');
        return;
      }
      try {
        const response = await fetch(`${API_URL.replace(/\/$/, '')}/`);
        if (!response.ok) throw new Error('AWS request failed');
        const body = await response.json();
        if (active) {
          setReadings(body.readings);
          setSource('AWS live data');
        }
      } catch {
        if (active) {
          setReadings(getDemoSnapshot(time));
          setSource('AWS unavailable · demo fallback');
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [time]);

  const selected = useMemo(
    () => readings.find((ground) => ground.id === selectedId) ?? readings[0],
    [readings, selectedId],
  );

  const best = useMemo(
    () => [...readings].sort((a, b) => a.pm25 - b.pm25)[0],
    [readings],
  );

  return (
    <main>
      <header>
        <div>
          <p className="eyebrow">CAMPUS CRICKET · WINTER SMOG</p>
          <h1>Clear Air Window</h1>
          <p className="subtitle">Find a safer practice slot before the haze settles.</p>
        </div>
        <span className="source">{source}</span>
      </header>

      <section className="time-panel">
        <div>
          <span className="label">PRACTICE TIME</span>
          <strong>{time}</strong>
        </div>
        <div className="time-list">
          {times.map((option) => (
            <button
              key={option}
              className={option === time ? 'active' : ''}
              onClick={() => setTime(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>
      </section>

      <section className="recommendation">
        <span className="label">BEST WINDOW</span>
        <h2>{best?.name} at {time}</h2>
        <p>
          PM2.5 is <b>{best?.pm25}</b> μg/m³. The nearest station is
          {' '}{best?.stationDistanceKm} km away and reported {ageLabel(best?.reportedAt)}.
        </p>
      </section>

      <section>
        <div className="section-heading">
          <h3>Compare grounds</h3>
          <span>Lower PM2.5 is better</span>
        </div>
        <div className="ground-list">
          {readings.map((ground) => (
            <GroundCard
              key={ground.id}
              ground={ground}
              selected={ground.id === selected?.id}
              onSelect={setSelectedId}
            />
          ))}
        </div>
      </section>

      <footer>
        <span>PM2.5 guide: ≤35 good · 36–50 caution · &gt;50 poor</span>
        <span>Readings are for demo planning, not medical advice.</span>
      </footer>
    </main>
  );
}
