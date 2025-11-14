<template>
  <el-drawer
    :model-value="visible"
    @update:model-value="handleVisibleChange"
    :title="title"
    :size="1348"
    :destroy-on-close="true"
    @closed="handleClose"
  >
    <div class="drawer-container">
      <!-- 左侧导航 -->
      <div class="nav-section">
        <div
          v-for="item in navItems"
          :key="item.key"
          class="nav-item"
          :class="{ active: activeNav === item.key }"
          @click="scrollToSection(item.key)"
        >
          {{ item.label }}
        </div>
      </div>

      <!-- 右侧内容区 -->
      <div class="content-section" ref="contentRef" @scroll="handleScroll">
        <!-- 参保人信息 -->
        <section id="personInfo" class="section-block">
          <h3 class="section-title">参保人信息</h3>
          <div class="info-grid">
            <div class="info-grid">
              <div
                v-for="item in personInfoFields"
                :key="item.field"
                class="info-item"
              >
                <span class="label">{{ item.label }}：</span>
                <el-tooltip
                  :content="detailData?.personInfo?.[item.field]"
                  placement="top-start"
                >
                  <span class="value text-ellipsis max-w-48">{{
                    detailData?.personInfo?.[item.field]
                  }}</span>
                </el-tooltip>
              </div>
            </div>
          </div>
        </section>

        <!-- 就诊信息 -->
        <section id="visitInfo" class="section-block">
          <h3 class="section-title">就诊信息</h3>
          <div class="visit-info-table">
            <template v-for="(row, index) in visitInfoRows" :key="index">
              <div class="info-row">
                <template v-for="item in row" :key="item.field">
                  <div class="info-cell label-cell">{{ item.label }}</div>
                  <div class="info-cell value-cell">
                    <el-tooltip
                      :content="detailData?.visitInfo?.[item.field]"
                      placement="top-start"
                    >
                      <span class="value text-ellipsis max-w-80">{{
                        detailData?.visitInfo?.[item.field]
                      }}</span>
                    </el-tooltip>
                  </div>
                </template>
              </div>
            </template>
          </div>
        </section>

        <!-- 诊断信息 -->
        <section id="diagnoseInfo" class="section-block">
          <h3 class="section-title">诊断信息</h3>
          <el-table
            :data="detailData?.diagnoseList"
            :columns="diagnoseColumns"
            style="width: 100%"
            border
          >
            <el-table-column
              v-for="col in diagnoseColumns"
              :key="col.prop"
              v-bind="col"
            />
          </el-table>
        </section>

        <!-- 处方/医嘱信息 -->
        <section id="prescriptionInfo" class="section-block">
          <h3 class="section-title">处方/医嘱信息</h3>
          <el-table
            :data="detailData?.prescriptionList"
            :columns="prescriptionColumns"
            border
          >
            <el-table-column
              v-for="col in prescriptionColumns"
              :key="col.prop"
              v-bind="col"
            />
          </el-table>
        </section>

        <!-- 手术操作信息 -->
        <section id="operationInfo" class="section-block">
          <h3 class="section-title">手术操作信息</h3>
          <el-table
            :data="detailData?.operationList"
            :columns="operationColumns"
            border
          >
            <el-table-column
              v-for="col in operationColumns"
              :key="col.prop"
              v-bind="col"
            />
          </el-table>
        </section>
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { ref, watch } from "vue";
import { useAsyncState, useThrottleFn } from "@vueuse/core";

// Props 定义
const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: "入参明细",
  },
  recordId: {
    type: [String, Number],
    required: true,
  },
});

const emit = defineEmits(["update:visible", "close"]);

