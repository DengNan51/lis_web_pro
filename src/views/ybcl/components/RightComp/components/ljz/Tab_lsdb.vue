<template>
  <div class="tab-lsdb-container py-4">
    <h4 class="text-base font-semibold mb-4">历史对比</h4>
  </div>
</template>

<script setup>
import { ref } from 'vue';


const props = defineProps({
  sampleData: { type: Object, default: null }
});
</script>