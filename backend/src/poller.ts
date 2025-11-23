import axios from "axios";
import { Quake } from "./types";
import { inBangladesh } from "./utils";
import dotenv from "dotenv";
import { sendAlertsForQuake } from "./alerts";

dotenv.config();

const USGS_FEED = process.env.USGS_FEED || "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_hour.geojson";
const POLL_INTERVAL_MS = Number(process.env.POLL_INTERVAL_MS || 10000);
const ALERT_MAG_THRESHOLD = Number(process.env.ALERT_MAG_THRESHOLD || 5.0);

// In-memory store of recent quakes
const recent: Map<string, Quake> = new Map();

export function getRecentQuakes() {
  // return newest-first array
  return Array.from(recent.values()).sort((a,b) => b.time - a.time);
}

async function pollOnce() {
  try {
    const res = await axios.get(USGS_FEED, { timeout: 5000 });
    const features = res.data?.features || [];
    for (const f of features) {
      const id = f.id;
      const mag = f.properties?.mag;
      const place = f.properties?.place || "";
      const time = f.properties?.time || Date.now();
      const coords = f.geometry?.coordinates as [number, number, number];
      const lon = coords[0], lat = coords[1];

      // filter to Bangladesh bounding box (customize in utils.ts)
      if (!inBangladesh(lat, lon)) continue;

      if (!recent.has(id)) {
        const q: Quake = {
          id,
          magnitude: mag,
          place,
          time,
          url: f.properties?.url,
          coords
        };
        recent.set(id, q);

        // prune older than 48 hours
        const cutoff = Date.now() - 48*60*60*1000;
        for (const [k, v] of recent) if (v.time < cutoff) recent.delete(k);

        // alert logic
        if (q.magnitude >= ALERT_MAG_THRESHOLD) {
          // mark and notify
          q.isAlerted = true;
          sendAlertsForQuake(q).catch(err => console.error("alert send failed", err));
        }
      }
    }
  } catch (err: any) {
    console.error("poll error", err.message || err);
  }
}

export function startPolling() {
  // initial poll
  pollOnce();
  setInterval(pollOnce, POLL_INTERVAL_MS);
}
