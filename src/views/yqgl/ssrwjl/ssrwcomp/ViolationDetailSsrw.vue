<template>
  <div class="w-full h-full flex flex-col gap-[20px] overflow-y-auto ui-scrollbar-style" >
    <!-- 病人信息 -->
    <div class="patient-info-card">
      <div class="info-item">
        <span class="label">参保人ID：</span>
        <el-tooltip :content="patientInfo.id || ''" placement="top" :disabled="!patientInfo.id">
          <span class="value">{{ patientInfo.id || "" }}</span>
        </el-tooltip>
      </div>
      <div class="info-item">
        <span class="label">姓名：</span>
        <!-- <el-tooltip :content="patientInfo.name || ''" placement="top" :disabled="!patientInfo.name"> -->
          <span class="value">{{ patientInfo.name || "" }}</span>
        <!-- </el-tooltip> -->
      </div>
      <div class="info-item">
        <span class="label">性别：</span>
        <!-- <el-tooltip :content="patientInfo.gender || ''" placement="top" :disabled="!patientInfo.gender"> -->
          <span class="value">{{ patientInfo.gender || "" }}</span>
        <!-- </el-tooltip> -->
      </div>
      <div class="info-item">
        <span class="label">年龄：</span>
        <!-- <el-tooltip :content="patientInfo.age ? `${patientInfo.age}岁` : ''" placement="top" :disabled="!patientInfo.age"> -->
          <span class="value">{{ patientInfo.age ? `${patientInfo.age}岁` : "" }}</span>
        <!-- </el-tooltip> -->
      </div>
      <div class="info-item">
        <span class="label">保险类型：</span>
        <!-- <el-tooltip :content="patientInfo.insuranceType || ''" placement="top" :disabled="!patientInfo.insuranceType"> -->
          <span class="value">{{ patientInfo.insuranceType || "" }}</span>
        <!-- </el-tooltip> -->
      </div>
      <div class="info-item">
        <span class="label">参保地：</span>
        <el-tooltip :content="patientInfo.insurancePlace || ''" placement="top" :disabled="!patientInfo.insurancePlace">
          <span class="value">{{ patientInfo.insurancePlace || "" }}</span>
        </el-tooltip>
      </div>
    </div>

    <!-- 就诊信息、结算信息 -->
    <div class="flex gap-[20px]">
      <div class="flex-1 overflow-hidden flex flex-col">
        <TitleShaw title="就诊信息" class="mb-[8px]" />
        <table class="border-table" border="1">
          <tr>
            <td>
              <!-- <el-tooltip :content="`就诊ID：${visitInfo.visitId || ''}`" placement="top" :disabled="!visitInfo.visitId"> -->
                <span class="table-cell-content">就诊ID：{{ visitInfo.visitId || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
            <td>
              <!-- <el-tooltip :content="`医疗类别：${visitInfo.medicalType || ''}`" placement="top" :disabled="!visitInfo.medicalType"> -->
                <span class="table-cell-content">医疗类别：{{ visitInfo.medicalType || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
            <td>
              <!-- <el-tooltip :content="`医疗机构：${visitInfo.hospital || ''}`" placement="top" :disabled="!visitInfo.hospital"> -->
                <span class="table-cell-content">医疗机构：{{ visitInfo.hospital || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
          </tr>
          <tr>
            <td>
              <!-- <el-tooltip :content="`机构等级：${visitInfo.hospitalLevel || ''}`" placement="top" :disabled="!visitInfo.hospitalLevel"> -->
                <span class="table-cell-content">机构等级：{{ visitInfo.hospitalLevel || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
            <td>
              <!-- <el-tooltip :content="`入院科室：${visitInfo.department || ''}`" placement="top" :disabled="!visitInfo.department"> -->
                <span class="table-cell-content">入院科室：{{ visitInfo.department || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
            <td>
              <!-- <el-tooltip :content="`入院时间：${visitInfo.visitTime || ''}`" placement="top" :disabled="!visitInfo.visitTime"> -->
                <span class="table-cell-content">入院时间：{{ visitInfo.visitTime || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
          </tr>
          <tr>
            <td>
              <!-- <el-tooltip :content="`住院天数：${visitInfo.inpatientDays || 0}天`" placement="top"> -->
                <span class="table-cell-content">住院天数：{{ visitInfo.inpatientDays || 0 }}天</span>
              <!-- </el-tooltip> -->
            </td>
            <td>
              <!-- <el-tooltip :content="`出院科室：${visitInfo.dischargeDepartment || ''}`" placement="top" :disabled="!visitInfo.dischargeDepartment"> -->
                <span class="table-cell-content">出院科室：{{ visitInfo.dischargeDepartment || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
            <td>
              <!-- <el-tooltip :content="`出院时间：${visitInfo.dischargeTime || ''}`" placement="top" :disabled="!visitInfo.dischargeTime"> -->
                <span class="table-cell-content">出院时间：{{ visitInfo.dischargeTime || "" }}</span>
              <!-- </el-tooltip> -->
            </td>
          </tr>
        </table>
      </div>
      <div class="flex-1 overflow-hidden flex flex-col">
        <TitleShaw title="结算信息" class="mb-[8px]" />
        <table class="border-table" border="1">
          <tr>
            <td>
              <el-tooltip :content="`医疗总费用：${feeInfo.totalFee || ''}`" placement="top" :disabled="!feeInfo.totalFee">
                <span class="table-cell-content">医疗总费用：{{ feeInfo.totalFee || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`结算ID：${feeInfo.settlementId || ''}`" placement="top" :disabled="!feeInfo.settlementId">
                <span class="table-cell-content">结算ID：{{ feeInfo.settlementId || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`结算时间：${feeInfo.settlementTime || ''}`" placement="top" :disabled="!feeInfo.settlementTime">
                <span class="table-cell-content">结算时间：{{ feeInfo.settlementTime || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`基金支付总额：${feeInfo.fundPayAmount || ''}`" placement="top" :disabled="!feeInfo.fundPayAmount">
                <span class="table-cell-content">基金支付总额：{{ feeInfo.fundPayAmount || "" }}</span>
              </el-tooltip>
            </td>
          </tr>
          <tr>
            <td>
              <el-tooltip :content="`统筹支付金额：${feeInfo.poolPayAmount || ''}`" placement="top" :disabled="!feeInfo.poolPayAmount">
                <span class="table-cell-content">统筹支付金额：{{ feeInfo.poolPayAmount || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`符合规范金额：${feeInfo.complianceAmount || ''}`" placement="top" :disabled="!feeInfo.complianceAmount">
                <span class="table-cell-content">符合规范金额：{{ feeInfo.complianceAmount || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`超限价自费：${feeInfo.overlimitSelfPay || ''}`" placement="top" :disabled="!feeInfo.overlimitSelfPay">
                <span class="table-cell-content">超限价自费：{{ feeInfo.overlimitSelfPay || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`全自费金额：${feeInfo.fullSelfPay || ''}`" placement="top" :disabled="!feeInfo.fullSelfPay">
                <span class="table-cell-content">全自费金额：{{ feeInfo.fullSelfPay || "" }}</span>
              </el-tooltip>
            </td>
          </tr>
          <tr>
            <td>
              <el-tooltip :content="`先行自付金额：${feeInfo.preSelfPay || ''}`" placement="top" :disabled="!feeInfo.preSelfPay">
                <span class="table-cell-content">先行自付金额：{{ feeInfo.preSelfPay || "" }}</span>
              </el-tooltip>
            </td>
            <td>
              <el-tooltip :content="`清算方式：${feeInfo.clearanceMethod || ''}`" placement="top" :disabled="!feeInfo.clearanceMethod">
                <span class="table-cell-content">清算方式：{{ feeInfo.clearanceMethod || "" }}</span>
              </el-tooltip>
            </td>
            <td colspan="2">
              <el-tooltip :content="`清算类别：${feeInfo.clearanceType || ''}`" placement="top" :disabled="!feeInfo.clearanceType">
                <span class="table-cell-content">清算类别：{{ feeInfo.clearanceType || "" }}</span>
              </el-tooltip>
            </td>
          </tr>
        </table>
      </div>
    </div>

    <!-- 疑点信息 -->
    <div class="flex-1 overflow-hidden flex flex-col min-h-[380px]">
      <TitleShaw title="疑点信息" />
      <div class="flex items-center gap-[8px] mb-[10px]">
        <el-text>提示类型</el-text>
        <el-select class="w-[220px]" v-model="dateil.ydxx_search1" multiple placeholder="请选择" @change="ydxxChange">
          <el-option v-for="item in alertTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-text>违规总金额：{{ feeInfo.violationAmount || "" }}</el-text>
      </div>
      <div class="overflow-hidden flex-1">
        <el-table :data="filteredDoubtData" border height="100%" @row-click="handleDoubtRowClick" :row-style="{ cursor: 'pointer' }">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="warn_date" label="提示时间" min-width="120" show-overflow-tooltip />
          <el-table-column prop="sev_deg_name" label="严重程度" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <el-tag v-if="row.sev_deg_name === '明确违规'" effect="plain" type="danger">{{ row.sev_deg_name }}</el-tag>
              <el-tag v-else-if="row.sev_deg_name === '高度可疑'" effect="plain" type="warning">{{ row.sev_deg_name }}</el-tag>
              <el-tag v-else-if="row.sev_deg_name === '轻度可疑'" effect="plain" type="primary">{{ row.sev_deg_name }}</el-tag>
              <span v-else>{{ row.sev_deg_name || "" }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="vola_amt" label="违规金额" min-width="120" show-overflow-tooltip />
          <el-table-column prop="rule_name" label="规则名称" min-width="120" show-overflow-tooltip />
          <el-table-column prop="vola_cont" label="违规内容" min-width="120" show-overflow-tooltip />
          <el-table-column prop="vola_dept_name" label="违规科室" min-width="120" show-overflow-tooltip />
          <el-table-column prop="vola_dr_name" label="涉及医护" min-width="120" show-overflow-tooltip />
          <el-table-column prop="rule_type" label="规则类型" min-width="120" show-overflow-tooltip>
             <template #default="{ row }">
              <el-tag v-if="row.rule_type === '1'">内置规则</el-tag>
              <el-tag v-else-if="row.rule_type === '2'">自定义规则</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="source" label="规则来源" min-width="120" show-overflow-tooltip />
          <el-table-column prop="rule_code" label="规则编码" min-width="120" show-overflow-tooltip />
          <el-table-column prop="audit_link" label="提示类型" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <span v-if="row.audit_link === '1'">事前提醒</span>
              <span v-else-if="row.audit_link === '2'">事中提醒</span>
              <span v-else>{{ row.audit_link || "" }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="opt_status_name" label="状态" min-width="120" show-overflow-tooltip />
          <el-table-column label="操作" width="180">
            <template #default="{ row }">
              <!-- 权限检查：仅被提示的医生可操作 -->
              <template v-if="canOperate(row)">
                <!-- 状态1(已遵从)、4(已删除医嘱)：无操作按钮 -->
                <span v-if="showNoOperation(row)" class="text-gray-400"></span>

                <!-- 状态2(已忽略)、3(已备注)、5(已确认)：只显示撤销按钮 -->
                <el-button v-else-if="showRevokeButton(row)" link size="small" type="warning" @click.stop="revoke(row)">撤销</el-button>

                <!-- 状态6(待处理)、7(已处理)：显示确认、备注、忽略按钮 -->
                <template v-else-if="showNormalButtons(row)">
                  <el-button link size="small" type="primary" @click.stop="confirm(row)">确认</el-button>
                  <el-button link size="small" type="primary" @click.stop="notes(row)">备注</el-button>
                  <el-button link size="small" type="danger" @click.stop="ignore(row)">忽略</el-button>
                </template>
              </template>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="90" :description="dateil.ydxx_search1 && dateil.ydxx_search1.length > 0 ? '没有符合筛选条件的数据' : '请选择提示类型进行筛选'" />
          </template>
        </el-table>
      </div>
    </div>

    <!-- 违规明细 -->
    <div class="flex-1 overflow-hidden flex flex-col gap-[8px] min-h-[380px]">
      <div class="flex items-center justify-between">
        <TitleShaw title="违规明细" />
      </div>
      <div class="overflow-hidden flex-1">
        <el-table :data="processData" border height="100%" element-loading-text="正在加载违规明细数据...">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="hilist_code" label="项目代码" min-width="120" show-overflow-tooltip />
          <el-table-column prop="hilist_name" label="项目名称" min-width="150" show-overflow-tooltip />
          <el-table-column prop="vola_amt" label="违规金额" min-width="100" show-overflow-tooltip />
          <el-table-column prop="cnt" label="数量" min-width="80" show-overflow-tooltip />
          <el-table-column prop="pric" label="单价" min-width="100" show-overflow-tooltip />
          <el-table-column prop="sumamt" label="总金额" min-width="100" show-overflow-tooltip />
          <el-table-column prop="drord_ocur_time" label="费用发生时间" min-width="120" show-overflow-tooltip />
          <el-table-column prop="rx_id" label="违规类型" min-width="100" show-overflow-tooltip>
            <template #default>
              <span>违规项</span>
            </template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="90" :description="filteredDoubtData.length>0?'请选择疑点信息':'暂无违规明细数据'" />
          </template>
        </el-table>
      </div>
    </div>

    <!-- 日志 -->
    <div class="flex-1 overflow-hidden flex flex-col gap-[8px] min-h-[380px]">
      <TitleShaw title="日志" />
      <div class="flex-1 overflow-y-auto border border-gray-200 rounded p-4" style="min-height: 150px" v-loading="logDetailLoading" element-loading-text="正在加载日志数据...">
        <div v-for="(item, index) in displayedLogData" :key="index" class="item-box">
          <div class="title">
            <div class="point"></div>
            <span>{{ item.type }}</span>
          </div>
          <div class="content">
            <div class="line"></div>
            <div class="info">
              <span class="log-content">{{ item.content || "" }}</span>
              <span class="log-time">{{ item.time }}</span>
              <span v-if="item.operator" class="log-operator">操作人：{{ item.operator }}</span>
              <span v-else-if="item.department" class="log-department">科室：{{ item.department }}</span>
            </div>
          </div>
        </div>

        <!-- 更多按钮 - 与日志条目对齐，在连接线延续上 -->
        <div v-if="logDetailData.length > 3" class="item-box more-btn-container">
          <div class="title">
            <div class="point"></div>
            <div class="log-more-btn" @click="toggleLogExpand">
              {{ showAllLogs ? "收起" : "点击查看更多记录" }}
            </div>
          </div>
        </div>
        <el-empty  v-if="!logDetailData?.length" :image-size="90" description="暂无日志数据" />
      </div>
    </div>

    <!-- 疑点备注弹窗 -->
    <el-dialog v-model="notesDialog.visible" title="疑点备注" width="500px" :before-close="handleNotesClose">
      <el-form ref="notesFormRef" :model="notesDialog.form" :rules="notesDialog.rules" label-width="80px">
        <el-form-item label="备注类型" prop="type">
          <el-select v-model="notesDialog.form.type" placeholder="请选择备注类型" style="width: 100%" @change="handleNoteTypeChange">
            <el-option label="备注说明" :value="1" />
            <el-option label="改为自费" :value="2" />
          </el-select>
        </el-form-item>

        <el-form-item label="说明" prop="description">
          <el-input v-model="notesDialog.form.description" type="textarea" :rows="4" placeholder="请输入说明" maxlength="500" show-word-limit />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleNotesClose">取消</el-button>
          <el-button type="primary" @click="handleNotesSave" :loading="notesDialog.loading">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { reactive, computed, ref, watch } from "vue";
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";
import { queryDoubtPointItemDetail, queryDoubtPointOptLogs, updtDoubtPointStatus } from "@/api/shgl/sqtx/index.js";
import { ElMessage, ElMessageBox } from "element-plus";

// Props - 现在接收原始API数据
const props = defineProps({
  detailData: {
    type: Object,
    required: true,
    default: () => ({
      auditBeforeDO: null,
      seltInfoDO: null,
      doubtList: []
    })
  },
  currentUser: {
    type: Object,
    default: () => ({
      id: "",
      role: "", // 'doctor' | 'admin' | 'other'
      name: ""
    })
  },
  source: {
    type: String,
    default: ""
  }
});

const dateil = reactive({
  // 疑点信息
  ydxx_search1: ["1"] //提示类型
});

// 违规明细数据
const violationDetailData = ref([]);

// 日志数据
const logDetailData = ref([]);
const logDetailLoading = ref(false);

// 日志展开控制
const showAllLogs = ref(false);

// 备注弹窗相关数据
const notesFormRef = ref();
const notesDialog = reactive({
  visible: false,
  loading: false,
  currentRow: null,
  form: {
    type: "",
    description: ""
  },
  rules: {
    type: [{ required: true, message: "请选择备注类型", trigger: "change" }],
    description: [
      { required: true, message: "请输入说明", trigger: "blur" },
      { min: 1, max: 500, message: "说明长度在 1 到 500 个字符", trigger: "blur" }
    ]
  }
});

// 下拉数据 - 根据来源动态变化
const alertTypeOptions = computed(() => {
  return [
    { label: "事前提醒", value: "1" },
    { label: "事中提醒", value: "2" }
  ];
});

// 获取当前用户信息
const getCurrentUser = () => {
  try {
    const userInfoStr = localStorage.getItem("user-info");
    if (userInfoStr) {
      const userInfo = JSON.parse(userInfoStr);
      return {
        userId: userInfo.data?.user_id || "",
        isAdmin: userInfo.data?.is_admin || false,
        nickName: userInfo.data?.nickName || "",
        username: userInfo.data?.username || ""
      };
    }
  } catch (error) {
    console.error("获取用户信息失败:", error);
  }
  return { userId: "", isAdmin: false, username: "" };
};

// 判断当前用户是否有操作权限
const canOperate = (row) => {
  const currentUser = getCurrentUser();

  // 如果获取不到用户信息，无权限
  if (!currentUser.username) {
    return false;
  }

  // 判断是否为被提示的医生：比较vola_dr_codg与user_id
  return currentUser.username === row.vola_dr_codg;
};

// 判断是否显示撤销按钮
const showRevokeButton = (row) => {
  // 状态2(已忽略)、3(已备注)、5(已确认)：显示撤销按钮
  return ["2", "3", "5"].includes(String(row.opt_status));
};

// 判断是否显示普通操作按钮
const showNormalButtons = (row) => {
  // 状态6(待处理)、7(已处理)：显示确认、备注、忽略按钮
  return ["6", "7"].includes(String(row.opt_status));
};

// 判断是否无任何操作按钮
const showNoOperation = (row) => {
  // 状态1(已遵从)、4(已删除医嘱)：无任何操作按钮
  return ["1", "4"].includes(String(row.opt_status));
};

// 计算属性：处理参保人信息
const patientInfo = computed(() => {
  const audit = props.detailData.doubtPointInfoDO.auditBeforeDO;
  if (!audit) return {};

  return {
    id: audit.patn_id || "",
    name: audit.patn_name || "",
    gender: audit.gend_name || "",
    age: audit.age || "",
    insuranceType: audit.insutype_name || "",
    insurancePlace: audit.poolarea_name || ""
  };
});

// 计算属性：处理就诊信息
const visitInfo = computed(() => {
  const audit = props.detailData.doubtPointInfoDO.auditBeforeDO;
  if (!audit) return {};

  return {
    visitId: audit.mdtrt_id || "",
    hospital: audit.medins_name || "",
    hospitalLevel: audit.medins_lv_name || "",
    department: audit.adm_dept_name || "",
    dischargeDepartment: audit.dscg_dept_name || "",
    inpatientDays: audit.inhos_days || 0,
    visitTime: audit.adm_date || "",
    dischargeTime: audit.dscg_date || "",
    medicalType: audit.med_type_name || ""
  };
});

// 计算属性：处理结算信息
const feeInfo = computed(() => {
  const audit = props.detailData.doubtPointInfoDO.auditBeforeDO;
  const selt = props.detailData.doubtPointInfoDO.seltInfoDO;

  return {
    totalFee: selt?.medfee_sumamt || 0,
    settlementId: selt?.setl_id || "",
    settlementTime: selt?.setl_time || "",
    fundPayAmount: selt?.fund_pay_sumamt || 0,
    poolPayAmount: selt?.hifp_pay || 0,
    complianceAmount: selt?.inscp_scp_amt || 0,
    overlimitSelfPay: selt?.overlmt_selfpay || 0,
    fullSelfPay: selt?.fulamt_ownpay_amt || 0,
    preSelfPay: selt?.preselfpay_amt || 0,
    clearanceMethod: selt?.clr_way || "",
    clearanceType: selt?.clr_type || "",
    violationAmount: audit?.vola_amt || 0
  };
});

// 计算属性：处理疑点数据并筛选
const filteredDoubtData = computed(() => {
  const doubtList = props.detailData.doubtList || [];

  // console.log("原始疑点数据:", doubtList);
  // console.log("当前筛选条件:", dateil.ydxx_search1);

  // 如果没有选择任何筛选条件，返回空数组
  if (!dateil.ydxx_search1 || dateil.ydxx_search1.length === 0) {
    // console.log("无筛选条件，返回空数组");
    return [];
  }

  // 根据选中的提示类型筛选数据
  const filtered = doubtList.filter((item) => {
    // 将API返回的audit_link字段值进行匹配
    const alertType = String(item.audit_link || "");
    const isMatch = dateil.ydxx_search1.includes(alertType);

    // console.log(`数据项 ${item.rule_name}: audit_link=${alertType}, 是否匹配=${isMatch}`);

    return isMatch;
  });

  // console.log("筛选后的数据:", filtered);
  return filtered;
});

// 计算属性：处理违规明细数据
const processData = computed(() => {
  return violationDetailData.value;
});

// 计算属性：处理日志数据
const logData = computed(() => {
  // 先按时间倒序排列（最新的在前），然后映射数据
  const sortedLogs = [...logDetailData.value].sort((a, b) => {
    // 转换时间字符串为Date对象进行比较
    const dateA = new Date(a.crteTime || "1970-01-01");
    const dateB = new Date(b.crteTime || "1970-01-01");
    return dateB.getTime() - dateA.getTime(); // 倒序排列
  });

  return sortedLogs.map((item) => ({
    type: getLogTypeLabel(item.optStatus),
    time: item.crteTime || "",
    content: item.memo || "",
    operator: item.crterName || "",
    department: item.deptName || "",
    optStatus: item.optStatus
  }));
});

// 计算显示的日志数据
const displayedLogData = computed(() => {
  if (showAllLogs.value) {
    return logData.value;
  } else {
    return logData.value.slice(0, 3);
  }
});

// 根据状态码获取日志类型标签
const getLogTypeLabel = (optStatus) => {
  const statusMap = {
    1: "已遵从",
    2: "已忽略",
    3: "已备注",
    4: "已删除医嘱",
    5: "已确认",
    6: "待处理",
    7: "已处理",
    8: "其他"
  };
  return statusMap[String(optStatus)] || "操作";
};

// 获取违规明细数据
const getViolationDetailData = async (rxId, task_id) => {
  if (!rxId || !task_id) {
    // console.log("处方ID为空，无法获取违规明细");
    violationDetailData.value = [];
    return;
  }

  try {
    const params = {
      rx_id: rxId,
      task_id: task_id
    };

    // console.log("查询违规明细参数:", params);
    const response = await queryDoubtPointItemDetail(params);

    // console.log("违规明细查询结果:", response);

    if (response.code === 0 && response.data?.list) {
      violationDetailData.value = response.data.list;
      // console.log("违规明细数据:", violationDetailData.value);
    } else {
      console.error("违规明细查询失败:", response.message);
      violationDetailData.value = [];
    }
  } catch (error) {
    console.error("违规明细查询接口调用失败:", error);
    violationDetailData.value = [];
  }
};

// 获取日志数据
const getLogData = async (mdtrtId) => {
  if (!mdtrtId) {
    // console.log("就诊ID为空，无法获取日志数据");
    logDetailData.value = [];
    return;
  }

  logDetailLoading.value = true;

  try {
    const params = {
      mdtrt_id: mdtrtId // API参数名为medins_id，但实际传递的是就诊ID
    };
    const response = await queryDoubtPointOptLogs(params);

    // console.log("日志数据查询结果:", response);

    if (response.code === 0 && response.data?.list) {
      logDetailData.value = response.data.list;
      // console.log("日志数据:", logDetailData.value);
    } else {
      console.error("日志数据查询失败:", response.message);
      logDetailData.value = [];
    }
  } catch (error) {
    console.error("日志数据查询接口调用失败:", error);
    logDetailData.value = [];
  } finally {
    logDetailLoading.value = false;
  }
};

// 通用的疑点状态更新函数
const updateDoubtPointStatus = async (row, optStatus, doctOptCode = null, doctOptReason = null, revokeStatus = "1") => {
  try {
    const params = {
      jrd_id: row.jrd_id,
      mdtrt_id: visitInfo.value.visitId,
      opt_status: optStatus,
      audit_link: 1 // 写死为1
    };

    // 只有备注操作（状态码3）才需要传递操作代码和理由
    if (optStatus === "3") {
      params.doct_opt_code = doctOptCode;
      params.doct_opt_reason = doctOptReason;
    }

    params.revoke_status = revokeStatus;

    // console.log("更新疑点状态参数:", params);

    const response = await updtDoubtPointStatus(params);

    // console.log("更新疑点状态结果:", response);

    if (response.code === 0) {
      return { success: true, data: response.data };
    } else {
      console.error("更新疑点状态失败:", response.message);
      return { success: false, message: response.message };
    }
  } catch (error) {
    console.error("更新疑点状态接口调用失败:", error);
    return { success: false, message: "网络错误" };
  }
};

// 手动查询违规明细（点击疑点行时触发）
const handleDoubtRowClick = (row) => {
  // console.log("点击疑点行:", row);

  // 尝试从疑点数据中获取处方ID
  // 根据实际API返回的字段结构调整
  const rxId = row.rx_id || row.rule_id || row.id;
  const task_id = row.task_id;

  if (rxId && task_id) {
    // console.log("获取到处方ID:", rxId, "准备查询违规明细");
    getViolationDetailData(rxId, task_id);
  } else {
    console.warn("未找到有效的处方ID，无法查询违规明细");
    violationDetailData.value = [];
  }
};

// 疑点信息操作函数
const ydxxChange = (value) => {
  // console.log("疑点信息-提示类型查询-select", value);
  // console.log("筛选后的数据:", filteredDoubtData.value);
};

// 确认操作
const confirm = async (row) => {
  // console.log("疑点信息-table-确认", row);

  try {
    await ElMessageBox.confirm("确定要确认这条疑点信息吗？", "确认操作", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const result = await updateDoubtPointStatus(row, "5"); // 状态码5：已确认

    if (result.success) {
      ElMessage.success("确认成功");
      // 刷新日志数据
      if (visitInfo.value.visitId) {
        getLogData(visitInfo.value.visitId);
      }
      // 触发父组件刷新疑点列表
      emitRefreshData();
    } else {
      ElMessage.error(result.message || "确认失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("确认操作失败:", error);
      ElMessage.error("确认操作失败");
    }
  }
};

// 备注操作处理函数
const notes = (row) => {
  // console.log("疑点信息-table-备注", row);

  // 保存当前操作的行数据
  notesDialog.currentRow = row;

  // 重置表单数据
  notesDialog.form.type = "";
  notesDialog.form.description = "";

  // 清除表单验证
  if (notesFormRef.value) {
    notesFormRef.value.clearValidate();
  }

  // 显示弹窗
  notesDialog.visible = true;
};

// 备注弹窗关闭处理
const handleNotesClose = () => {
  notesDialog.visible = false;
  notesDialog.currentRow = null;

  // 重置表单数据
  notesDialog.form.type = "";
  notesDialog.form.description = "";

  // 清除表单验证
  if (notesFormRef.value) {
    notesFormRef.value.clearValidate();
  }
};

// 备注保存处理
const handleNotesSave = async () => {
  if (!notesFormRef.value) return;

  try {
    // 表单验证
    const valid = await notesFormRef.value.validate();
    if (!valid) return;

    // 开始保存
    notesDialog.loading = true;

    // 调用API更新疑点状态
    const result = await updateDoubtPointStatus(
      notesDialog.currentRow,
      "3", // 状态码3：已备注
      notesDialog.form.type, // doct_opt_code：备注类型
      notesDialog.form.description // doct_opt_reason：说明内容
    );

    if (result.success) {
      ElMessage.success("备注保存成功");

      // 关闭弹窗
      handleNotesClose();

      // 刷新日志数据
      if (visitInfo.value.visitId) {
        getLogData(visitInfo.value.visitId);
      }

      // 触发父组件刷新疑点列表
      emitRefreshData();
    } else {
      ElMessage.error(result.message || "备注保存失败");
    }
  } catch (error) {
    console.error("保存备注失败:", error);
    ElMessage.error("保存备注失败");
  } finally {
    notesDialog.loading = false;
  }
};

// 撤销操作
const revoke = async (row) => {
  // console.log("疑点信息-table-撤销", row);

  try {
    await ElMessageBox.confirm("确定要撤销这条疑点信息吗？", "撤销操作", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const result = await updateDoubtPointStatus(row, parseInt(row.opt_status), null, null, "0");

    if (result.success) {
      ElMessage.success("撤销成功");
      // 刷新日志数据
      if (visitInfo.value.visitId) {
        getLogData(visitInfo.value.visitId);
      }
      // 触发父组件刷新疑点列表
      emitRefreshData();
    } else {
      ElMessage.error(result.message || "撤销失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("撤销操作失败:", error);
      ElMessage.error("撤销操作失败");
    }
  }
};

// 忽略操作
const ignore = async (row) => {
  // console.log("疑点信息-table-忽略", row);

  try {
    await ElMessageBox.confirm("确定要忽略这条疑点信息吗？", "忽略操作", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const result = await updateDoubtPointStatus(row, "2"); // 状态码2：已忽略

    if (result.success) {
      ElMessage.success("忽略成功");
      // 刷新日志数据
      if (visitInfo.value.visitId) {
        getLogData(visitInfo.value.visitId);
      }
      // 触发父组件刷新疑点列表
      emitRefreshData();
    } else {
      ElMessage.error(result.message || "忽略失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("忽略操作失败:", error);
      ElMessage.error("忽略操作失败");
    }
  }
};

// 触发父组件刷新数据
const emit = defineEmits(["refresh-data"]);
const emitRefreshData = () => {
  emit("refresh-data");
};

// 日志展开控制函数
const toggleLogExpand = () => {
  showAllLogs.value = !showAllLogs.value;
};

// 监听疑点数据变化，自动获取第一个疑点的违规明细
watch(
  // () => props.detailData.doubtList,
  () => filteredDoubtData,
  (newDoubtList) => {
     //产品要求：必须点击疑点才展示明细，没数据就不展示明细
     violationDetailData.value = [];
     return
    
    console.log("newDoubtList: ", newDoubtList,newDoubtList && newDoubtList.value.length > 0);
    if (newDoubtList && newDoubtList.value.length > 0) {
      // 自动获取第一个疑点的违规明细
      // const firstDoubt = newDoubtList.value[0];
      // const rxId = firstDoubt.rx_id || firstDoubt.rule_id || firstDoubt.id;
      // const task_id = firstDoubt.task_id;
      // if (rxId && task_id) {
      //   getViolationDetailData(rxId, task_id);
      // } else {
      //   console.warn("第一个疑点数据中未找到有效的处方ID");
      //   violationDetailData.value = [];
      // }
    } else {
      violationDetailData.value = [];
    }
  },
  { immediate: true, deep: true }
);

// 监听审计数据变化，获取日志数据
watch(
  () => props.detailData.auditBeforeDO,
  (newAuditData) => {
    if (newAuditData && newAuditData.mdtrt_id) {
      // console.log("检测到审计数据变化，获取日志数据，就诊ID:", newAuditData.mdtrt_id);
      // 重置展开状态
      showAllLogs.value = false;
      getLogData(newAuditData.mdtrt_id);
    } else {
      logDetailData.value = [];
      showAllLogs.value = false;
    }
  },
  { immediate: true, deep: true }
);

// 备注类型变化处理函数
const handleNoteTypeChange = (value) => {
  // console.log("备注类型变化:", value);

  // 当选择"改为自费"(value=2)时，如果说明为空，自动填充"改为自费"
  if (value === 2) {
    // 只有当说明为空时才自动填充
    if (!notesDialog.form.description || notesDialog.form.description.trim() === "") {
      notesDialog.form.description = "改为自费";
      // console.log("自动填充说明内容: 改为自费");
    }
  }
};
</script>

<style lang="scss" scoped>
// 参保人员信息特殊样式
.patient-info-card {
  border-radius: 4px;
  background: #e1e7fc;
  display: flex;
  padding: 12px;
  align-items: center;
  gap: 40px;
  align-self: stretch;
  flex-wrap: wrap;
  font-size: 14px;

  .info-item {
    display: flex;
    align-items: center;
    white-space: nowrap;
    min-width: 0;

    .label {
      color: #333;
      margin-right: 4px;
      flex-shrink: 0;
    }

    .value {
      color: #333;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 150px;
    }
  }
}

// 就诊信息原生
.border-table {
  border-collapse: collapse;
  width: 100%;
  border: #d6dce7;
  color: #333333;
  font-size: 14px;
  font-weight: 400;

  td {
    padding: 10px 12px;
    position: relative;
  }
}

// 表格单元格内容样式
.table-cell-content {
  display: inline-block;
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 日志
.item-box {
  .title {
    display: flex;
    align-items: center;
    padding-bottom: 4px;

    .point {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-right: 12px;
      border: 2px solid #0052d9;
    }

    > span {
      font-size: 14px;
      color: #3562ec;
      font-weight: 600;
    }
  }

  .content {
    display: flex;

    .line {
      width: 2px;
      background: #dcdcdc;
      margin: 0 16px 0 2px;
    }

    .info {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .log-time {
        font-size: 12px;
        color: #999;
        font-weight: 500;
      }

      .log-content {
        font-size: 13px;
        color: #333;
        margin-bottom: 2px;
      }

      .log-operator,
      .log-department {
        font-size: 11px;
        color: #666;
      }
    }
  }

  // 更多按钮容器特殊样式
  &.more-btn-container {
    .title {
      padding-bottom: 0;

      .point {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        margin-right: 12px;
        border: 2px solid #0052d9;
      }
    }
  }
}

// 确保TitleShaw组件正常显示
:deep(.title-box) {
  margin-bottom: 8px;

  .title {
    font-size: 14px;
    font-weight: 600;
    color: #333;
    padding: 3px 8px;
    background: linear-gradient(to right, #e4ebff, #e4ebff00);
    border-radius: 4px;
  }
}

// 日志更多按钮样式
.log-more-btn {
  text-decoration: none;
  color: #0052d9;
  font-size: 14px;
  font-weight: 400;
  line-height: 20px;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
    color: #337ecc;
  }
}
</style>
