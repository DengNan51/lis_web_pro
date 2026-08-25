<template>
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter :id="filterId" x="0" y="0" width="14" height="14" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feFlood flood-opacity="0" result="BackgroundImageFix"/>
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
        <feOffset dy="1"/>
        <feGaussianBlur stdDeviation="0.5"/>
        <feComposite in2="hardAlpha" operator="out"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"/>
        <feBlend mode="normal" in2="BackgroundImageFix" :result="effectId"/>
        <feBlend mode="normal" in="SourceGraphic" :in2="effectId" result="shape"/>
      </filter>
      <linearGradient :id="gradId" x1="7" y1="0.5" x2="7" y2="6.5" gradientUnits="userSpaceOnUse">
        <stop stop-color="white" stop-opacity="0.8"/>
        <stop offset="1" stop-color="white" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <g :filter="`url(#${filterId})`">
      <circle cx="7" cy="6" r="6" :fill="fillColor"/>
      <circle v-if="type === 'yellow'" cx="7" cy="6" r="5.5" stroke="#F7B900"/>
    </g>
    <circle cx="7" cy="6" r="5.5" :fill="`url(#${gradId})`"/>
  </svg>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (v) => ["yellow", "red"].includes(v)
  }
});

// unique IDs so multiple instances on the same page don't clash
const suffix = Math.random().toString(36).slice(2, 9);
const filterId = `dot-filter-${suffix}`;
const gradId = `dot-grad-${suffix}`;
const effectId = `dot-effect-${suffix}`;
const fillColor = computed(() => (props.type === "red" ? "#D54941" : "#EBB205"));
</script>
