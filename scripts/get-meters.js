import 'dotenv/config';
import crypto from 'node:crypto';

const token = process.env.SWITCHBOT_TOKEN;
const secret = process.env.SWITCHBOT_SECRET;

if (!token || !secret) {
  console.error('SWITCHBOT_TOKEN / SWITCHBOT_SECRET が未設定です');
  process.exit(1);
}

function buildHeaders() {
  const t = Date.now().toString();
  const nonce = crypto.randomUUID();
  const data = token + t + nonce;
  const sign = crypto
    .createHmac('sha256', secret)
    .update(data)
    .digest('base64');

  return {
    Authorization: token,
    sign,
    nonce,
    t,
    'Content-Type': 'application/json'
  };
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: buildHeaders() });
  const json = await res.json();

  if (!res.ok || json.statusCode !== 100) {
    throw new Error(`API error: ${JSON.stringify(json)}`);
  }

  return json;
}

async function main() {
  const devicesRes = await fetchJson('https://api.switch-bot.com/v1.1/devices');
  const deviceList = devicesRes.body.deviceList ?? [];

  const meterTypes = new Set([
    'Meter',
    'MeterPlus',
    'WoIOSensor',
    'MeterPro',
    'MeterPro(CO2)'
  ]);

  const meters = deviceList.filter(d => meterTypes.has(d.deviceType));

  for (const device of meters) {
    const statusRes = await fetchJson(
      `https://api.switch-bot.com/v1.1/devices/${device.deviceId}/status`
    );

    const body = statusRes.body;
    console.log({
      name: device.deviceName,
      id: device.deviceId,
      type: device.deviceType,
      temperature: body.temperature,
      humidity: body.humidity,
      battery: body.battery
    });
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
