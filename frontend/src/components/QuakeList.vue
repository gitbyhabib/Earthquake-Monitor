<template>
  <div class="p-2">
    <ul v-if="quakes && quakes.length">
      <li
        v-for="q in quakes"
        :key="q.id"
        class="py-2 border-b hover:bg-gray-50 transition-colors"
      >
        <div class="flex justify-between items-center">
          <div>
            <div class="text-sm font-medium">
              <b>M{{ q.magnitude }}</b> — {{ q.place }}
            </div>
            <div class="text-xs text-gray-500">{{ formatTime(q.time) }}</div>
          </div>
          <div class="text-right">
            <div v-if="q.isAlerted" class="text-red-600 font-bold">ALERT</div>
            <div class="text-xs text-gray-600">
              {{ q.coords[1].toFixed(3) }}, {{ q.coords[0].toFixed(3) }}
            </div>
          </div>
        </div>
      </li>
    </ul>

    <div v-else class="text-gray-500 text-center py-4">
      No earthquakes to display
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from "vue";

interface Quake {
  id: string | number;
  coords: [number, number];
  magnitude: number;
  place: string;
  time: number;
  isAlerted?: boolean;
}

const props = defineProps<{ quakes: Quake[] }>();

function formatTime(ms: number) {
  return new Date(ms).toLocaleString();
}
</script>

<style scoped>
ul {
  max-height: 400px;
  overflow-y: auto;
}
</style>
