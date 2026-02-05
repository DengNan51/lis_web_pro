<template>
  <div class="left-comp h-full flex overflow-hidden">
    <!-- 左侧：表格 -->
    <div class="flex-1 h-full overflow-hidden bg-white border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
      <div class="flex align-center gap-2 px-[12px] py-[8px]" style="border-bottom: 1px solid #e5e6eb">
        <!-- 单选 复选 -->
        <el-checkbox v-model="receiveForm.autoIncrement" :true-value="1" :false-value="0" label="自动新增" class="mr-[25px]" />
        <!-- 样本号 -->
        <el-input v-model="displaySampleNo" placeholder="样本号" class="w-[100px]" />
        <el-input v-model="receiveForm.barcode" placeholder="输入条码号/扫码" class="w-[270px]" :suffix-icon="Search"></el-input>
        <el-checkbox v-model="receiveForm.downward" :true-value="1" :false-value="0" label="向下" class="mr-[4px]" :disabled="receiveForm.autoIncrement === 1" />
        <el-checkbox v-model="receiveForm.refresh" :true-value="1" :false-value="0" label="刷新" class="mr-[4px]" />
        <el-button type="primary" @click="handleReceive">核收</el-button>
      </div>
      <!-- 搜索栏 -->
      <div class="border-b border-[#e5e6eb] px-[12px]">
        <!-- 高级搜索（折叠面板） -->
        <el-collapse v-model="activeCollapse">
          <el-collapse-item name="advanced">
            <template #title="{ isActive }">
              <div class="flex align-center gap-[12px]" @click.stop>
                <el-select v-model="searchForm.dateType" clearable class="w-[100px]" @change="handleSearch">
                  <el-option v-for="item in selectedOptions.dateTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <div class="w-[270px] overflow-hidden">
                  <el-date-picker v-model="searchForm.dateRange" type="daterange" range-separator="~" start-placeholder="请选择开始日期" end-placeholder="请选择结束日期" value-format="YYYY-MM-DD" size="default" class="w-full" style="width: 270px" @change="handleSearch" />
                </div>
                <el-radio-group v-model="searchForm.today" size="default" @change="handleSearch">
                  <el-radio v-for="item in selectedOptions.dateRangeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-radio-group>
                <div class="flex-1"></div>
              </div>
            </template>
            <!-- 右侧高级搜索按钮 -->
            <template #icon="{ isActive }">
              <span class="text-[#3562EC]">
                {{ isActive ? "收起" : "高级搜索" }}
              </span>
            </template>
            <!-- 高级内容搜索表单 -->
            <div class="flex gap-[12px] flex-wrap">
              <div class="flex gap-[12px]">
                <el-select v-model="searchForm.ybType" clearable class="w-[100px]" @change="handleSearch">
                  <el-option v-for="item in selectedOptions.ybTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-input v-model="searchForm.barcode" placeholder="请输入" class="w-[270px]" :suffix-icon="Search" @input="handleSearch"></el-input>
                <el-checkbox v-model="searchForm.fuzzyMatch" :true-value="1" :false-value="0" label="模糊匹配" class="mr-[4px]" @change="handleSearch" />
              </div>
              <div class="w-[100%]">
                <!-- 多选 复选 -->
                <el-checkbox-group v-model="searchForm.status" size="default" @change="handleSearch">
                  <el-checkbox :value="1" color="blue"><span class="text-[#3562EC]">检验中</span></el-checkbox>
                  <el-checkbox :value="2" color="green"><span class="text-[#3562EC]">检验确认</span></el-checkbox>
                  <el-checkbox :value="3" color="red"><span class="text-[#3562EC]">初审</span></el-checkbox>
                  <el-checkbox :value="4" color="yellow"><span class="text-[#3562EC]">审核</span></el-checkbox>
                  <el-checkbox :value="5" color="blue"><span class="text-[#E37318]">反审</span></el-checkbox>
                  <el-checkbox :value="6" color="green"><span class="text-[#2BA471]">智审</span></el-checkbox>
                  <el-checkbox :value="7" color="blue"><span class="text-[#E37318]">复查</span></el-checkbox>
                  <el-checkbox :value="8" color="blue"><span class="text-[#D54941]">删除</span></el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>

      <!-- 表格 -->
      <div class="flex-1 overflow-hidden p-2 pb-[0]">
        <ShowTable
          ref="tableRef"
          :columns="columns"
          :get-list-api="getTableListApi"
          :highlight-current-row="true"
          :pagination-is-show="false"
          :isShowSelection="true"
          :selection-width="55"
          @handleCurrentChange="handleRowClick"
          @handleSelectionChange="handleSelectionChange"
          @row-contextmenu="handleRowContextMenu"
        >
          <!-- 状态列自定义 -->
          <template #statusList="{ row }">
            <div class="flex items-center gap-[4px] flex-wrap">
              <!-- 根据 statusList 数组显示状态 -->
              <template v-if="row.statusList && row.statusList.length > 0">
                <div v-for="status in row.statusList" :key="status.id" class="downOtherIcons">
                  <div class="divBox" :class="getStatusClass(status.id)">{{ getStatusLabel(status.id) }}</div>
                </div>
              </template>

              <!-- 其他图标状态 -->
              <div v-if="row.urgentFlag === 1" class="downOtherIcons">
                <div class="divBox jz_statusStyle">急</div>
              </div>
              <div v-if="row.isPrinted === 1" class="downOtherIcons">
                <img src="@/assets/image/ybcl_view/icons/打印.svg" alt="" />
              </div>
              <div v-if="row.isAiReview === 9" class="downOtherIcons">
                <img src="@/assets/image/ybcl_view/icons/发布成功.svg" alt="" />
              </div>
              <div v-if="row.isAiReview === 10" class="downOtherIcons">
                <img src="@/assets/image/ybcl_view/icons/发布失败.svg" alt="" />
              </div>
            </div>
          </template>
          <template #urgentFlag="{ row }">
            <el-tag type="danger" v-if="row.urgentFlag">急</el-tag>
            <span v-else></span>
          </template>
        </ShowTable>
      </div>

      <!-- 底部统计 -->
      <div class="border-t border-[#e5e6eb] text-[14px]">
        <div class="px-3 py-[4px]">总样本数：{{ tableRef?.total || 0 }}</div>
        <div class="flex items-center justify-between px-[12px] py-[8px]" style="background: linear-gradient(90deg, #f5f8ff 0%, #f6f4ff 100%)">
          <span>检验人:{{ bottomInfo.checkUserName || "-" }}</span>
          <span>初审人:{{ bottomInfo.firstReviewUserName || "-" }}</span>
          <span>审核人:{{ bottomInfo.finalReviewUserName || "-" }}</span>
          <span>选中样本项目数:{{ bottomInfo.selectedCount }}</span>
        </div>
        <div class="flex items-center gap-[12px] px-[12px] py-[8px]">
          <span class="flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/蓝色感叹号.svg" alt="" class="w-[24px] h-[24px]" />
            基本信息存在
          </span>
          <span class="flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/绿勾.svg" alt="" class="w-[24px] h-[24px]" />
            项目检验完成
          </span>
          <span class="flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/智能审核通过.svg" alt="" class="w-[24px] h-[24px]" />
            智能审核成功
          </span>
          <span class="flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/智能审核失败.svg" alt="" class="w-[24px] h-[24px]" />
            智能审核失败
          </span>
          <span class="flex items-center gap-[8px]">
            <el-dropdown>
              <span class="el-dropdown-link">
                其他
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox jyz_statusStyle">检</div>
                      <span class="titleSpan">检验中</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox jyqr_statusStyle">确</div>
                      <span class="titleSpan">检验确认</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox chu_statusStyle">初</div>
                      <span class="titleSpan">初审</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox shen_statusStyle">审</div>
                      <span class="titleSpan">审核</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fu_statusStyle">复</div>
                      <span class="titleSpan">复检</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fu_statusStyle">反</div>
                      <span class="titleSpan">反审</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fu_statusStyle">删</div>
                      <span class="titleSpan">删除</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fu_statusStyle">急</div>
                      <span class="titleSpan">急</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/打印.svg" alt="" />
                      <span class="titleSpan">打印</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/警告.svg" alt="" />
                      <span class="titleSpan">警告</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/严重警告.svg" alt="" />
                      <span class="titleSpan">严重警告</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/危急.svg" alt="" />
                      <span class="titleSpan">危急</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/发布成功.svg" alt="" />
                      <span class="titleSpan">发布成功</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/发布失败.svg" alt="" />
                      <span class="titleSpan">发布失败</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox shen_statusStyle">阳</div>
                      <span class="titleSpan">阳性</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox shen_statusStyle">阴</div>
                      <span class="titleSpan">阴性</span>
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </span>
        </div>
      </div>
    </div>

    <!-- 右侧：样本基本信息（根据 showSampleInfo 控制显示） -->
    <div v-if="showSampleInfo" class="w-[300px] h-full overflow-hidden">
      <YbBaseInfo ref="ybBaseInfoRef" :sample-data="tableClickRow" :is-add-status="isAddStatus" />
    </div>

    <!-- 右键菜单 -->
    <ContextMenu v-model:visible="contextMenuVisible" :x="contextMenuX" :y="contextMenuY" :menu-items="contextMenuItems" @select="handleContextMenuSelect" />
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, computed } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import YbBaseInfo from "./YbBaseInfo.vue";
import ContextMenu from "./ContextMenu.vue";
import { Search, ArrowDown, InfoFilled } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import { debounce } from "lodash-es";
import {
  ybjy_left_ybxxTableList, // 样本列表表格接口
  ybjy_left_confirmSample // 检验确认
} from "@/api/server/ybjy/ybjy_left_yb.js";

