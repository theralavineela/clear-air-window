import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, ScanCommand } from '@aws-sdk/lib-dynamodb';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const GROUNDS = [
  {
    id: 'main-oval',
    name: 'Main Oval',
    latitude: 28.6139,
    longitude: 77.2090,
    station: { name: 'Campus North Monitor', latitude: 28.6144, longitude: 77.2094 },
  },
  {
    id: 'north-ground',
    name: 'North Ground',
    latitude: 28.6250,
    longitude: 77.2190,
    station: { name: 'City West Monitor', latitude: 28.5900, longitude: 77.1750 },
  },
];

function distanceKm(from, to) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const latitudeDelta = radians(to.latitude - from.latitude);
  const longitudeDelta = radians(to.longitude - from.longitude);
  const a =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(from.latitude)) *
      Math.cos(radians(to.latitude)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function fetchReading(ground) {
  const url =
    'https://air-quality-api.open-meteo.com/v1/air-quality' +
    `?latitude=${ground.station.latitude}` +
    `&longitude=${ground.station.longitude}` +
    '&current=pm2_5,pm10&timezone=auto';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo returned ${response.status}`);
  }
  const body = await response.json();
  return {
    pm25: Number(body.current?.pm2_5),
    pm10: Number(body.current?.pm10),
    reportedAt: body.current?.time,
  };
}

async function ingest() {
  const timestamp = new Date().toISOString();
  await Promise.all(
    GROUNDS.map(async (ground) => {
      const reading = await fetchReading(ground);
      await client.send(
        new PutCommand({
          TableName: process.env.TABLE_NAME,
          Item: {
            pk: `GROUND#${ground.id}`,
            sk: 'LATEST',
            id: ground.id,
            name: ground.name,
            groundId: ground.id,
            groundName: ground.name,
            stationName: ground.station.name,
            stationDistanceKm: Number(distanceKm(ground, ground.station).toFixed(1)),
            pm25: reading.pm25,
            pm10: reading.pm10,
            reportedAt: reading.reportedAt,
            updatedAt: timestamp,
          },
        }),
      );
    }),
  );
  return { ingested: GROUNDS.length };
}

async function readLatest() {
  const result = await client.send(
    new ScanCommand({
      TableName: process.env.TABLE_NAME,
      FilterExpression: 'sk = :latest',
      ExpressionAttributeValues: { ':latest': 'LATEST' },
    }),
  );
  return (result.Items ?? []).sort((a, b) => a.groundName.localeCompare(b.groundName));
}

export async function handler(event) {
  const method = event?.requestContext?.http?.method;
  if (method === 'GET') {
    const readings = await readLatest();
    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({ readings }),
    };
  }

  const result = await ingest();
  return {
    statusCode: 200,
    body: JSON.stringify(result),
  };
}