// 导航配置
const navItems = [
  { key: "personInfo", label: "参保人信息" },
  { key: "visitInfo", label: "就诊信息" },
  { key: "diagnoseInfo", label: "诊断信息" },
  { key: "prescriptionInfo", label: "处方/医嘱信息" },
  { key: "operationInfo", label: "手术操作信息" },
];
// 参保人信息字段配置
const personInfoFields = [
  { field: "insuredId", label: "参保人标识" },
  { field: "name", label: "姓名" },
  { field: "gender", label: "性别" },
  { field: "birthDate", label: "出生日期" },
  { field: "regionCode", label: "统筹区编码" },
  { field: "currentVisitId", label: "当前就诊标识" },
];
// 就诊信息字段配置（按4列布局分组）
const visitInfoRows = [
  [
    { field: "visitId", label: "就诊ID" },
    { field: "orgName", label: "医疗机构名称" },
  ],
  [
    { field: "orgRegionCode", label: "机构行政区划编码" },
    { field: "orgType", label: "机构类型" },
  ],
  [
    { field: "orgLevel", label: "机构等级" },
    { field: "admissionDate", label: "入院日期" },
  ],
  [
    { field: "dischargeDate", label: "出院日期" },
    { field: "doctorName", label: "医师姓名" },
  ],
  [
    { field: "admissionDept", label: "入院科室名称" },
    { field: "dischargeDept", label: "出院科室名称" },
  ],
  [
    { field: "visitDecision", label: "就诊类" },
    { field: "medicalType", label: "医疗类别" },
  ],
  [
    { field: "survivalStatus", label: "生育状态" },
    { field: "totalFee", label: "总费用" },
  ],
  [
    { field: "selfPayAmount", label: "自费金额" },
    { field: "insuranceType", label: "险种" },
  ],
  [
    { field: "reimbursementStatus", label: "报销标志" },
    { field: "nonlocalTreatment", label: "异地就医标志" },
  ],
];

const activeNav = ref("personInfo");
const contentRef = ref(null);
const isScrolling = ref(false);
// 表格列配置
const diagnoseColumns = [
  {
    prop: "diagnoseId",
    label: "诊断标识",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "diagnoseType",
    label: "出入院诊断类别",
    minWidth: 150,
    showOverflowTooltip: true,
  },
  {
    prop: "mainDiagnose",
    label: "主诊断标志",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "diagnoseNo",
    label: "诊断排序号",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "diagnoseCode",
    label: "诊断编码",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "diagnoseName",
    label: "诊断名称",
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: "diagnoseDate",
    label: "诊断日期",
    minWidth: 120,
    showOverflowTooltip: true,
  },
];

