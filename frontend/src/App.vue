<template>
  <div class="h-screen w-screen flex flex-col">
    <header class="p-4 bg-blue-600 text-white text-xl font-bold">
      Bangladesh Earthquake Monitor
    </header>

    <div class="p-4 flex items-center gap-2">
      <label>
        Alert Threshold (M)
        <input
          type="number"
          v-model.number="threshold"
          class="border rounded p-1 w-16"
        />
      </label>
      <button
        @click="saveThreshold"
        class="px-2 py-1 bg-blue-600 text-white rounded"
      >
        Save
      </button>
    </div>

    <div class="flex-1 flex gap-2 p-2">
      <div class="flex-1">
        <MapView :quakes="filteredQuakes" />
      </div>
      <div class="w-96">
        <QuakeList :quakes="filteredQuakes" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from "vue";
import axios from "axios";
import MapView from "./components/MapView.vue";
import QuakeList from "./components/QuakeList.vue";

interface Quake {
  id: string | number;
  coords: [number, number]; // [lon, lat]
  magnitude: number;
  place: string;
  time: number;
  isAlerted?: boolean;
}

const quakes = ref<Quake[]>([]);
const threshold = ref<number>(5);

// Update alert status when threshold changes
watch(threshold, (newVal) => {
  quakes.value = quakes.value.map((q) => ({
    ...q,
    isAlerted: q.magnitude >= newVal,
  }));
});

const filteredQuakes = computed(() =>
  quakes.value.filter((q) => q.magnitude >= threshold.value)
);

function saveThreshold() {
  console.log("Threshold saved:", threshold.value);
}

onMounted(async () => {
  try {
    const res = await axios.get("http://localhost:3000/api/earthquakes");
    quakes.value = res.data.map((q: any) => ({
      id: q.id,
      coords: [q.geometry.coordinates[0], q.geometry.coordinates[1]], // [lon, lat]
      magnitude: q.properties.mag,
      place: q.properties.place,
      time: q.properties.time,
      isAlerted: (q.properties.mag || 0) >= threshold.value,
    }));
  } catch (err) {
    console.error("Failed to fetch earthquakes:", err);
  }
});
</script>
