<template>
  <!-- 隐藏的PDF打印组件 - 渲染在屏幕外 -->
  <div v-if="config.show" class="pdf-print-container">
    <PdfViewer
      :ref="el => methods.setRef(el)"
      :template-id="config.templateId"
      :token="config.token"
      :server-url="config.serverUrl"
      :project-code="config.projectCode"
      :mode="config.mode"
      :custom-inputs="config.customInputs"
      :special-inputs="config.specialInputs"
      :query-params="config.queryParams"
      :auto-load="true"
      :show-toolbar="false"
      :enable-download="false"
      @ready="methods.onReady"
      @error="methods.onError"
    />
  </div>
</template>

<script setup>
import PdfViewer from '@/components/PdfViewer/index.vue'

const props = defineProps({
  config: {
    type: Object,
    required: true
  },
  methods: {
    type: Object,
    required: true
  }
})
</script>

<style scoped>
.pdf-print-container {
  position: absolute;
  left: -9999px;
  top: -9999px;
  width: 800px;
  height: 600px;
  overflow: hidden;
  pointer-events: none;
  visibility: hidden;
}
</style>
