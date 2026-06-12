<script setup>
import { computed } from "vue";
import { CircleCheckFilled, Collection, Stopwatch, WarningFilled } from "@element-plus/icons-vue";

const props = defineProps({
  cards: {
    type: Array,
    default: () => []
  }
});

const cardMeta = {
  sampleTotal: {
    icon: Collection,
    cardClass: "is-blue",
    unit: ""
  },
  qualifiedRate: {
    icon: CircleCheckFilled,
    cardClass: "is-green",
    unit: ""
  },
  weightedTat: {
    icon: Stopwatch,
    cardClass: "is-orange",
    unit: ""
  },
  timeoutCount: {
    icon: WarningFilled,
    cardClass: "is-red",
    unit: ""
  }
};

const normalizedCards = computed(() =>
  props.cards.map((card) => ({
    ...card,
    ...(cardMeta[card.key] || cardMeta.sampleTotal)
  }))
);
</script>

<template>
  <div class="turnaround-summary">
    <div v-for="card in normalizedCards" :key="card.key" class="turnaround-summary-card" :class="card.cardClass">
      <div class="summary-icon">
        <component :is="card.icon" />
      </div>
      <div class="summary-copy">
        <div class="summary-value">
          {{ card.value }}<span v-if="card.unit" class="summary-unit">{{ card.unit }}</span>
        </div>
        <div class="summary-label">{{ card.label }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.turnaround-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  height: 140px;
}

.turnaround-summary-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 38px;
  min-width: 0;
  height: 140px;
  padding: 29px 40px;
  overflow: hidden;
  border-radius: 12px;
}

.turnaround-summary-card::before,
.turnaround-summary-card::after {
  position: absolute;
  right: -18px;
  bottom: -18px;
  width: 44%;
  height: 78px;
  content: "";
  border-radius: 50% 0 0 0;
}

.turnaround-summary-card::before {
  left: -17px;
  right: auto;
  bottom: -18px;
  width: 108%;
  height: 92px;
  border-radius: 50%;
}

.turnaround-summary-card.is-blue {
  background: linear-gradient(180deg, #fbfcff 0%, #f7f9ff 100%);
}

.turnaround-summary-card.is-blue::before {
  background: linear-gradient(90deg, rgba(241, 245, 255, 0.1) 0%, #f1f5ff 100%);
}

.turnaround-summary-card.is-blue::after {
  background: rgba(230, 237, 255, 0.5);
}

.turnaround-summary-card.is-blue .summary-icon {
  background: linear-gradient(180deg, #5b93fc 0%, #1e56ea 100%);
  box-shadow: 0 4px 4px rgba(12, 74, 225, 0.36);
}

.turnaround-summary-card.is-green {
  background: #f9fdf9;
}

.turnaround-summary-card.is-green::before {
  background: linear-gradient(90deg, rgba(239, 255, 234, 0.1) 0%, rgba(235, 251, 230, 0.8) 100%);
}

.turnaround-summary-card.is-green::after {
  background: rgba(223, 244, 220, 0.5);
}

.turnaround-summary-card.is-green .summary-icon {
  background: linear-gradient(180deg, #98d178 0%, #6abb57 100%);
  box-shadow: 0 4px 4px rgba(90, 170, 71, 0.24);
}

.turnaround-summary-card.is-orange {
  background: #fefdfc;
}

.turnaround-summary-card.is-orange::before {
  background: linear-gradient(90deg, rgba(254, 247, 238, 0.5) 0%, #fdf7f0 100%);
}

.turnaround-summary-card.is-orange::after {
  background: #fdf5e2;
}

.turnaround-summary-card.is-orange .summary-icon {
  background: linear-gradient(165deg, #ffb95e 0%, #ff8500 100%);
  box-shadow: 0 4px 4px rgba(250, 143, 20, 0.32);
}

.turnaround-summary-card.is-red {
  background: #fef9fa;
}

.turnaround-summary-card.is-red::before {
  background: linear-gradient(90deg, #fef9fa 0%, #fff2f3 100%);
}

.turnaround-summary-card.is-red::after {
  background: #ffeef0;
}

.turnaround-summary-card.is-red .summary-icon {
  background: linear-gradient(180deg, #ff7a7a 0%, #e53e42 100%);
  box-shadow: 0 4px 4px rgba(229, 62, 66, 0.25);
}

.summary-icon {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 0 0 72px;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  color: #ffffff;
  border: 7px solid rgba(255, 255, 255, 0.35);
  border-radius: 50%;
}

.summary-icon :deep(svg) {
  width: 34px;
  height: 34px;
}

.summary-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
}

.summary-value {
  display: flex;
  align-items: baseline;
  min-width: 0;
  color: #000000;
  font-size: 50px;
  font-weight: 600;
  line-height: 58px;
  white-space: nowrap;
}

.summary-unit {
  margin-left: 4px;
  font-size: 16px;
  line-height: 24px;
}

.summary-label {
  color: #000000;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  white-space: nowrap;
}

@media (max-width: 1440px) {
  .turnaround-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    height: auto;
  }
}
</style>
