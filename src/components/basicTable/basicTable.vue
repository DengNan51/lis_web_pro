<template>
  <div class="basicComponentOne-ts">
    <!-- 搜索栏 -->
<!--    <searchoperation-->
<!--      v-if="props.showQuery"-->
<!--      :showReset="showReset"-->
<!--      :showEditStatus="showEditStatus"-->
<!--      :showMoveStatus="showMoveStatus"-->
<!--      :KeyWordTitle="KeyWordTitle"-->
<!--      :selectOptions="selectOptions"-->
<!--      :placeholderText="placeholderText"-->
<!--      :addButtonText="addButtonText"-->
<!--      :showSearchBtn="showSearchBtn"-->
<!--      :showInput="showInput"-->
<!--      :isButton="isShowAddButton"-->
<!--      :isShowLeft="isShowLeft"-->
<!--      @selectChange="handleSearch"-->
<!--      @add="handleAdd"-->
<!--      @status="handleStatus"-->
<!--      @search="handleSearch"-->
<!--      @moveData="handleMoveData"-->
<!--      @reset="handleReset"-->
<!--    >-->
<!--      <template #default>-->
<!--        <slot name="searchitem" />-->
<!--      </template>-->
<!--      <template #rightBtn>-->
<!--        <slot name="searchRight" />-->
<!--      </template>-->
<!--      <template #right>-->
<!--        <slot name="rightBox" />-->
<!--      </template>-->
<!--    </searchoperation>-->
    <slot name="searchBox" />
    <!-- 表格主体 -->
    <div
      class=" w-full flex-1 flex flex-col overflow-hidden mzyz_table  pb-[16px]"
      :class="props.tableClass"
    >

      <el-table
        ref="multipleTableRef"
        :data="state.tableData"
        :key="state.tableKey"
        border
        :stripe="isStripe"
        height="100%"
        class="flex-1 flex flex-col"
        :highlight-current-row="isHeightLight"
        :row-style="handleRowStyle"
        @row-click="clickRow"
        @selection-change="handleSelectionChange"
      >
        <!-- 选择列 -->
        <el-table-column
          v-if="showSelect"
          type="selection"
          width="55"
          align="left"
        />

        <!-- 序号列 -->
        <el-table-column type="index" label="序号" width="60" align="left" />

        <!-- 动态列 -->
        <template v-for="(item, index) in props.tableColumn" :key="index">
          <!-- 操作列 -->
          <el-table-column
            v-if="item.prop === 'cz'"
            :label="item.label"
            :min-width="item.minWidth"
            :width="item.width"
            align="left"
            fixed="right"
          >
            <template #default="{ row }">
              <template v-for="(btn, btnIndex) in item.btnlist" :key="btnIndex">
                <el-button
                  v-if="btn.showBtn ? btn.showBtn(row) : true"
                  v-permission="btn.permission"
                  link
                  :type="btn.type"
                  size="small"
                  :class="{
                    [btn.renderTextColor && btn.renderTextColor(row)]:
                      btn.renderTextColor,
                  }"
                  @click.stop="btn.handle(row)"
                >
                  {{ btn.btnNameFunc ? btn.btnNameFunc(row) : btn.name }}
                </el-button>
              </template>
            </template>
          </el-table-column>

          <!-- 状态列 -->
          <el-table-column
            v-else-if="item.dataType === 'status'"
            :label="item.label"
            :width="item.width"
            align="left"
          >
            <template #default="{ row }">
              {{
                row[item.prop]
                  ? viewStatus(
                      row[item.prop],
                      item.options,
                      "name",
                      row[item.special]
                    )
                  : ""
              }}
            </template>
          </el-table-column>

          <!-- 自定义渲染列 -->
          <el-table-column
            v-else-if="item.render"
            :label="item.label"
            :width="item.width"
            :min-width="item.minWidth"
            :show-overflow-tooltip="!item.cut"
            align="left"
          >
            <template #default="scope">
              <div
                class="hiddenText"
                :class="{
                  [`text-[${item.color}]`]: item.color,
                  ['underline']: item.underline,
                  [item.renderTextColor && item.renderTextColor(scope.row)]:
                    item.renderTextColor,
                }"
                @click="item.handle ? item.handle(scope.row) : null"
              >
                {{ item.render(scope.row) }}
              </div>
            </template>
          </el-table-column>

          <!-- 组件渲染列 -->
          <el-table-column
            v-else-if="item.isRender"
            :label="item.label"
            :prop="item.prop"
            :width="item.width"
            :min-width="item.minWidth"
            align="left"
            show-overflow-tooltip
          >
            <template #default="scope">
              <component :is="item.renderComponent" :data="scope.row" />
            </template>
          </el-table-column>

          <!-- Switch开关列 -->
          <el-table-column
              v-else-if="item.isSwitch"
              :label="item.label"
              :prop="item.prop"
              :width="item.width"
              :min-width="item.minWidth"
              align="left"
              show-overflow-tooltip
          >
            <template #default="scope">
              <el-switch
                  v-model="scope.row[item.prop]"
                  v-permission.disabled="item.permission"
                  :loading="scope.row._switchLoading || false"
                  :active-value="item.activeValue"
                  :inactive-value="item.inactiveValue"
                  :before-change="() => beforeChangeSwitch(item.func, scope.row, item.prop, scope.row[item.prop],item.activeValue,item.inactiveValue)"
              />
            </template>
          </el-table-column>

          <!-- 普通列 -->
          <el-table-column
            v-else
            :label="item.label"
            :prop="item.prop"
            :width="item.width"
            :min-width="item.minWidth"
            align="left"
            show-overflow-tooltip
          >
            <template #default="scope">
              <div
                class="hiddenText"
                :class="{
                  [`text-[${item.color}]`]: item.color,
                  ['underline cursor-pointer']: item.underline,
                  [item.renderTextColor && item.renderTextColor(scope.row)]:
                    item.renderTextColor,
                }"
                @click="item.handle ? item.handle(scope.row) : null"
              >
                <template v-if="item.mark">
                  <div class="flex">
                    <div>{{ scope.row[item.prop] }}</div>
                    <div
                      v-if="scope.row[item.markFlag]"
                      class="markText ml-[12px] text-[#3562EC]"
                    >
                      {{ item.markText }}
                    </div>
                  </div>
                </template>
                <template v-else>
                  {{ scope.row[item.prop] }}
                </template>
              </div>
            </template>
          </el-table-column>
        </template>
      </el-table>

      <!-- 分页器 -->
      <div v-if="props.isPagination" class="w-[100%] ui-boxsizing">
        <pagination
          :background="false"
          small="default"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          v-model:page="state.page"
          v-model:size="state.size"
          @onChange="serviceProcessPagination"
        />
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onUnmounted, watch, nextTick } from "vue";
import Sortable from "sortablejs";
// import searchoperation from "./searchOperation.vue";
import searchoperation from "./searchOperation.vue";
import { ElMessage } from "element-plus";
import pagination from "./pagination.vue";

