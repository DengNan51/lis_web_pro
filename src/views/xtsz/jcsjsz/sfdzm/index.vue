<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex justify-between p-3 pb-0">
      <div class="flex">
        <div class="flex items-center mr-2">
          <span class="mr-2">字典类型</span>
          <el-select v-model="query.dictType" class="w-[160px]" placeholder="字典类型">
            <el-option label="项目" value="项目" />
          </el-select>
        </div>
        <el-input class="w-[300px] mr-3" v-model="query.keyword" placeholder="名称/编码" clearable @change="refresh()" />
        <el-button type="primary" @click="refresh()">查询</el-button>
        <el-button @click="saveAll">重置</el-button>
      </div>
      <div class="flex">
        <el-button type="primary" plain @click="openCopyDialog">复制对照</el-button>
        <el-button type="primary" @click="saveAll">保存</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0 p-3">
      <div class="h-full border border-[#e5e6eb] rounded-md overflow-hidden">
        <el-table :data="tableData" height="100%" border highlight-current-row :header-cell-style="{ background: '#f7f8fa', color: '#333' }">
          <el-table-column type="index" label="行号" width="70" />
          <el-table-column prop="itemName" label="项目名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="itemCode" label="项目编码" width="120" />
          <el-table-column prop="itemAlias" label="项目简称" width="120">
            <template #default="{ row }">
              {{ row.itemAlias }}
            </template>
          </el-table-column>
          <el-table-column prop="hisCode" label="HIS" width="120">
            <template #default="{ row }">
              <el-input v-model="row.hisCode" placeholder="" />
            </template>
          </el-table-column>
          <el-table-column prop="code2" label="CODE_2（平台）" width="140">
            <template #default="{ row }">
              <el-input v-model="row.code2" placeholder="" />
            </template>
          </el-table-column>
          <el-table-column prop="code3" label="CODE_3" width="120">
            <template #default="{ row }">
              <el-input v-model="row.code3" placeholder="" />
            </template>
          </el-table-column>
          <el-table-column prop="mappingName" label="对照名称" min-width="160">
            <template #default="{ row }">
              <el-input v-model="row.mappingName" placeholder="" />
            </template>
          </el-table-column>
          <el-table-column prop="mappingType" label="对照类型" width="120">
            <template #default="{ row }">
              <el-select v-model="row.mappingType" class="w-full">
                <el-option label="进口" value="进口" />
                <el-option label="出口" value="出口" />
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-dialog v-model="copyDlg.visible" title="复制对照" width="720px" append-to-body destroy-on-close>
      <div class="flex items-center gap-2 mb-3">
        <el-input class="flex-1" v-model="copyDlg.keyword" placeholder="请输入项目名称/编码" clearable @change="filterCopyList" />
        <el-select v-model="copyDlg.fromSystem" class="w-[140px]" placeholder="选择系统">
          <el-option v-for="opt in systemOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
        <el-select v-model="copyDlg.toSystem" class="w-[140px]" placeholder="复制至">
          <el-option v-for="opt in copyToOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </div>
      <el-table :data="copyDlg.filtered" height="360px" border @selection-change="onCopySelectionChange" :header-cell-style="{ background: '#f7f8fa', color: '#333' }">
        <el-table-column type="selection" width="50" />
        <el-table-column type="index" label="序号" width="70" />
        <el-table-column prop="systemType" label="选择系统类型" width="120" />
        <el-table-column prop="itemName" label="项目名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="itemCode" label="项目编码" width="120" />
      </el-table>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="copyDlg.visible = false">取消</el-button>
          <el-button type="primary" @click="applyCopy">复制</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";

const query = reactive({ dictType: "项目", keyword: "" });
const tableData = ref([]);

const loadList = async () => {
  const mock = [
    { id: 1, itemName: "乙肝表面抗原", itemCode: "10010", itemAlias: "HBSAG", hisCode: "10030", code2: "10030", code3: "10030", mappingName: "", mappingType: "进口" },
    { id: 2, itemName: "乙肝表面抗体", itemCode: "10020", itemAlias: "HBSAB", hisCode: "", code2: "", code3: "", mappingName: "", mappingType: "出口" }
  ];
  tableData.value = mock;
};

const refresh = () => {
  loadList();
};

const saveAll = async () => {
  ElMessage.success("已保存");
};

const copyDlg = reactive({
  visible: false,
  keyword: "",
  fromSystem: "住院",
  toSystem: "全部系统",
  list: [],
  filtered: [],
  selection: []
});

const systemOptions = [
  { label: "住院", value: "住院" },
  { label: "门诊", value: "门诊" },
  { label: "体检", value: "体检" }
];
const copyToOptions = [{ label: "全部系统", value: "全部系统" }, ...systemOptions];

const openCopyDialog = () => {
  copyDlg.visible = true;
  copyDlg.keyword = "";
  copyDlg.fromSystem = "住院";
  copyDlg.toSystem = "全部系统";
  copyDlg.list = Array.from({ length: 12 }).map((_, i) => ({
    id: i + 1,
    systemType: i % 3 === 0 ? "住院" : i % 3 === 1 ? "门诊" : "体检",
    itemName: i % 2 === 0 ? "白细胞" : "血红蛋白",
    itemCode: 10000 + i
  }));
  filterCopyList();
};

const filterCopyList = () => {
  const kw = (copyDlg.keyword || "").toLowerCase();
  copyDlg.filtered = copyDlg.list.filter((r) => {
    const text = `${r.itemName}|${r.itemCode}|${r.systemType}`.toLowerCase();
    const okKw = !kw || text.includes(kw);
    const okSys = !copyDlg.fromSystem || r.systemType === copyDlg.fromSystem;
    return okKw && okSys;
  });
};

const onCopySelectionChange = (rows) => {
  copyDlg.selection = rows;
};

const applyCopy = () => {
  if (!copyDlg.selection?.length) return (copyDlg.visible = false);
  const mapByCode = new Map(tableData.value.map((r) => [String(r.itemCode), r]));
  copyDlg.selection.forEach((sr) => {
    const key = String(sr.itemCode);
    const target = mapByCode.get(key);
    if (target) {
      target.mappingName = sr.itemName;
      if (!target.hisCode) target.hisCode = String(sr.itemCode);
    } else {
      tableData.value.push({
        id: Date.now() + Math.random(),
        itemName: sr.itemName,
        itemCode: String(sr.itemCode),
        itemAlias: "",
        hisCode: String(sr.itemCode),
        code2: "",
        code3: "",
        mappingName: sr.itemName,
        mappingType: "进口"
      });
    }
  });
  ElMessage.success("已复制到列表，可直接保存");
  copyDlg.visible = false;
};

onMounted(loadList);
</script>

<style scoped>
.el-table {
  --el-table-border: 1px solid #e5e6eb;
}
</style>