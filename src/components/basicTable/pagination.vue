
<script setup>
import { ref } from "vue";

// 定义 props
const props = defineProps({
  // 布局，默认为total，sizes，prev，pager，next，jumper
  layout: {
    type: String,
    default: "total, sizes, prev, pager, next, jumper",
  },
  // 背景色，默认为true
  background: {
    type: Boolean,
    default: false,
  },
  // 页面大小选择框的内容，默认为10, 20, 50,100
  pageSizes: {
    type: Array,
    default: [10, 20, 50, 100],
  },
  // 设置最大页码按钮数。
  pagerCount: {
    type: Number,
    default: 7,
    validator(value) {
      // element 分页器 限制最小值为5，这里做一个判断
      if (value < 5) {
        console.warn('pagerCount 的值不能小于 5');
        return false;
      }
      return true;
    }
  },
  // 是否使用小型分页样式
  small: {
    type: String,
    default: 'default',
  },
  // 页码
  page: {
    required: true, //必填
    type: Number,
  },
  // 页码数
  size: {
    required: true, //必填
    type: Number,
  },
  // 总数
  total: {
    required: true, //必填
    type: [Number, String],
  },
});

// 定义自定义事件 emits
const emits = defineEmits(["onChange"]);

// 响应式变量
const currentPage = ref(props.page);
const pageSize = ref(props.size);

// 事件处理方法
const handleSizeChange = (val) => {
  pageSize.value = val;
  emits("onChange", { page: currentPage.value, size: val });
};

const handleCurrentChange = (val) => {
  currentPage.value = val;
  emits("onChange", { page: val, size: pageSize.value });
};
</script>

<template>
  <div class="my-[10px] ui-boxsizing">
    <el-pagination :layout="layout" :background="background" :page-sizes="pageSizes" :pager-count="pagerCount" :default-page-size="20" :size="small" :current-page="page" :page-size="size" :total="Number(total)"
                   @size-change="handleSizeChange" @current-change="handleCurrentChange" />
  </div>
</template>

<style lang="scss" scoped>
:deep(.el-pagination) {
  display: flex;
  .el-pagination__total {
    margin-right: auto;
  }
}
</style>
