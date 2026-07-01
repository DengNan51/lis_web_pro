<!--
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-04-28 14:17:48
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-12 11:36:12
 * @FilePath: \pure-admin-thin-develop\src\components\earchSelect\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="searchSelect_temp_out">
    <el-select
      ref="selectRef"
      :class="[getClass()]"
      :multiple="props.multiple"
      :multiple-limit="props.multipleLimit"
      :collapse-tags="props.collapseTags"
      :collapse-tags-tooltip="props.collapseTagsTooltip"
      :max-collapse-tags="props.maxCollapseTags"
      v-model="state.selectValue"
      v-select-loadmore="loadMore"
      :value-key="props.value"
      :placeholder="props.placeholder"
      :clearable="props.clearable"
      :popper-class="'body' + getClass()"
      remote-show-suffix
      style="width: 100%; min-width: 120px"
      remote
      :remote-method="remoteMethods"
      filterable
      @change="changeFn"
      :size="props.size"
      :disabled="props.disabled"
    >
      <el-option v-for="item in state.dataList" :key="item[props.value]" :label="item[props.label]" :value="props.bindItem ? item : item[props.value]">
        <slot :row="item" />
      </el-option>
      <template #tag v-if="slots.tag">
        <slot name="tag"></slot>
      </template>
      <div v-if="state.isEnd" class="ui-flex ui-cont-center ui-jcenter text-[#a8aba2] text-[12px]">没有更多</div>
      <div v-if="!state.isEnd" class="ui-flex ui-cont-center ui-jcenter text-[#a8aba2] text-[12px]">加载中...</div>
    </el-select>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, watch, shallowRef, nextTick, useSlots } from "vue";
const name = "searchSelectval";
const selectRef = shallowRef(null);
const slots = useSlots();
const initState = (multiple = false, defaultPageSize = 20) => {
  return {
    classname: new Date().getTime(),
    keyword: "",
    isEnd: false,
    selectValue: multiple ? [] : "",
    activeDatas: [],
    dataList: [],
    pagination: {
      size: defaultPageSize,
      page: 1
    }
  };
};

// 定义事件
const emits = defineEmits(["update:modelValue", "change"]);
// 定义 props
const props = defineProps({
  size: {
    default: ""
  },
  bindRef: {
    default: "selectRef"
  },
  placeholder: {
    default: ""
  },
  keywordName: {
    default: "keyword"
  },
  // 分页参数配置
  pageSizeKey: {
    default: "page_size",
    type: String
  },
  pageKey: {
    default: "page",
    type: String
  },
  defaultPageSize: {
    default: 20,
    type: Number
  },
  // 是否包含搜索关键字参数
  includeKeyword: {
    default: true,
    type: Boolean
  },
  modelValue: {
    default: "",
    type: [String, Number, Array]
  },
  multiple: {
    default: false
  },
  multipleLimit: {
    default: 0
  },
  collapseTags: {
    default: false
  },
  collapseTagsTooltip: {
    default: false
  },
  maxCollapseTags: {
    default: 1,
    type: Number
  },
  clearable: {
    default: true
  },
  label: {
    default: "name",
    type: String
  },
  value: {
    default: "code",
    type: String
  },
  sendData: {
    default: {},
    type: Object
  },
  httpFn: {
    default: () => {}
  },
  listName: {
    default: "list",
    type: String
  },
  defaults: {
    type: Array,
    default: () => []
  },
  // todo 没有考虑如果有默认值的时候 props.value如何的问题 需要后面修改下
  bindItem: {
    default: false,
    type: Boolean
  },
  disabled: {
    default: false,
    type: Boolean
  },
  filterFn: {
    default: null,
    type: Function
  }
});

const state = reactive(initState(props.multiple, props.defaultPageSize));
const getClass = () => {
  return "cs" + state.classname;
};
// 过滤 defaults 中 value 为空的项，保留 0
const getValidDefaults = () => {
  return (props.defaults || []).filter((item) => {
    return item?.[props.value] || item?.[props.value] == 0;
  });
};

const getList = () => {
  if (state.isEnd) {
    return;
  }
  if (state.isinSend) {
    return;
  }
  state.isinSend = true;

  // 构建请求参数
  const requestParams = {
    ...props.sendData,
    [props.pageSizeKey]: state.pagination.size,
    [props.pageKey]: state.pagination.page
  };

  // 根据配置决定是否包含关键字参数
  if (props.includeKeyword) {
    requestParams[props.keywordName] = state.keyword ? state.keyword : null;
  }

  props
    .httpFn({ ...requestParams })
    .then((data) => {
      console.log("data", data);

      state.isinSend = false;
      // data.data为数组
      if (Array.isArray(data.data)) {
        const filteredData = props.filterFn ? data.data.filter(props.filterFn) : data.data;
        state.dataList.push(...filteredData);
        state.isEnd = true;
        return;
      } else {
        const listData = data.data[props.listName];
        const filteredData = props.filterFn ? listData.filter(props.filterFn) : listData;
        state.dataList.push(...filteredData);
      }

      if (data.data[props.listName].length < state.pagination.size) {
        state.isEnd = true;
      }
      if (state.dataList.length >= data.data.total) {
        state.isEnd = true;
      }
    })
    .catch(() => {
      state.isinSend = false;
      // state.isEnd = true;
    });
};
const changeFn = (val, dat) => {
  let datas = props.multiple
    ? val.map((item) => {
        return [...(props?.defaults || []), ...state.dataList].filter((items) => {
          return item == items[props.value];
        })[0];
      })
    : state.dataList.filter((item) => {
        return val == item[props.value];
      })[0];

  emits("update:modelValue", val);
  emits("change", val, datas);
};
const loadMore = () => {
  state.pagination.page += 1;
  getList();
};
const remoteMethods = (val) => {
  state.pagination.page = 1;
  state.keyword = val;
  state.dataList = [];
  state.isEnd = false;
  getList();
};

onMounted(() => {
  const validDefaults = getValidDefaults();
  if (validDefaults.length > 0) {
    state.selectValue = props.modelValue;
    state.dataList = [...validDefaults];
    state.activeDatas = [...validDefaults];
  }
});
watch(
  () => {
    return props.defaults;
  },
  () => {
    const validDefaults = getValidDefaults();
    if (validDefaults.length > 0) {
      //  state.selectValue = props.modelValue;
      validDefaults.map((item, index) => {
        // console.log(state.dataList.some((items=>{
        //   return items[props.value]==item[props.value]
        // })))
        if (
          !state.dataList.some((items) => {
            return items[props.value] == item[props.value];
          })
        ) {
          state.dataList.push({ ...item });
        }
      });
      // state.dataList = [...props.defaults];
    }
  },
  { deep: true }
);
watch(
  () => {
    return props.modelValue;
  },
  (val) => {
    state.selectValue = val;
  },
  { deep: true }
);
</script>

<style scoped>
.searchSelect_temp_out {
  width: 100%;
  display: flex;
}
</style>