const emit = defineEmits([
  "add",
  "updateStatus",
  "searchUpdate",
  "selectChange",
  "moveData",
  "changeCurrentPage",
  "tableSelectChange",
  "tableRowUpdate",
  "update:selectedData",
  "handleReset",
  "handleRowClick",
  "switchChange",
]);
const props = defineProps({
  tableData: {
    default: [],
    type: Array,
  },
  selectOptions: {
    // 查询条件中select的option
    default: [],
    type: Array,
  },
  showReset: {
    default: true,
    type: Boolean,
  },
  showEditStatus: {
    default: true,
    type: Boolean,
  },
  addButtonText: {
    default: "新增",
    type: String,
  },
  showSearchBtn: {
    default: false,
    type: Boolean,
  },
  showInput: {
    default: true,
    type: Boolean,
  },
  showSelect: {
    default: true,
    type: Boolean,
  },
  showQuery: {
    default: true,
    type: Boolean,
  },
  showMoveStatus: {
    default: false,
    type: Boolean,
  },
  placeholderText: {
    default: "请输入名称/拼音码",
    type: String,
  },
  KeyWordTitle: {
    default: "",
    type: String,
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
    default: 10,
    type: Number,
  },
  total: {
    default: 0,
    type: Number,
  },
  isPagination: {
    default: true,
    type: Boolean,
  },
  isShowLeft: {
    default: true,
    type: Boolean,
  },
  isShowAddButton: {
    default: true,
    type: Boolean,
  },
  selectedData: Array, // 父组件传递的已选中数据
  tstatus2Disable: {
    type: Boolean,
    default: true,
  },
  handleSelectTableCell: {
    // 是否点击行内高亮还是checkbox
    type: Boolean,
    default: true,
  },
  isStripe: {
    // 是否展示斑马纹
    type: Boolean,
    default: true,
  },
  isHeightLight: {
    // 是否点击高亮整行
    type: Boolean,
    default: true,
  },
  isDraggable: {
    // 是否可以拖动表格行
    type: Boolean,
    default: false,
  },
  isReset: {
    // 是否重置
    type: Boolean,
    default: true,
  },
  tableClass: {
    // 表格样式
    type: String,
    default: 'px-[16]',
  },
});