const prescriptionColumns = [
  {
    prop: "prescriptionNo",
    label: "处方号",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "longShortFlag",
    label: "长期/临时",
    minWidth: 100,
    showOverflowTooltip: true,
  },
  {
    prop: "catalogType",
    label: "目录类别",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "chargeType",
    label: "收费类别",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalBehavior",
    label: "医嘱行为",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "hospitalItemCode",
    label: "医院目录代码",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "hospitalItemName",
    label: "医院目录名称",
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: "hospitalItemType",
    label: "医院目录剂型",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalItemCode",
    label: "医保目录代码",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalItemName",
    label: "医保目录名称",
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalItemType",
    label: "医保目录剂型",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalItemLevel",
    label: "医保目录等级",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalItemPrice",
    label: "医保目录价格",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "medicalItemNote",
    label: "医保目录注记",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  { prop: "quantity", label: "数量", minWidth: 80, showOverflowTooltip: true },
  {
    prop: "unitPrice",
    label: "单价",
    minWidth: 100,
    showOverflowTooltip: true,
  },
  {
    prop: "totalFee",
    label: "总费用",
    minWidth: 100,
    showOverflowTooltip: true,
  },
  {
    prop: "selfPayAmount",
    label: "自费金额",
    minWidth: 100,
    showOverflowTooltip: true,
  },
  {
    prop: "selfPayRatio",
    label: "自付金额",
    minWidth: 100,
    showOverflowTooltip: true,
  },
  {
    prop: "specification",
    label: "规格",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "prescriptionStartTime",
    label: "医嘱开始时间",
    minWidth: 160,
    showOverflowTooltip: true,
  },
  {
    prop: "prescriptionEndTime",
    label: "医嘱停止时间",
    minWidth: 160,
    showOverflowTooltip: true,
  },
  {
    prop: "prescriptionDept",
    label: "下达医嘱科室名称",
    minWidth: 160,
    showOverflowTooltip: true,
  },
  {
    prop: "prescriptionDoctor",
    label: "下达医嘱医生姓名",
    minWidth: 160,
    showOverflowTooltip: true,
  },
  {
    prop: "executeDept",
    label: "开处方(医嘱)医生职称",
    minWidth: 180,
    showOverflowTooltip: true,
  },
  {
    prop: "assistantMethod",
    label: "是否当前处方(医嘱)",
    minWidth: 180,
    showOverflowTooltip: true,
  },
];

const operationColumns = [
  {
    prop: "operationId",
    label: "手术操作ID",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "operationName",
    label: "手术操作代码",
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: "operationLevel",
    label: "手术操作名称",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "operationFlag",
    label: "手术操作标志",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "operationDate",
    label: "手术操作日期",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "anesthesia",
    label: "麻醉方式",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "surgeon",
    label: "术者医师姓名",
    minWidth: 120,
    showOverflowTooltip: true,
  },
  {
    prop: "assistant",
    label: "麻醉医师姓名",
    minWidth: 120,
    showOverflowTooltip: true,
  },
];

// 获取数据
const { state: detailData, execute: fetchDetail } = useAsyncState(
  async () => {
    if (!props.recordId) return null;

    // 模拟接口请求
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return {
      personInfo: {
        insuredId: "8765429849",
        name: "张三",
        gender: "男",
        birthDate: "2000-01-01",
        regionCode: "610000",
        currentVisitId: "86646372839272463484发发个人挖人",
      },
      visitInfo: {
        visitId: "JZ202401001",
        orgName: "XX医院",
        orgRegionCode: "610000",
        orgType: "三级甲等",
        orgLevel: "三级",
        admissionDate: "2024-01-01",
        dischargeDate: "2024-01-15",
        doctorName:
          "李医生李医生李医生李医生李医生李医生李医生李医生李医生李医生李医生李医生李医生李医生李医生",
        admissionDept: "内科",
        dischargeDept: "内科",
        visitDecision: "住院",
        medicalType: "住院",
        survivalStatus: "在院",
        totalFee: "10000.00",
        selfPayAmount: "1000.00",
        insuranceType: "职工医保",
        reimbursementStatus: "已报销",
        nonlocalTreatment: "否",
      },
      diagnoseList: Array.from({ length: 10 }, (_, index) => ({
        diagnoseId: `D${index + 1}`,
        diagnoseType: "入院诊断",
        mainDiagnose: index % 2 === 0 ? "是" : "否",
        diagnoseNo: index + 1,
        diagnoseCode: `D${index + 1}`,
        diagnoseName: `诊断${index + 1}`,
        diagnoseDate: "2024-01-01",
      })),
      prescriptionList: Array.from({ length: 10 }, (_, index) => ({
        prescriptionNo: `P${index + 1}`,
        longShortFlag: index % 2 === 0 ? "长期" : "临时",
        catalogType: "西药",
        chargeType: "医保",
        medicalBehavior: "用药",
        hospitalItemCode: `H${index + 1}`,
        hospitalItemName: `药品${index + 1}`,
        hospitalItemType: "片剂",
        medicalItemCode: `M${index + 1}`,
        medicalItemName: `医保药品${index + 1}`,
        medicalItemType: "片剂",
        medicalItemLevel: "甲类",
        medicalItemPrice: (100 + index * 10).toFixed(2),
        medicalItemNote: "备注信息",
        quantity: 10 + index,
        unitPrice: (10 + index).toFixed(2),
        totalFee: ((10 + index) * (10 + index)).toFixed(2),
        selfPayAmount: ((10 + index) * 0.3).toFixed(2),
        selfPayRatio: "30%",
        specification: "10mg*10片/盒",
        prescriptionStartTime: "2024-01-01 08:00:00",
        prescriptionEndTime: "2024-01-07 08:00:00",
        prescriptionDept: "内科",
        prescriptionDoctor: "张医生",
        executeDept: "主治医师",
        assistantMethod: "局部麻醉",
      })),
      operationList: Array.from({ length: 10 }, (_, index) => ({
        operationId: `O${index + 1}`,
        operationName: `手术${index + 1}`,
        operationLevel: "一级",
        operationDate: "2024-01-01",
        surgeon: "张医生",
        anesthesia: "局部麻醉",
        assistant: "李医生",
        operationFlag: "是",
      })),
    };
  },
  null,
  { immediate: false }
);

// 锚点定位
const scrollToSection = async (key) => {
  activeNav.value = key;
  const element = document.getElementById(key);
  if (!element || !contentRef.value) return;

  isScrolling.value = true;

  try {
    await contentRef.value.scrollTo({
      top: element.offsetTop - 52, // 添加顶部间距
      behavior: "smooth",
    });
    console.log(element.offsetTop);

    // 等待滚动动画完成
    setTimeout(() => {
      isScrolling.value = false;
    }, 500);
  } catch (error) {
    console.error("滚动失败:", error);
    isScrolling.value = false;
  }
};
// 监听滚动位置更新激活的导航项
const handleScroll = useThrottleFn(() => {
  if (!contentRef.value || isScrolling.value) return;
  const sections = navItems.map((item) => ({
    key: item.key,
    element: document.getElementById(item.key),
  }));

  // 查找当前可见的部分
  let currentSection = sections[0];
  for (const section of sections) {
    const element = section.element;
    if (!element) continue;

    const rect = element.getBoundingClientRect();
    const containerRect = contentRef.value.getBoundingClientRect();

    // 判断元素是否在可视区域内
    if (
      rect.top >= containerRect.top - 50 &&
      rect.top <= containerRect.bottom - 100
    ) {
      currentSection = section;
      break;
    }
  }

  if (currentSection && activeNav.value !== currentSection.key) {
    activeNav.value = currentSection.key;
  }
}, 100);

// 处理抽屉显示状态变化
const handleVisibleChange = (val) => {
  emit("update:visible", val);
};

// 关闭抽屉
const handleClose = () => {
  emit("close");
};

// 监听visible和recordId变化，加载数据
watch(
  [() => props.visible, () => props.recordId],
  ([newVisible, newRecordId]) => {
    if (newVisible && newRecordId) {
      fetchDetail();
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
.drawer-container {
  display: flex;
  height: 100%;

  .nav-section {
    width: 160px;
    padding: 12px;
    border-right: 1px solid #ebeef5;
    display: flex;
    flex-direction: column;
    gap: 8px;
    .nav-item {
      padding: 8px 12px;
      cursor: pointer;
      transition: all 0.3s;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.08);
      &:hover {
        background-color: #f5f7fa;
      }

      &.active {
        background-color: #d7e0fb;
      }
    }
  }

  .content-section {
    flex: 1;
    padding: 20px;
    overflow-y: auto;

    .section-block {
      margin-bottom: 24px;

      .section-title {
        display: flex;
        width: 159px;
        height: 28px;
        margin-top: 12px;
        margin-bottom: 16px;
        padding: 3px 8px;
        align-items: center;
        gap: 8px;
        color: #333;

        font-size: 14px;
        font-weight: 500;
        background: linear-gradient(
          270deg,
          rgba(228, 235, 255, 0) 0%,
          #e4ebff 100%
        );
      }

      .info-grid {
        display: grid;
        width: 100%;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 16px;

        .info-item {
          display: flex;
          align-items: center;
          text-wrap: nowrap;

          .label {
            color: #606266;
          }

          .value {
            margin-left: 8px;
            color: #303133;
          }
        }
      }

      .visit-info-table {
        border: 1px solid #f9fafb;
        border-radius: 4px;

        .info-row {
          display: grid;
          grid-template-columns: 150px 1fr 150px 1fr; // 修改为4列布局，左右两列标签固定宽度
          border-bottom: 1px solid #f9fafb;
          text-wrap: nowrap;
          &:last-child {
            border-bottom: none;
          }

          .info-cell {
            padding: 12px 16px;
            line-height: 20px;
            min-height: 44px;
            display: flex;
            align-items: center;

            &.label-cell {
              background-color: #f5f7fa;
              font-weight: 500;
              color: #606266;
              border-right: 1px solid #f9fafb;
            }

            &.value-cell {
              color: #303133;
            }
          }
        }
      }
    }
  }
  .text-ellipsis {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-block;
  }
}
</style>
