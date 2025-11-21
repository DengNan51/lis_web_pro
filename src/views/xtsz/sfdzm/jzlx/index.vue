<template>
  <!-- 科室对照维护（使用 Element Plus 表格，支持新增/编辑/删除/保存、复制对照弹窗） -->
  <div class="box-border h-full flex flex-col gap-[8px] bg-white">
    <!-- 顶部：搜索 + 操作按钮 -->
    <div class="flex items-center justify-between px-[16px] py-[8px]">
      <div class="flex items-center gap-[8px]">
        <el-button type="primary" plain @click="openCopyDialog">复制对照</el-button>
        <el-button type="primary" @click="addRow">新增</el-button>
        <el-button type="success" @click="saveAll">保存</el-button>
      </div>
      <el-input v-model="query.keyword" class="w-[360px]" clearable placeholder="请输入就诊类型名称/编码" @change="onSearch" />
    </div>

    <!-- 表格：支持行内编辑（编码/对照码/对照平台名称为输入框，科室名称为下拉框） -->
    <div class="flex-1 overflow-hidden px-[16px] pb-[8px]">
      <el-table ref="tableRef" class="flex-1 w-full" :data="tableData" :row-key="(row, index) => index" border height="100%">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="code" label="编码" min-width="160" align="center">
          <template #default="{ row }">
            <el-input v-if="row.editing" v-model="row.code" placeholder="请输入编码" />
            <span v-else>{{ row.code }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="deptId" label="科室名称" min-width="180" align="center">
          <template #default="{ row }">
            <el-select v-if="row.editing" v-model="row.deptId" placeholder="请选择科室" class="w-full">
              <el-option v-for="d in deptOptions" :key="d.value" :label="d.label" :value="d.value" />
            </el-select>
            <span v-else>{{ getDeptName(row.deptId) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="mapCode" label="对照码" min-width="160" align="center">
          <template #default="{ row }">
            <el-input v-if="row.editing" v-model="row.mapCode" placeholder="请输入对照码" />
            <span v-else>{{ row.mapCode }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="platformName" label="对照平台名称" min-width="200" align="center">
          <template #default="{ row }">
            <el-input v-if="row.editing" v-model="row.platformName" placeholder="请输入平台名称" />
            <span v-else>{{ row.platformName }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="160" align="center" />
        <el-table-column prop="updateTime" label="修改时间" min-width="160" align="center" />
        <el-table-column label="操作" width="140" align="center" fixed="right">
          <template #default="{ row, $index }">
            <el-button v-if="!row.editing" link type="primary" size="small" @click="editRow(row)">编辑</el-button>
            <el-button v-else link type="success" size="small" @click="finishEdit(row)">完成</el-button>
            <el-button link type="danger" size="small" @click="removeRow($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 复制对照弹窗（图2）：选择后将所选数据新增到表格，作为可编辑行并回填文案） -->
    <el-dialog v-model="copy.visible" title="复制对照" width="720px" append-to-body>
      <div class="flex items-center gap-[8px] mb-[8px]">
        <el-input v-model="copy.keyword" class="w-[320px]" clearable placeholder="请输入项目名称/编码" />
        <el-select v-model="copy.system" class="w-[160px]" :empty-values="[null, undefined]" :value-on-clear="null" clearable>
          <el-option label="全部系统" value="" />
          <el-option v-for="s in systemOptions" :key="s.value" :label="s.label" :value="s.value" />
        </el-select>
      </div>
      <el-table :data="copyTableData" :row-key="(row, index) => index" max-height="380px" border @selection-change="onCopySelectionChange">
        <el-table-column type="selection" width="50" align="center" reserve-selection />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="system" label="对接系统类型" min-width="120" align="center" />
        <el-table-column prop="itemName" label="项目名称" min-width="160" align="center" />
        <el-table-column prop="itemCode" label="项目编码" min-width="160" align="center" />
      </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="copy.visible = false">取消</el-button>
          <el-button type="primary" @click="doCopy">复制</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
// 说明：
// - 表格采用 Element Plus 的 el-table，行内编辑简单直观。
// - 新增：在表格尾部插入一行，并进入编辑态。
// - 编辑：行内切换为输入框/下拉框；完成后退出编辑态。
// - 保存：本地模拟，刷新修改时间（实际项目可替换为接口保存）。
// - 复制对照：选中弹窗中的数据，批量插入为新的编辑行，并回填“编码/对照平台名称”。

import { reactive, ref, computed } from "vue";
import { dayjs, ElMessage } from "element-plus";

const tableRef = ref();

// 查询条件（这里只做前端过滤示意）
const query = reactive({ keyword: "" });

// 科室下拉（示例）
const deptOptions = [
  { label: "检验科", value: "d1" },
  { label: "内科", value: "d2" },
  { label: "外科", value: "d3" }
];
const getDeptName = (id) => deptOptions.find((d) => d.value === id)?.label || "";

// 表格数据（演示：默认一行）
const tableData = reactive([{ id: 1, code: "08_129", deptId: "d1", mapCode: "A201", platformName: "检验科", createTime: "2024-10-10 10:07:32", updateTime: "2024-10-10 10:07:32", editing: false }]);

// 新增一行
const addRow = () => {
  const now = dayjs().format("YYYY-MM-DD HH:mm:ss");
  tableData.push({ id: Date.now(), code: "", deptId: "", mapCode: "", platformName: "", createTime: now, updateTime: now, editing: true });
  // 滚动到表格底部并聚焦（可选）
};

// 编辑某一行
const editRow = (row) => {
  row.editing = true;
};
//完成，收起编辑框
const finishEdit = (row) => {
  row.editing = false;
  row.updateTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
};
//删除某行
const removeRow = (idx) => {
  tableData.splice(idx, 1);
};

// 搜索（这里只过滤内存 rows，可按需改为后端查询）
const onSearch = () => {
  // 这里留空：如需对接接口，触发查询
};

// 保存所有（此处模拟：校验并提示）
const saveAll = () => {
    //校验非空
  const invalid = tableData.some((r) => !r.code || !r.deptId);
  if (invalid) return ElMessage.warning("请完善必填项：编码、科室名称");
  tableData.forEach((r) => (r.updateTime = dayjs().format("YYYY-MM-DD HH:mm:ss")));
  ElMessage.success("保存成功（示例）");
};

// 复制对照弹窗与数据
const copy = reactive({ visible: false, keyword: "", system: "" });
// 复制对照弹窗下拉搜索值
const systemOptions = [
  { label: "门诊", value: "1" },
  { label: "住院", value: "2" },
  { label: "体检", value: "3" }
];
// 复制对照弹窗表值
const copyTableData = reactive([
  { id: "c1", system: "门诊", itemName: "白细胞", itemCode: "WBC" },
  { id: "c2", system: "住院", itemName: "白细胞", itemCode: "WBC" },
  { id: "c3", system: "体检", itemName: "白细胞", itemCode: "WBC" }
]);
// 复制对照弹窗表格选中值
const copySelected = ref([]);
const openCopyDialog = () => {
  copy.visible = true;
};
// 复制对照复选框选中事件
const onCopySelectionChange = (val) => {
  copySelected.value = val;
};

// 复制对照复选框点击复制按钮
const doCopy = () => {
  const selected = copySelected.value;
  if (selected.length === 0) return ElMessage.warning("请勾选需要复制的行");
  const now = dayjs().format("YYYY-MM-DD HH:mm:ss");
  selected.forEach((s) => {
    tableData.push({
      id: Date.now() + Math.random(),
      code: s.itemCode, // 填充编码
      deptId: "", // 科室需自行选择
      mapCode: "",
      platformName: s.itemName, // 填充对照平台名称
      createTime: now,
      updateTime: now,
      editing: true
    });
  });
  copy.visible = false;
  ElMessage.success("已复制到表格（示例）");
};
</script>

<style scoped>
/* 仅做轻微间距与布局控制，风格与现有页面一致 */
</style>