<script setup>
/**
 * 与searchSelectVal 相同调用方式，解决未输入时，数据为空，下拉不提示 “无数据” 提示
 */
import { onMounted, ref, nextTick, useAttrs, onUnmounted, watch } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  sendData: {
    default: {},
    type: Object
  },
  /** 请求接口，需返回 { data: { list: [], total: 0 } } */
  httpFn: {
    default: () => Promise.resolve({ data: { list: [], total: 0 } })
  },
  defaults: {
    default: () => [],
    type: Array
  },
  label: {
    default: "label",
    type: String
  },
  value: {
    default: "value",
    type: String
  },
  listName: {
    default: "list",
    type: String
  },
  pageSizeKey: {
    default: "page_size",
    type: String
  },
  pageKey: {
    default: "page",
    type: String
  },
  // 不可小于10，数据太少，无法触发加载更多
  defaultPageSize: {
    default: 20,
    type: Number
  },
  keywordName: {
    default: "keyword"
  },
  filterable: {
    default: false,
    type: Boolean
  },
  multiple: {
    default: false,
    type: Boolean
  },
  preLoad: { // 首次加载
    default: false,
    type: Boolean
  },
  preLoadSendData: { // 首次加载，可传入指定参数，用于加载回显数据
    default: {},
    type: Object
  },
  // 由业务方按选项数据判断是否禁用。
  optionDisabled: {
    type: Function
  },
  disabledMessage: {
    default: "",
    type: String
  }
});

const attrs = useAttrs();

const emits = defineEmits(["change"]);

const model = defineModel();

const page = ref(1);
const pageSize = props.defaultPageSize < 10 ? 10 : props.defaultPageSize;
const total = ref(0);

const loading = ref(false);
const finished = ref(false);

const options = ref([]);

/**
 * 首次加载，需要回显数据，可调用loadData方法，不用去传入defaults，通过传参params_cover，来获取对应的列表回显
 * @param params_cover 覆盖params的参数，用于回显数据
 * @returns {Promise<void>}
 */
const loadData = async (params_cover = {}) => {
  if (loading.value || finished.value) return;

  loading.value = true;

  const params = {
    ...props.sendData,
    [props.pageKey]: page.value,
    [props.pageSizeKey]: pageSize,
    [props.keywordName]: keyword.value,
    ...params_cover
  };

  const res = await props.httpFn(params).finally(() => (loading.value = false));

  const list = res.data[props.listName] || [];

  // 追加到 options
  // const filterList = list?.filter((item) => !props.defaults.some((o) => o[props.value] == item[props.value]));
  // options.value = [...options.value, ...filterList];

  options.value = [...options.value, ...list];

  total.value = res.data.total || 0;

  if (list.length < pageSize) {
    finished.value = true;
  } else {
    page.value++;
  }
};

const keyword = ref();

const handleFilterMethod = (value) => {
  keyword.value = value;
  page.value = 1;
  finished.value = false;
  // options.value = value ? [] : [...props.defaults];
  options.value = [];

  loadData();
};

let observer = null;

onMounted(() => {
  if (props.preLoad) {
    loadData(props.preLoadSendData);
  }

  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        loadData();
      }
    });
  });
});

watch(
  () => props.defaults,
  (value) => {
    options.value = [...value];
  },
  {
    immediate: true
  }
);

onUnmounted(() => {
  observer.disconnect();
});

const loadMoreRef = ref();

const visibleChange = (visible) => {
  nextTick(() => {
    if (visible) {
      observer.observe(loadMoreRef.value);
    } else {
      observer.unobserve(loadMoreRef.value);
    }
  });
};

/**
 * 点击禁用状态下的提示
 */
const handleDisabledClick = () => {
  if (props.disabledMessage) {
    ElMessage.warning(props.disabledMessage);
  }
};

const handleChange = (value) => {
  let arr = [];
  if (props.multiple) {
    arr = options.value?.filter((item) => value.includes(item[props.value]));
  } else {
    arr = options.value?.filter((item) => item[props.value] == value);
  }
  emits("change", arr);
};

defineExpose({
  getOptions: () => options.value,
  loadData
});
</script>

<template>
  <div class="relative w-full">
    <el-select v-model="model" class="flex-1" :multiple="multiple" filterable remote remote-show-suffix :remote-method="handleFilterMethod" v-bind="attrs" @change="handleChange" @visible-change="visibleChange">
      <el-option v-for="i in options" :key="i[value]" :label="i[label]" :value="i[value]" :disabled="props.optionDisabled && props.optionDisabled(i)" />
      <el-option disabled value="-1">
        <div ref="loadMoreRef" class="text-center">
          <template v-if="loading">加载中...</template>
          <template v-else-if="options.length === 0">无数据</template>
          <template v-else-if="finished">没有更多</template>
          <template v-else>加载更多...</template>
        </div>
      </el-option>
    </el-select>
    <div v-if="attrs.disabled && disabledMessage" class="absolute inset-0 z-10 cursor-not-allowed" @click="handleDisabledClick"></div>
  </div>
</template>
