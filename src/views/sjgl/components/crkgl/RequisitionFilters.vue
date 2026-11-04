<script setup>
import { onMounted, ref } from "vue";
import { getInstrumentList } from "@/api/server/sjgl/instrumentReagent";

const props = defineProps({ showInstrument: { type: Boolean, default: false } });
const query = defineModel({ required: true });
const emit = defineEmits(["search"]);
const instruments = ref([]);

// 仪器筛选使用启用仪器，申领时另行查询商品关联仪器。
onMounted(async () => {
  if (props.showInstrument) {
    const res = await getInstrumentList({ status: 1 });
    instruments.value = res.data;
  }
});
</script>

<template>
  <div class="flex shrink-0 flex-wrap items-center gap-[12px] px-[16px]">
    <el-input v-model="query.keyword" placeholder="请输入申领人/申领单号" clearable class="!w-[240px]" @keyup.enter="emit('search')" />
    <el-select v-model="query.profession" placeholder="全部专业组" clearable class="!w-[150px]">
      <el-option v-for="item in ['生化组', '免疫组', '临检组']" :key="item" :label="item" :value="item" />
    </el-select>
    <el-select v-if="showInstrument" v-model="query.instrumentId" placeholder="全部仪器" clearable class="!w-[150px]">
      <el-option v-for="item in instruments" :key="item.id" :label="item.tname" :value="item.id" />
    </el-select>
    <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px] !flex-grow-0" />
    <el-button type="primary" @click="emit('search')">查询</el-button>
  </div>
</template>
