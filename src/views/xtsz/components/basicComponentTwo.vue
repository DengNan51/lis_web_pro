<!--
 * @Author: zkp 13548170205@163.com
 * @Date: 2024-06-24 14:12:49
 * @LastEditors: zkp 13548170205@163.com
 * @LastEditTime: 2024-09-29 16:06:54
 * @FilePath: \medicalsystem\src\views\systemSettings\components\basicComponentTwo.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="basicComponentTwo">
    <div class="basicComponentTwo-left flex flex-col">
      <div
        class="flex justify-between content-center"
        style="padding-left: 12px"
      >
        <div>{{ props.title }}</div>
        <el-button plain @click="handleCommonality" v-if="isInstitution"
          >引用公共目录</el-button
        >
      </div>
      <el-divider />
      <div
        class="flex justify-between content-center ui-mgt-10"
        style="padding-left: 12px"
      >
        <el-button
          class="mr-[4px]"
          type="primary"
          icon="Plus"
          @click="handleClickLeftAdd({}, 0)"
          >新增</el-button
        >
        <el-input
          style="width: 240px"
          placeholder="请输入名称、拼音码"
          suffix-icon="Search"
          v-model="searchInfo.keyword"
          @change="getLeftList"
          clearable
        />
      </div>
      <div class="flex-1 ui-mgt-12 overflow-auto" style="padding-left: 12px">
        <el-tree
          default-expand-all
          :data="searchInfo.treeData"
          :highlight-current="true"
          :props="defaultProps"
          @node-click="handleNodeClick"
        >
          <template #default="{ node, data }">
            <div
              class="flex-1"
              @mouseenter="showButtons(data)"
              @mouseleave="hideButtons(data)"
            >
              <span
                class="custom-tree-node"
                :style="data.tstatus === '2' ? { color: '#999' } : {}"
                :class="
                  props.tstatus2Disable && data.tstatus == '2'
                    ? 'custom-tree-node-active'
                    : ''
                "
              >
                <!--                {{ JSON.stringify(node) }}-->
                {{ node.label }}
                <!-- <transition name="fade"> -->
                <div v-if="data.showButtons" class="button-container">
                  <img
                    src="../../../assets/svgicon/plus-square.svg"
                    alt=""
                    @click.stop="handleClickLeftAdd(data, data.id, node)"
                    v-if="searchInfo.tableData.length == 0"
                  />
                  <img
                    src="../../../assets/svgicon/edit.svg"
                    class="ui-mgl-8"
                    alt=""
                    @click.stop="
                      handleClickLeftEidt(data, data.parentId, 1, node)
                    "
                  />
                  <img
                    src="../../../assets/svgicon/delete.svg"
                    class="ui-mgl-8"
                    alt=""
                    @click.stop="handleClickLeftDelete(data, 1)"
                  />
                </div>
                <!-- </transition> -->
              </span>
            </div>
          </template>
        </el-tree>
      </div>
    </div>
    <el-divider direction="vertical" style="height: 100%" />
    <div class="basicComponentTwo-right">
      <div v-if="props.showPart == '1'" class="mb-10">部位</div>
      <searchoperation
        @add="handleAdd"
        @status="handleStatus"
        @search="handleSearch"
      ></searchoperation>
      <div class="ui-mgt-12 flex-1 flex flex-col">
        <el-table
          border
          ref="multipleTableRef"
          :data="searchInfo.tableData"
          style="width: 100%"
          stripe
          height="100%"
          highlight-current-row
          @selection-change="handleSelectionChange"
          :row-style="handleRowStyle"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column type="index" label="序号" width="60" />
          <template v-for="(item, index) in props.tableColumn" :key="index">
            <template v-if="item.label != '操作'">
              <el-table-column :label="item.label" :prop="item.prop">
              </el-table-column>
            </template>
            <template v-else>
              <el-table-column fixed="right" :label="item.label">
                <template #default="{ row }">
                  <el-button
                    link
                    :type="items.type"
                    size="small"
                    v-for="(items, indexs) in item.btnlist"
                    :key="indexs"
                    @click="items.handle(row)"
                  >
                    {{ items.name }}
                  </el-button>
                </template>
              </el-table-column>
            </template>
          </template>
        </el-table>
        <div class="flex justify-end ui-mgt-10">
          <el-pagination
            :default-page-size="20"
            v-model:current-page="searchInfo.currentPage"
            v-model:page-size="searchInfo.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="searchInfo.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted } from "vue";
