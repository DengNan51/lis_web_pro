<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import VerificationIcon from "./VerificationIcon.vue";
import StatisticCard from "./StatisticCard.vue";
import Pagination from "@/components/pagination/index.vue";
import { getInstrumentList } from "@/api/server/sjgl/instrumentReagent";
import { getEnabledProductList } from "@/api/server/sjgl/reagentBaseData";
import { createVerifyTask, getVerifyPackageList, getVerifyTaskPage, getVerifyTaskStatistics, removeVerifyTasks } from "@/api/server/sjgl/reagentVerify";
import { useFixedDicts } from "@/hooks/useDicts";

const emit = defineEmits(["navigate"]);

// 任务状态枚举与标签颜色：进行中、通过、未通过、部分未通过。
const { fixedDicts } = useFixedDicts(["ReagentVerifyStatusEnum"]);
const VERIFY_STATUS_TAG = { 1: "warning", 2: "success", 3: "danger", 4: "danger" };

const loading = ref(false);
const tasks = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const keyword = ref("");
const status = ref("");
const statistics = ref({ total: 0, running: 0, passed: 0, failed: 0 });

const loadTasks = async () => {
  loading.value = true;
  try {
    const [res, stat] = await Promise.all([
      getVerifyTaskPage({ pageNum: page.value, pageSize: pageSize.value, keyword: keyword.value.trim() || undefined, status: status.value || undefined }),
      getVerifyTaskStatistics()
    ]);
    tasks.value = res.data?.records || [];
    total.value = res.data?.total || 0;
    if (stat.data) statistics.value = stat.data;
  } finally {
    loading.value = false;
  }
};
// 分页组件只在创建时读取页码，重新查询时用 key 重建以回到第 1 页。
const paginationKey = ref(0);
const search = () => { page.value = 1; paginationKey.value += 1; loadTasks(); };
const changePage = ({ page: nextPage, size }) => { page.value = nextPage; pageSize.value = size; loadTasks(); };

const remove = async (row) => {
  await ElMessageBox.confirm(`确定删除任务“${row.taskNo}”？已录入的验证数据将一并删除。`, "提示", { type: "warning" });
  await removeVerifyTasks([row.id]);
  ElMessage.success("删除成功");
  loadTasks();
};

// ---------------- 新建任务 ----------------
const createVisible = ref(false);
const creating = ref(false);
const instruments = ref([]);
const packageOptions = ref([]);
const productOptions = ref([]);
const productLoading = ref(false);
const form = ref({ instrumentId: null, packageId: null, productId: null, oldBatchNo: "", newBatchNo: "" });

const openCreate = async () => {
  form.value = { instrumentId: null, packageId: null, productId: null, oldBatchNo: "", newBatchNo: "" };
  packageOptions.value = [];
  createVisible.value = true;
  const [instrumentRes] = await Promise.all([getInstrumentList({ status: 1 }), searchProducts("")]);
  instruments.value = instrumentRes.data || [];
};
// 切换仪器时带出该仪器的套餐，只有一个套餐时直接选中。
const handleInstrumentChange = async (instrumentId) => {
  form.value.packageId = null;
  packageOptions.value = [];
  if (!instrumentId) return;
  const res = await getVerifyPackageList({ instrumentId });
  packageOptions.value = res.data || [];
  if (packageOptions.value.length == 1) form.value.packageId = packageOptions.value[0].id;
};
const searchProducts = async (query) => {
  productLoading.value = true;
  try {
    const res = await getEnabledProductList(query || undefined);
    productOptions.value = res.data || [];
  } finally {
    productLoading.value = false;
  }
};
const packageItemsText = (pkg) => pkg.items.filter((item) => item.compareFlag == 1).map((item) => item.itemShortName || item.itemName).join("、");

const submitCreate = async () => {
  const { instrumentId, packageId, productId, oldBatchNo, newBatchNo } = form.value;
  if (!instrumentId) return ElMessage.warning("请选择验证仪器");
  if (!packageId) return ElMessage.warning("请选择项目套餐");
  if (!productId) return ElMessage.warning("请选择更换试剂");
  if (!oldBatchNo.trim() || !newBatchNo.trim()) return ElMessage.warning("请输入新旧批号");
  if (oldBatchNo.trim() == newBatchNo.trim()) return ElMessage.warning("新旧批号不能相同");
  creating.value = true;
  try {
    const res = await createVerifyTask(form.value);
    ElMessage.success("创建成功，请录入验证数据");
    createVisible.value = false;
    emit("navigate", "entry", res.data);
  } finally {
    creating.value = false;
  }
};

onMounted(() => {
  loadTasks();
});
</script>

