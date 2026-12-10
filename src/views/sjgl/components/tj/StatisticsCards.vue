<script setup>
defineProps({
  cards: { type: Array, required: true }
});
</script>

<template>
  <div class="grid grid-cols-4 gap-4">
    <div
      v-for="card in cards"
      :key="card.label"
      class="summary-card flex min-h-[104px] min-w-0 items-center justify-between gap-2 rounded-[10px] border border-[#e8edf5] p-4 shadow-sm"
      :class="card.tone"
    >
      <div class="min-w-0 flex-1">
        <div class="text-sm text-[#606266]">{{ card.label }}</div>
        <div v-if="card.items" class="mt-1 space-y-0.5 text-xs">
          <div v-for="item in card.items" :key="item.label" class="flex justify-between gap-2">
            <span>{{ item.label }}</span>
            <strong class="tabular-nums" :style="{ color: item.color }">{{ item.value }}</strong>
          </div>
        </div>
        <strong v-else class="mt-1 block text-2xl font-semibold tabular-nums">
          {{ card.value }}
          <span v-if="card.unit" class="text-sm">{{ card.unit }}</span>
        </strong>
      </div>
      <span class="summary-icon grid shrink-0 place-items-center" aria-hidden="true">
        <component :is="card.icon" class="h-6 w-6" />
      </span>
    </div>
  </div>
</template>

<style scoped>
.summary-card {
  background: linear-gradient(135deg, #fff 20%, var(--metric-tint) 100%);
}
.blue { --metric-color: #3266e3; --metric-highlight: #79a8ff; --metric-tint: #f0f5ff; }
.green { --metric-color: #36a375; --metric-highlight: #83d5ad; --metric-tint: #eff9f4; }
.purple { --metric-color: #8662c6; --metric-highlight: #b7a0e8; --metric-tint: #f5f0fb; }
.orange { --metric-color: #ed9635; --metric-highlight: #ffcd88; --metric-tint: #fff6ec; }
.red { --metric-color: #e45b67; --metric-highlight: #ff9da5; --metric-tint: #fff1f2; }

/* 沿用库存盘点的渐变圆形图标和白色线形图案。 */
.summary-icon {
  box-sizing: border-box;
  width: 54px;
  height: 54px;
  border: 4px solid #ffffff8c;
  border-radius: 50%;
  background: linear-gradient(155deg, var(--metric-highlight), var(--metric-color));
  box-shadow: 0 4px 10px #2041752e;
  color: #fff;
}

@media (max-width: 1200px) {
  .summary-icon { width: 44px; height: 44px; }
}
</style>