import searchoperation from "./searchOperation.vue";
import { ElMessage } from "element-plus";
const emit = defineEmits(["clickLeftAdd", "clickLeftEdit", "clickCommonality"]);
const searchInfo = reactive({
  treeData: [],
  tableData: [],
  keyword: "",
  currentPage: 1,
  pageSize: 20,
  total: 0,
  selectNodeRow: {},
});
const props = defineProps({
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
  leftHttpFn: {
    default: () => {},
    type: Function,
  },
  rightHttpFn: {
    default: () => {},
    type: Function,
  },
  saveHttpFn: {
    default: () => {},
    type: Function,
  },
  deleteHttpFn: {
    default: () => {},
    type: Function,
  },
  editHttpFn: {
    default: () => {},
    type: Function,
  },
  isInstitution: {
    default: false,
    type: Boolean,
  },
  title: {
    default: "",
    type: String,
  },
  tstatus2Disable: {
    default: false,
    type: Boolean,
  },
  showPart: {
    default: "",
    type: String,
  },
});
const defaultProps = {
  children: "children",
  label: "tname",
};
const handleNodeClick = (data, node, component) => {
  searchInfo.selectNodeRow = data;
  getRightList();
};

const handleRowStyle = ({ row }) => {
  if (row.tstatus == 2) {
    return { color: "#999" };
  }
};
const handleSizeChange = (val) => {
  searchInfo.pageSize = val;
  getRightList();
};

const handleCurrentChange = (val) => {
  searchInfo.currentPage = val;
  getRightList();
};
function showButtons(data) {
  data.showButtons = true;
}
function hideButtons(data) {
  data.showButtons = false;
}
function handleButtonClick(data) {}
const handleAdd = () => {
  console.log("111");

  //判断searchInfo.selectNodeRow是否有值
  if (Object.keys(searchInfo.selectNodeRow).length === 0) {
    ElMessage({
      message: "请选择一个父级分类",
      type: "warning",
    });
    return;
  }
  searchInfo.selectNodeRow.parentId = searchInfo.selectNodeRow.id;
  emit("clickLeftAdd", { ...searchInfo.selectNodeRow, type: 2, node: "2" },'childAdd');
};


const handleSearch = (keyword) => {
  searchInfo.keyword = keyword;
  console.log(keyword);
  getRightList(keyword);
};

const multipleSelection = ref([]);
const handleSelectionChange = (val) => {
  multipleSelection.value = val;
};
const handleStatus = (type) => {
  console.log(type);
  if (multipleSelection.value.length === 0) {
    ElMessage.error("请选择要操作的数据");
    return;
  }
  props
    .editHttpFn({
      ids: multipleSelection.value.map((item) => item.id),
      status: type,
    })
    .then((res) => {
      if (res.code == 0) {
        ElMessage({
          message: "操作成功",
          type: "success",
        });
        getLeftList();
        getRightList();
      }
    });
};

//点击新增
const handleClickLeftAdd = (data = {}, parentId, node) => {
  console.log("node1", node);
  emit("clickLeftAdd", {
    ...data,
    type: 1,
    parentId,
    parentName: node?.parent?.label,
  },
  'parentAdd');
};

const handleClickLeftEidt = (data = {}, parentId, type = 1, node) => {
  console.log("node2", node);
  emit("clickLeftEdit", {
    ...data,
    type,
    parentId,
    parentName: node?.parent?.label,
  },'parentEdit');
};

const handleClickLeftDelete = (data = {}, type = 1) => {
  emit("clickLeftDelete", { ...data, type });
};

const handleCommonality = () => {
  emit("clickCommonality");
};

const getLeftList = () => {
  let parmas = {
    keyword: searchInfo.keyword,
    nodeType:'1'
  };
  props.leftHttpFn(parmas).then((res) => {
    if (res.content) {
      searchInfo.treeData = res.content;
    }
  });
};

const getRightList = (keyword = "") => {
  searchInfo.tableData = [];
  let params = {
    pageNum: searchInfo.currentPage,
    pageSize: searchInfo.pageSize,
    keyword:  searchInfo.keyword,
    parentIds: [searchInfo.selectNodeRow.id],
    nodeType: '2'
  };
  props.rightHttpFn(params).then((res) => {
    console.log(res);
    if (res.result.length) {
      searchInfo.tableData = res.result;
      searchInfo.total = Number(res.totalCount);
      // 获取表格实例并全选
      // nextTick(() => {
      //   multipleTableRef.value?.toggleAllSelection();
      // });
    }
  });
};

onMounted(() => {
  getLeftList();
});

//暴漏给父组件的方法
defineExpose({ getLeftList, getRightList });
</script>
<style lang="scss" scoped>
.basicComponentTwo {
  width: 100%;
  height: 100%;
  background-color: #fff;
  overflow: hidden;
  display: flex;

  .basicComponentTwo-left {
    width: 20%;
    padding-top: 12px;
  }
  .basicComponentTwo-right {
    flex: 1;
    padding-top: 12px;
    display: flex;
    flex-direction: column;
  }
}
:deep(.el-divider--horizontal) {
  margin: 10px 0 !important;
}

:deep(.el-tree .is-current > .el-tree-node__content) {
  background-color: #d7e0fb !important;
  border-radius: 4px;
}

:deep(.el-tree-node__content:hover) {
  background-color: #d7e0fb !important;
  border-radius: 4px;
}
:deep(.el-tree-node__content) {
  width: 100%;
  display: flex;
}
.custom-tree-node {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.custom-tree-node-active {
  color: #999999;
}

.button-container {
  display: flex;
  margin-left: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
