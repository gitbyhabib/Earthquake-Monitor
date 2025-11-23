<template>
  <div id="map" class="w-full h-full"></div>
</template>

<script setup lang="ts">
import { onMounted, watch, ref } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Quake {
  coords: [number, number]; // [lon, lat]
  magnitude: number;
  place: string;
  time: number;
  isAlerted?: boolean;
}

const props = defineProps<{ quakes: Quake[] }>();
const mapRef = ref<L.Map | null>(null);
let markersLayer: L.LayerGroup;

onMounted(() => {
  mapRef.value = L.map("map").setView([23.8, 90.4], 6);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
    mapRef.value
  );
  markersLayer = L.layerGroup().addTo(mapRef.value);
  drawMarkers();
});

watch(
  () => props.quakes,
  () => {
    drawMarkers();
  },
  { deep: true }
);

function drawMarkers() {
  if (!mapRef.value) return;
  markersLayer.clearLayers();
  for (const q of props.quakes) {
    const [lon, lat] = q.coords;
    const mag = q.magnitude || 0;
    const radius = Math.max(6000, mag * 4000); // scale for visibility
    const circle = L.circle([lat, lon], {
      radius,
      weight: 1,
      fillOpacity: 0.4,
      color: q.isAlerted ? "red" : "blue",
    });
    circle.bindPopup(
      `<b>M${mag}</b> — ${q.place}<br>${new Date(q.time).toLocaleString()}`
    );
    circle.addTo(markersLayer);
  }
}
</script>

<style scoped>
#map {
  height: 100%;
  width: 100%;
}
</style>
