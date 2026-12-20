export const times = ['06:00', '07:00', '08:00', '09:00'];

export const demoGrounds = [
  {
    id: 'main-oval',
    name: 'Main Oval',
    stationName: 'Campus North Monitor',
    stationDistanceKm: 0.4,
    reportedAt: '2026-12-20T15:14:00+05:30',
    pm25ByTime: { '06:00': 24, '07:00': 21, '08:00': 29, '09:00': 35 },
  },
  {
    id: 'north-ground',
    name: 'North Ground',
    stationName: 'City West Monitor',
    stationDistanceKm: 6.8,
    reportedAt: '2026-12-20T12:26:00+05:30',
    pm25ByTime: { '06:00': 42, '07:00': 38, '08:00': 32, '09:00': 41 },
  },
  {
    id: 'east-nets',
    name: 'East Nets',
    stationName: 'East Road Monitor',
    stationDistanceKm: 2.1,
    reportedAt: '2026-12-20T14:26:00+05:30',
    pm25ByTime: { '06:00': 51, '07:00': 46, '08:00': 40, '09:00': 37 },
  },
];

export function getDemoSnapshot(time) {
  return demoGrounds.map((ground) => ({
    ...ground,
    pm25: ground.pm25ByTime[time],
  }));
}