const multipleTableRef = ref(null);
const state = reactive({
  keyword: "", //查询文本
  page: 1,
  size: 20,
  tableData: props.tableData,
  tableKey: 0,
});
const handleChangePage = (data = null) => {
  emit("searchUpdate", {
    pageNum: data.page,
    pageSize: data.size,
    keyword: state?.keyword,
  });
};
const handleAdd = () => {
  emit("add");
};
// 表格行点击行选中事件
const clickRow = (row) => {
  if (props.handleSelectTableCell) {
    multipleTableRef.value.toggleRowSelection(row, undefined);
    emit("handleRowClick", row);
  } else {
    emit("handleRowClick", row);
  }
};
const handleRowStyle = ({ row }) => {
  if (props.tstatus2Disable && row.tstatus == 2) {
    return { color: "#999" };
  }
};
const handleSearch = (obj) => {
  state.keyword = obj.keyword;
  emit("searchUpdate", {
    pageNum: state.page,
    pageSize: state.size,
    keyword: obj.keyword,
    type: obj.type,
  });
};
const selectChange = (selectVal) => {
  emit("selectChange", selectVal);
};
const handleStatus = (type) => {
  if (multipleSelection.value.length === 0) {
    ElMessage.error("请选择要操作的数据");
    return;
  }
  state.page = 1;
  if (props.isReset) {
    state.size = 20;
  }
  emit("updateStatus", {
    status: type,
    multipleSelection: multipleSelection.value,
  });
};
const handleMoveData = (type) => {
  emit("moveData", type);
};
const handleReset = () => {
  state.page = 1;
  state.size = 20;
  state.keyword = ''
  emit("handleReset");
};
// 设置beforeChange属性，若返回 false 或者返回 Promise 且被 reject，则停止切换。
const beforeChangeSwitch = (func, row, prop, currentValue,activeValue,inactiveValue) => {
  // 如果没有传入接口函数，直接允许切换
  if (!func || typeof func !== 'function') {
    return true;
  }
  console.log('currentValue',currentValue)
  // 计算切换后的新值
  const newValue = currentValue === inactiveValue ? activeValue : inactiveValue
  
  // 为当前行设置loading状态
  row._switchLoading = true;
  
  return new Promise((resolve, reject) => {
    // 调用外部传入的接口函数
    func({
      row,
      prop,
      currentValue,
      newValue
    }).then(res => {
      // 清除当前行的loading状态
      row._switchLoading = false;
      
      // 接口成功，通知父组件Switch状态已更改
      emit("switchChange", {
        success: true,
        row,
        prop,
        oldValue: currentValue,
        newValue,
        response: res
      });
      
      ElMessage.success("操作成功");
      resolve(true); // 允许Switch切换
    }).catch(err => {
      // 清除当前行的loading状态
      row._switchLoading = false;
      
      // 接口失败，通知父组件操作失败
      emit("switchChange", {
        success: false,
        row,
        prop,
        oldValue: currentValue,
        newValue,
        error: err
      });
      
      ElMessage.error(err.message || "操作失败");
      reject(false); // 阻止Switch切换，保持原状态
    });
  });
};

