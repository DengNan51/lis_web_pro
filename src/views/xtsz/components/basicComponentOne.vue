<template>
  <div class="basicComponentOne">
    <searchoperation
      @add="handleAdd"
      @reset="handleRest"
      @status="handleStatus"
      @search="handleSearch"
      :isShowCrudButton="props.isShowCrudButton"
      :slotMode="props.slotMode"
      :isButton="props.isButton"
      v-if="props.isButtonShow"
    >
      <template #default>
        <slot name="searchitem" />
      </template>
      <template #rightbtn>
        <slot name="searchrightbtn" />
      </template>
    </searchoperation>
    <div class="ui-mgt-12 flex-1 flex flex-col overflow-hidden">
      <el-table
        border
        ref="multipleTableRef"
        :data="props.tableData"
        style="width: 100%"
        stripe
        height="100%"
        highlight-current-row
        @selection-change="handleSelectionChange"
        :row-style="handleRowStyle"
        class="flex-1"
        @row-click="handleTableRow"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="60">
          <!-- <template #default="{ row, $index }">
            <span>{{ row.tsort ? row.tsort : Number($index) + 1 }}</span>
          </template> -->
        </el-table-column>
        <template v-for="(item, index) in props.tableColumn" :key="index">
          <template v-if="item.label != '操作' && item.label != '默认煎药方式'">
            <el-table-column
              :label="item.label"
              :prop="item.prop"
              :width="item.width"
              show-overflow-tooltip
            >
            </el-table-column>
          </template>
          <template v-else>
            <template v-if="item.label == '操作'">
              <el-table-column
                  fixed="right"
                  :label="item.label"
                  :width="item.width"
                  show-overflow-tooltip
              >
                <template #default="{ row }">
                  <el-button
                      link
                      :type="items.type"
                      v-for="(items, indexs) in item.btnlist"
                      :key="indexs"
                      @click="items.handle(JSON.parse(JSON.stringify(row)))"
                  >
                    {{ items.name }}
                  </el-button>
                </template>
              </el-table-column>
            </template>
            <template v-else>
              <el-table-column
                  fixed="right"
                  :label="item.label"
                  :width="item.width"
                  show-overflow-tooltip
              >
                <template #default="{ row }">
<!--                  <el-button-->
<!--                      link-->
<!--                      :type="items.type"-->
<!--                      v-for="(items, indexs) in item.btnlist"-->
<!--                      :key="indexs"-->
<!--                      @click="items.handle(JSON.parse(JSON.stringify(row)))"-->
<!--                  >-->
<!--                    {{ items.name }}-->
<!--                  </el-button>-->
<!--                  {{row}}-->
                  <el-switch  @change="(e)=>item.handle(e,row)" v-model="row[item.prop]"  active-value="1" inactive-value="2"/>
                </template>
              </el-table-column>
            </template>

          </template>
        </template>
      </el-table>
      <div class="flex justify-end ui-mgt-10">
        <!-- <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="props.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        /> -->
        <pagination
          :total="props.total"
          v-model:page="props.currentPage"
          v-model:size="props.pageSize"
          @onChange="serviceProcessPagination"
        ></pagination>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onUnmounted, toRefs } from "vue";
import searchoperation from "./searchOperation.vue";
import { ElMessage } from "element-plus";
const emit = defineEmits([
  "add",
  "updateStatus",
  "searchUpdate",
  "paginationUp",
  "handleRest",
  "rowClick",
  "rowCheck"
]);
const props = defineProps({
  tableData: {
    default: [],
    type: Array,
  },
  tableColumn: {
    default: [
      {
        label: "日期",
        prop: "date",
        width: "180px",
      },
      {
        label: "姓名",
        prop: "name",
        width: "180px",
      },
      {
        label: "地址",
        prop: "address",
        width: "180px",
      },
    ],
    type: Array,
  },
  currentPage: {
    default: 1,
    type: Number,
  },
  pageSize: {
    default: 20,
    type: Number,
  },
  total: {
    default: 0,
    type: Number,
  },
  slotMode: {
    default: true,
    type: Boolean,
  },
  isButton: {
    default: true,
    type: Boolean,
  },
  isButtonShow: {
    default: true,
    type: Boolean,
  },
  isShowCrudButton: {
    default: true,
    type: Boolean,
  },
});
const currentPage = ref(props.currentPage);
const pageSize = ref(props.pageSize);

const handleAdd = () => {
  emit("add");
};

const handleRest = (keyword) => {
  emit("handleRest", {
    keyword: keyword,
  });
};

const handleTableRow = (row) => {
  emit("rowClick", row);
};

const handleRowStyle = ({ row }) => {
  if (row.tstatus == 2) {
    return { color: "#999" };
  }
};

const handleSearch = (keyword) => {
  emit("searchUpdate", {
    keyword: keyword,
  });
};

const handleStatus = (type) => {
  if (multipleSelection.value.length === 0) {
    ElMessage.error("请选择要操作的数据");
    return;
  }
  emit("updateStatus", {
    status: type,
    multipleSelection: multipleSelection.value,
  });
};

const multipleSelection = ref([]);
// 表格选中事件
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
  emit("rowCheck", multipleSelection.value);
};
const handleSizeChange = (val) => {
  emit("paginationUp", {
    currentPage: props.currentPage,
    pageSize: val,
  });
};
const handleCurrentChange = ({ page, size }) => {
  emit("paginationUp", {
    currentPage: val,
    pageSize: props.pageSize,
  });
};
const serviceProcessPagination = ({ page, size }) => {
  console.log(page);
  emit("paginationUp", {
    currentPage: page,
    pageSize: size,
  });
};
//父组件接收的数组在这里监测更新
watch(
  () => props.tableData,
  (newTableData, oldTableData) => {},
  {
    deep: true,
    immediate: true,
  }
);
</script>
<style lang="scss">
.basicComponentOne {
  padding-top: 12px;
  padding-left: 12px;
  width: 100%;
  height: 100%;
  background-color: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
