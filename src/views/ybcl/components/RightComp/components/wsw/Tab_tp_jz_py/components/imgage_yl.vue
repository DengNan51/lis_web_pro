<template>
  <div class="h-full overflow-auto p-3 space-y-3 bg-[#F9FAFB]">
    <div v-for="img in imagesComputed" :key="img.id" class="rounded border border-[#ebeef5] bg-white overflow-hidden">
      <div class="h-9 px-3 flex items-center justify-center bg-[#F3F5F8] relative">
        <div class="text-sm font-semibold text-[#303133] truncate">{{ img.name }}</div>
        <el-button class="absolute right-2" text @click="openPreview(img)">
          <img :src="expandIcon" class="w-4 h-4" alt="" />
        </el-button>
      </div>
      <div class="">
        <el-image
          :src="img.url"
          fit="contain"
          class="w-full h-[180px]"
          :preview-src-list="[]"
        />
      </div>
    </div>

    <el-dialog v-model="previewVisible" width="820" :append-to-body="true" :destroy-on-close="true">
      <div class="flex items-center justify-between mb-2">
        <div class="text-base font-semibold">{{ previewItem?.name || "" }}</div>
      </div>
      <el-image v-if="previewItem" :src="previewItem.url" fit="contain" class="w-full h-[520px]" />
    </el-dialog>
  </div>
</template>

<script setup>
  import { computed, ref } from "vue";
  import expandIcon from "@/assets/image/ybcl_view/icons/展开.svg";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";

  const props = defineProps({
    images: {
      type: Array,
      default: () => []
    }
  });

  const imagesComputed = computed(() => {
    const list = Array.isArray(props.images) ? props.images : [];
    if (list.length) return list;
    return [
      { id: "img_1", name: "微生物图名称1", url: sampleImg },
      { id: "img_2", name: "微生物图名称2", url: sampleImg },
      { id: "img_3", name: "微生物图名称3", url: sampleImg },
      { id: "img_4", name: "微生物图名称4", url: sampleImg },
    ];
  });

  const previewVisible = ref(false);
  const previewItem = ref(null);

  const openPreview = (img) => {
    previewItem.value = img;
    previewVisible.value = true;
  };
</script>