const viewStatus = (key, optionsList, type, row) => {
  if (key === undefined) {
    return ""; // 证明当前字段在当前行有缺失
  }
  if (optionsList[0].value !== undefined) {
    return optionsList.find((i) => i.value == key)[type];
  }
  if (row) {
    return optionsList[key][type] + "（默认）";
  }
  // key 值为0 1 2 3 4才会是status的枚举状态值
  // 当key索引的值不是枚举的状态值的时候 证明刚好是特殊的定义的显示状态
  if (optionsList[key] !== undefined) {
    return optionsList[key][type];
  }
  return "";
};
const multipleSelection = ref([]);
// 表格选中事件
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
  emit("tableSelectChange", multipleSelection.value);
  // 向父组件发出选中数据更新事件
  emit("update:selectedData", val);
};
const serviceProcessPagination = (page) => {
  console.log("分页", page);
  state.page = page.page;
  state.size = page.size;
  handleChangePage(state);
};
// 暴露给父组件用于手动选中表格行
const setSelectedRows = (selectedRows) => {
  // 遍历所有行，自动勾选已选中的行
  props.tableData.forEach((row) => {
    console.log("row.id", row.id);
    const isSelected = selectedRows.some((selected) => selected.id === row.id); // 比较id来判断是否选中
    multipleTableRef.value.toggleRowSelection(row, isSelected); // 根据是否选中手动勾选行
  });
};
// 暴露给父组件选中第一项
const selectFirstRow = () => {
  if (props.tableData && props.tableData.length > 0) {
    nextTick(() => {
      multipleTableRef?.value?.setCurrentRow(props.tableData[0]);
      clickRow(props.tableData[0]);
    });
  }
};
// 将方法暴露给父组件调用
defineExpose({
  setSelectedRows,
  selectFirstRow,
});

watch(
  () => props.tableData,
  () => {
    state.tableData = props.tableData;
    if (props.isDraggable) {
      nextTick(() => {
        const el = document.querySelector(
          ".mzyz_table .el-table__body-wrapper tbody"
        );
        if (!el) return;

        Sortable.create(el, {
          animation: 150,
          // 设置拖拽样式类名
          dragClass: "drop-dragClass",
          // 设置拖拽停靠样式类名
          ghostClass: "drop-ghostClass",
          // 设置选中样式类名
          chosenClass: "drop-chosenClass",
          onEnd: function (evt) {
            // 拖拽动作结束时触发
            let newIndex = evt.newIndex; // 排序后的索引位置
            let oldIndex = evt.oldIndex; // 排序前的索引位置
            if (newIndex !== oldIndex) {
              // 如果 newIndex 和 oldIndex 不相等，说明元素的位置发生了变化
              let currRow = state.tableData.splice(oldIndex, 1)[0]; // 从数组中移除原来位置的元素，并返回被移除的元素obj
              state.tableData.splice(newIndex, 0, currRow); // 将被移除的该元素插入到新的位置
              state.tableKey += 1;
              emit("tableRowUpdate");
            }
          },
        });
      });
    }
  },
  { immediate: true, deep: true }
);
</script>
<style lang="scss" scoped>
.hiddenText {
  overflow: hidden; /* 隐藏超出的内容 */
  white-space: nowrap; /* 不允许文本换行 */
  text-overflow: ellipsis; /* 使用省略号表示文本溢出 */
}

.basicComponentOne-ts {
  //width: 100%;
  //height: 100%;
  background-color: #fff;
  overflow: hidden;
  flex: 1;
  display: flex;
  flex-direction: column;
  //flex-grow: 1; /* 使 three 占据剩余的空间 */
  //width: 100%;
  //height: 100%;
  //overflow: hidden;
}

::v-deep.el-pagination {
  display: flex;

  .el-pagination__total {
    margin-right: auto;
  }
}
</style>