<template>
  <section class="verification-table-page">
    <div class="toolbar"><h3 class="section-title task-title">验证任务管理</h3><el-button type="primary" @click="openCreate"><VerificationIcon name="plus" class="action-icon" />新增验证任务</el-button></div>
    <div class="summary-grid">
      <StatisticCard label="任务总数" :value="statistics.total" icon="total" tone="blue" />
      <StatisticCard label="进行中" :value="statistics.running" icon="running" tone="orange" />
      <StatisticCard label="已经通过" :value="statistics.passed" icon="passed" tone="green" />
      <StatisticCard label="未通过" :value="statistics.failed" icon="failed" tone="red" />
    </div>
    <div class="toolbar">
      <el-input v-model="keyword" placeholder="任务编号/仪器/试剂/批号" clearable style="width: 240px" @keyup.enter="search" @clear="search" />
      <el-select v-model="status" placeholder="全部状态" clearable style="width: 150px" @change="search">
        <el-option v-for="item in fixedDicts.ReagentVerifyStatusEnum" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <el-button @click="search"><VerificationIcon name="search" class="action-icon" />查询</el-button>
    </div>
    <el-table v-loading="loading" :data="tasks" border height="100%">
      <el-table-column prop="taskNo" label="任务编号" min-width="150" />
      <el-table-column prop="instrumentName" label="验证仪器" min-width="190" />
      <el-table-column prop="productName" label="更换试剂" min-width="150" />
      <el-table-column prop="packageName" label="项目套餐" min-width="130" />
      <el-table-column label="批次（旧 → 新）" min-width="220"><template #default="{ row }"><span class="batch-comparison">{{ row.oldBatchNo }} → {{ row.newBatchNo }}</span></template></el-table-column>
      <el-table-column prop="sampleCount" label="标本数" width="80" />
      <el-table-column prop="verifyDate" label="验证日期" width="110" />
      <el-table-column prop="verifyUserName" label="操作人" width="90" />
      <el-table-column label="状态" width="115"><template #default="{ row }"><el-tag :type="VERIFY_STATUS_TAG[row.status] || 'info'" effect="light">{{ row.statusName }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="emit('navigate', 'entry', row.id)">录入</el-button>
          <el-button link type="primary" @click="emit('navigate', 'analysis', row.id)">分析</el-button>
          <el-button link type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :key="paginationKey" class="pagination" :total="total" :page="page" :size="pageSize" @onChange="changePage" />

    <el-dialog v-model="createVisible" title="新建验证任务" width="680px" :close-on-click-modal="false">
      <div class="create-fields">
        <label>验证仪器<el-select v-model="form.instrumentId" filterable placeholder="请选择验证仪器" @change="handleInstrumentChange"><el-option v-for="item in instruments" :key="item.id" :label="item.tname" :value="item.id" /></el-select></label>
        <label>项目套餐
          <el-select v-model="form.packageId" :placeholder="form.instrumentId && !packageOptions.length ? '该仪器未配置比对套餐，请先到比对项目管理中新增' : '请选择项目套餐'" :disabled="!form.instrumentId">
            <el-option v-for="item in packageOptions" :key="item.id" :label="item.packageName" :value="item.id"><span>{{ item.packageName }}</span><span class="option-hint">{{ packageItemsText(item) }}</span></el-option>
          </el-select>
        </label>
        <label>更换试剂
          <el-select v-model="form.productId" filterable remote :remote-method="searchProducts" :loading="productLoading" placeholder="输入名称/编码搜索试剂">
            <el-option v-for="item in productOptions" :key="item.id" :label="item.productName" :value="item.id"><span>{{ item.productName }}</span><span class="option-hint">{{ item.specification }}</span></el-option>
          </el-select>
        </label>
        <div class="batch-fields"><label>旧批号<el-input v-model="form.oldBatchNo" maxlength="100" placeholder="请输入旧批号" /></label><label>新批号<el-input v-model="form.newBatchNo" maxlength="100" placeholder="请输入新批号" /></label></div>
      </div>
      <template #footer><el-button @click="createVisible = false">取消</el-button><el-button type="primary" :loading="creating" @click="submitCreate">创建任务</el-button></template>
    </el-dialog>
  </section>
</template>

<style scoped>
.task-title { flex: 1; margin: 0; }
.batch-comparison { white-space: nowrap; }
.pagination { margin-top: 16px; display: flex; justify-content: flex-end; }
.create-fields { display: grid; gap: 24px; padding: 12px 0 24px; }
.create-fields label { display: flex; align-items: center; gap: 16px; white-space: nowrap; }
.create-fields label > .el-select { flex: 1; }
.batch-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.option-hint { float: right; margin-left: 16px; color: #909399; font-size: 12px; max-width: 280px; overflow: hidden; text-overflow: ellipsis; }
</style>