const props = defineProps({
  showSampleInfo: {
    type: Boolean,
    default: true
  },
  groupId: {
    type: [String, Number],
    default: ""
  },
  // 是否为新增状态
  isAddStatus: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["rowClick", "selectionChange", "contextmenu-action"]);

const tableRef = ref();
const ybBaseInfoRef = ref(); // YbBaseInfo 组件引用
const activeCollapse = ref([]);

// 右键菜单相关
const contextMenuVisible = ref(false);
const contextMenuX = ref(0);
const contextMenuY = ref(0);
const contextMenuRow = ref(null); // 右键点击的行数据

// 状态映射函数
const getStatusLabel = (statusId) => {
  const statusMap = {
    0: "取", // 取消核收
    1: "检", // 检验中
    2: "确", // 检验确认
    3: "初", // 初审
    4: "审", // 审核
    5: "复", // 复检
    6: "反", // 反审
    7: "删", // 删除
    8: "急", // 急诊
    9: "智", // 智审成功
    10: "败", // 智审失败
    11: "印", // 打印
    12: "存", // 基本信息存在
    13: "完" // 项目检验完成
  };
  return statusMap[statusId] || "";
};

const getStatusClass = (statusId) => {
  const classMap = {
    0: "delete_statusStyle", // 取消核收
    1: "jyz_statusStyle", // 检验中
    2: "jyqr_statusStyle", // 检验确认
    3: "chu_statusStyle", // 初审
    4: "shenhe_statusStyle", // 审核
    5: "fu_statusStyle", // 复检
    6: "fanshen_statusStyle", // 反审
    7: "delete_statusStyle", // 删除
    8: "jz_statusStyle", // 急诊
    9: "chu_statusStyle", // 智审成功
    10: "fu_statusStyle", // 智审失败
    11: "jyz_statusStyle", // 打印
    12: "jyz_statusStyle", // 基本信息存在
    13: "chu_statusStyle" // 项目检验完成
  };
  return classMap[statusId] || "jyz_statusStyle";
};

// 核收表单初值
const emptyReceiveForm = {
  autoIncrement: 0, // 0-未勾选，1-勾选
  beginBarcode: 1, // 前缀选择（样本号1/条码2）
  barcode: "", // 条码输入
  downward: 0, // 0-未勾选，1-勾选
  refresh: 1 // 0-未勾选，1-勾选（默认勾选刷新）
};

// 核收表单
const receiveForm = reactive({ ...emptyReceiveForm });

// 搜索表单初值
const emptySearchForm = {
  dateType: 1, // 日期类型（默认检验日期）
  dateRange: [], // 日期范围
  today: 1, // 时间范围选择，默认选中当日
  ybType: 1, // 样本类型（样本号1/姓名2/条码号3）
  barcode: "", // 关键词输入
  fuzzyMatch: 0, // 0-未勾选，1-勾选
  status: [] // 状态多选（检验中、检验确认）
};

// 搜索表单
const searchForm = reactive({ ...emptySearchForm });

// 选中的样本数据
const tableClickRow = ref(null);
//选中的多行数据
const tableSelectedRows = ref([]);

// 显示的样本号（来自表格选中行）
const displaySampleNo = computed(() => {
  return tableClickRow.value?.sampleNo || "";
});

// 底部信息（来自表格选中行）
const bottomInfo = computed(() => {
  const selectedRows = tableSelectedRows.value;
  const currentRow = tableClickRow.value;

  return {
    checkUserName: currentRow?.checkUserName || "",
    firstReviewUserName: currentRow?.firstReviewUserName || "",
    finalReviewUserName: currentRow?.finalReviewUserName || "",
    selectedCount: selectedRows.length
  };
});

const selectedOptions = reactive({
  dateTypeOptions: [
    { label: "检验日期", value: 1 },
    { label: "核收日期", value: 2 },
    { label: "审核日期", value: 3 },
    { label: "分发日期", value: 4 }
  ],
  dateRangeOptions: [
    { label: "当日", value: 1 },
    { label: "两天内", value: 2 },
    { label: "三天内", value: 3 }
  ],
  ybTypeOptions: [
    { label: "样本号", value: 1 },
    { label: "姓名", value: 2 },
    { label: "条码号", value: 3 }
  ]
});
// 右键菜单配置
const contextMenuItems = [
  { key: "refresh", label: "刷新", disabled: false },
  { key: "initialReview", label: "初审", disabled: false },
  { key: "audit", label: "审核", disabled: false },
  { key: "printReport", label: "打印报告", disabled: false },
  { key: "viewApplication", label: "查看申请单", disabled: false },
  { key: "cancelAudit", label: "取消审核", disabled: false },
  { key: "convertToQC", label: "常规转质控", disabled: false },
  { key: "reprintBarcode", label: "补打条码", disabled: false },
  { key: "revokeReceipt", label: "取消核收", disabled: false }
];

// 表格列配置（使用后端返回字段名）
const columns = [
  { prop: "statusList", label: "状态", width: 160, showOverflowTooltip: false },
  { prop: "sampleNo", label: "样本号", minWidth: 100 },
  { prop: "checkDate", label: "检验日期", minWidth: 110 },
  { prop: "inspectionTime", label: "检验时间", minWidth: 110 },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 120 },
  { prop: "urgentFlag", label: "急", minWidth: 60 },
  { prop: "itemName", label: "申请项目", minWidth: 120 },
  { prop: "distributeTime", label: "分发时间", minWidth: 120 },
  { prop: "acceptTime", label: "签收时间", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 120 },
  { prop: "genderName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 60 },
  { prop: "bedNo", label: "床号", minWidth: 120 },
  { prop: "visitNo", label: "登记号", minWidth: 120 },
  { prop: "visitNo", label: "门诊号", minWidth: 120 },
  { prop: "medicalRecordNo", label: "病案号", minWidth: 120 },
  { prop: "inspectTime", label: "送检时间", minWidth: 120 },
  { prop: "sampleTime", label: "采样时间", minWidth: 120 }
];

// 真实数据 API
const getTableListApi = async (params) => {
  try {
    // 构建接口入参
    const requestData = {
      keyword: searchForm.barcode,
      queryType: searchForm.ybType,
      fuzzy: searchForm.fuzzyMatch,
      sampleStatus: searchForm.status, // 已经是 number 数组，无需转换
      timeType: searchForm.dateType,
      startTime: searchForm.dateRange?.[0],
      endTime: searchForm.dateRange?.[1],
      groupId: props.groupId
    };

    const res = await ybjy_left_ybxxTableList(requestData);

    if (res.code === 0 && res.data) {
      // return {
      //   code: 200,
      //   data: {
      //     records: res.data,
      //     total: res.data.length
      //   }
      // };
      return res;
    }

    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  } catch (error) {
    console.error("获取样本列表失败:", error);
    return {
      code: 500,
      data: {
        records: [],
        total: 0
      }
    };
  }

  // 以下为Mock数据，保留作为fallback
  /* return new Promise((resolve) => {
    setTimeout(() => {
      const sampleTypes = ["血清", "尿液", "粪便", "血液", "痰液", "脳脊液"];
      const names = ["张三", "李四", "王五", "赵六", "刘七", "陈八", "周九", "吴十", "郑十一", "孙十二"];
      const genders = ["男", "女"];
      const applyItems = ["血常规", "尿常规", "血生化", "肿瘤标志物", "内分泌", "免疫功能"];

      const mockData = Array.from({ length: 50 }, (_, i) => {
        const randomDate = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
        const dateStr = `${randomDate.getFullYear()}/${String(randomDate.getMonth() + 1).padStart(2, "0")}/${String(randomDate.getDate()).padStart(2, "0")}`;
        const timeStr = `${String(Math.floor(Math.random() * 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`;
        const isUrgent = Math.random() < 0.2; // 20%概率为急诊
        const newlyData = i % 3 === 0 ? 1 : 0; // 每3条数据有1条是新增状态（可编辑）

        return {
          id: i + 1,
          sampleNumber: `YB${String(i + 1).padStart(4, "0")}`, // YB0001格式
          checkDate: dateStr,
          checkTime: Math.random() > 0.3 ? timeStr : "", // 70%概率有检验时间
          sampleType: sampleTypes[i % sampleTypes.length],
          barcode: `BC${String(Math.floor(Math.random() * 1000000)).padStart(6, "0")}`, // BC123456格式
          urgentFlag: isUrgent,
          applyItem: applyItems[Math.floor(Math.random() * applyItems.length)],
          dispatchTime: Math.random() > 0.4 ? `${dateStr} ${timeStr}` : "",
          receiptTime: Math.random() > 0.5 ? `${dateStr} ${timeStr}` : "",
          name: names[i % names.length],
          gender: genders[i % genders.length],
          age: Math.floor(Math.random() * 80) + 1,
          bedNumber: Math.random() > 0.6 ? `${Math.floor(Math.random() * 9) + 1}-${String(Math.floor(Math.random() * 50) + 1).padStart(2, "0")}` : "", // 无床号表示门诊
          registrationNumber: `REG${String(i + 1).padStart(6, "0")}`,
          outpatientNumber: Math.random() > 0.4 ? `OUT${String(i + 1).padStart(6, "0")}` : "",
          inpatientNumber: Math.random() > 0.5 ? `IN${String(i + 1).padStart(6, "0")}` : "",
          medicalRecordNumber: `MR${String(i + 1).padStart(8, "0")}`,
          sendTime: `${dateStr} ${timeStr}`,
          samplingTime: `${dateStr} ${String(Math.floor(Math.random() * 24)).padStart(2, "0")}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
          receiveTime: `${dateStr} ${timeStr}`,
          sealTime: Math.random() > 0.5 ? `${dateStr} ${timeStr}` : "",
          inspectTime: Math.random() > 0.5 ? `${dateStr} ${timeStr}` : "",
          clinicalDiagnosis: "高血压",
          ethnicity: "汉族",
          wardArea: Math.random() > 0.5 ? "内科病区" : "",
          department: "内科",
          doctor: "李医生",
          medicalOrg: "某某医院",
          newlyData, // 0-非新增（不可编辑），1-新增（可编辑）
          // 底部信息字段
          checkUserName: i % 5 === 0 ? "张敏" : i % 5 === 1 ? "李四" : i % 5 === 2 ? "王五" : "",
          firstReviewUserName: i % 4 === 0 ? "李医生" : i % 4 === 1 ? "张医生" : "",
          finalReviewUserName: i % 3 === 0 ? "迪丽热巴·迪力木拉提" : i % 3 === 1 ? "赵医生" : "",
          // 状态图标（随机分配）
          checkIcon: i % 7 === 0, // 检验中
          initialIcon: i % 7 === 1, // 初审
          auditIcon: i % 7 === 2, // 审核
          recheckIcon: i % 7 === 3, // 复查
          infoIcon: i % 5 === 0, // 信息图标
          successIcon: i % 7 === 4, // 成功图标
          printIcon: i % 8 === 5, // 打印图标
          warningIcon: i % 10 === 6, // 警告图标
          criticalIcon: i % 15 === 7 // 危急图标
        };
      });

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 300);
  }); */
};

// 搜索（防抖处理）
const handleSearch = debounce(() => {
  tableRef.value?.getList(searchForm, true);
}, 500);

// 核收操作
const handleReceive = async () => {
  if (!receiveForm.barcode.trim()) {
    ElMessage.warning("请输入样本号或条码");
    return;
  }

  try {
    // 调用后端核收接口 - 这里使用检验确认接口
    const requestData = {
      barCode: receiveForm.barcode,
      groupId: props.groupId
    };

    const res = await ybjy_left_confirmSample(requestData);

    if (res.code === 0) {
      ElMessage.success(`核收成功: ${receiveForm.barcode}`);

      // 核收成功后处理
      // 1. 如果勾选了刷新，刷新列表
      if (receiveForm.refresh === 1) {
        await refreshList();
      }

      // 2. 如果勾选了向下，选中下一行
      if (receiveForm.downward === 1 && tableRef.value) {
        const currentData = tableRef.value.tableData || [];
        const currentIndex = currentData.findIndex((item) => item.id === tableClickRow.value?.id);

        if (currentIndex !== -1 && currentIndex < currentData.length - 1) {
          // 选中下一行
          const nextRow = currentData[currentIndex + 1];
          tableClickRow.value = nextRow;

          // 高亮下一行
          tableRef.value.setCurrentRow(nextRow);
        }
      }

      // 3. 清空输入框
      receiveForm.barcode = "";
    } else {
      ElMessage.error(res.message || "核收失败");
    }
  } catch (error) {
    console.error("核收失败:", error);
    ElMessage.error("核收失败: " + (error.message || "未知错误"));
  }
};
// 监听 groupId 变化，重新获取数据
watch(
  () => props.groupId,
  (newVal) => {
    if (newVal) {
      refreshList();
    }
  }
);

// 监听today选择变化，自动设置日期范围
watch(
  () => searchForm.today,
  (newVal) => {
    const today = dayjs();

    if (newVal === "1") {
      // 当日：今天-今天
      searchForm.dateRange = [today.format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
    } else if (newVal === "2") {
      // 两天内：昨天-今天
      searchForm.dateRange = [today.subtract(1, "day").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
    } else if (newVal === "3") {
      // 三天内：前天-今天
      searchForm.dateRange = [today.subtract(2, "day").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
    }
  },
  { immediate: true } // 立即执行，设置默认值
);

// 监听日期范围变化，检查是否需要清空today选中
watch(
  () => searchForm.dateRange,
  (newRange) => {
    if (!newRange || newRange.length !== 2) {
      return;
    }

    const today = dayjs();
    const [start, end] = newRange;

    // 检查是否匹配预设范围
    const todayRange = [today.format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
    const twoDayRange = [today.subtract(1, "day").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
    const threeDayRange = [today.subtract(2, "day").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];

    if (start === todayRange[0] && end === todayRange[1]) {
      searchForm.today = "1";
    } else if (start === twoDayRange[0] && end === twoDayRange[1]) {
      searchForm.today = "2";
    } else if (start === threeDayRange[0] && end === threeDayRange[1]) {
      searchForm.today = "3";
    } else {
      // 不在预设范围内，清空单选组选中
      searchForm.today = "";
    }
  }
);

// 监听自动新增勾选状态，勾选时取消向下勾选
watch(
  () => receiveForm.autoIncrement,
  (newVal) => {
    if (newVal === 1) {
      // 勾选自动新增时，取消向下勾选
      receiveForm.downward = 0;
    }
  }
);

// 行点击
const handleRowClick = (row) => {
  tableClickRow.value = row;
  emit("rowClick", row);
};

// 多选
const handleSelectionChange = (rows) => {
  tableSelectedRows.value = rows;
  emit("selectionChange", rows);
};

// 刷新列表
const refreshList = () => {
  if (tableRef.value?.getList) {
    tableRef.value.getList(searchForm, true);
  }
};

// 清空样本基本信息表单
const clearBaseForm = () => {
  // 先清空选中的行
  tableClickRow.value = null;

  // 调用 YbBaseInfo 的 clearForm 方法
  if (ybBaseInfoRef.value?.clearForm) {
    ybBaseInfoRef.value.clearForm();
  }
};

onMounted(() => {
  refreshList();
});

// 表格行右键事件
const handleRowContextMenu = (row, column, event) => {
  event.preventDefault(); // 阻止默认右键菜单
  contextMenuRow.value = row;
  contextMenuX.value = event.clientX;
  contextMenuY.value = event.clientY;
  contextMenuVisible.value = true;
};

// 右键菜单选择
const handleContextMenuSelect = (key) => {
  if (!contextMenuRow.value) return;

  // 发射事件到父组件
  emit("contextmenu-action", {
    action: key,
    row: contextMenuRow.value
  });
};

// 暴露方法供父组件调用
defineExpose({
  refreshList,
  clearBaseForm
});
</script>

<style scoped lang="scss">
.left-comp {
  :deep(.el-collapse-item__header) {
    height: auto;
    line-height: normal;
    padding: 0;
    border: none;
    background: transparent;
  }

  :deep(.el-collapse-item__content) {
    padding-bottom: 0;
  }

  :deep(.el-radio) {
    --el-radio-font-size: 13px;
    margin-right: 12px;
  }
}

.downOtherIcons {
  display: flex;
  align-items: center;

  .divBox {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
  }

  .titleSpan {
    color: var(--text-icon-font-gy-190-primary, rgba(0, 0, 0, 0.9));

    /* Body/Medium */
    font-family: "PingFang SC";
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 22px;
    /* 157.143% */
    margin-left: 8px;
  }

  .imgStyle {
    width: 24px;
    height: 24px;
  }

  //   检验中
  .jyz_statusStyle {
    color: #3562ec;
    background: #d9e1ff;
  }

  //检验确认
  .jyqr_statusStyle {
    color: #3562ec;
    background: #d9e1ff;
  }

  //   初
  .chu_statusStyle {
    color: #2ba471;
    background: #c6f3d7;
  }

  //审核
  .shenhe_statusStyle {
    color: #35a6ec;
    background: #3a3a3a;
  }

  //复检
  .fu_statusStyle {
    color: #e37318;
    background: #ffd9c2;
  }

  //反审
  .fanshen_statusStyle {
    color: #e37318;
    background: #fff;
  }

  //删除
  .delete_statusStyle {
    //褐色字
    color: #dbbebd;
    background: #ca6160;
  }

  //急诊
  .jz_statusStyle {
    color: #fff;
    background: #fff;
    border-radius: 4px;
  }

  //阴性
  .yin_statusStyle {
    color: #fff;
    background: #2ba471;
  }

  //阳性
  .yang_statusStyle {
    color: #fff;
    background: #e37318;
  }
}
</style>
