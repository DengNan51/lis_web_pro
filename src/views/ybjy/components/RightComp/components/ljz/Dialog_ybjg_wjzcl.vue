<template>
  <el-dialog v-model="dialogVisible" title="危急值处理" width="90%" :close-on-click-modal="false" @close="handleClose">
    <!-- 全局筛选条件：检验组和检验日期 -->
    <div class="flex items-center gap-4 mb-4">
      <div class="flex items-center gap-2">
        <span class="text-sm whitespace-nowrap">检验小组:</span>
        <el-select v-model="commonQueryForm.jybm" placeholder="请选择" clearable class="w-[140px]">
          <el-option label="临床组" value="临床组" />
          <el-option label="生化组" value="生化组" />
        </el-select>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-sm whitespace-nowrap">检验日期:</span>
        <el-date-picker v-model="commonQueryForm.jysj" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="w-[280px]" />
      </div>

      <div class="ml-auto">
        <el-button type="primary" @click="handleQuery">查询</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="h-full">
      <!-- 危急值报告 Tab -->
      <el-tab-pane label="危急值报告" name="report" class="h-full">
        <div class="flex flex-col h-[600px]">
          <!-- Tab内部筛选条件：发送状态和处理状态 -->
          <div class="flex-shrink-0 p-4">
            <div class="flex items-center gap-6">
              <div class="flex items-center gap-2">
                <span class="text-sm">发送状态:</span>
                <el-radio-group v-model="reportQueryForm.fssf">
                  <el-radio value="全部">全部</el-radio>
                  <el-radio value="未发送">未发送</el-radio>
                  <el-radio value="已发送">已发送</el-radio>
                </el-radio-group>
              </div>

              <div class="flex items-center gap-2">
                <span class="text-sm">处理状态:</span>
                <el-radio-group v-model="reportQueryForm.clsf">
                  <el-radio value="全部">全部</el-radio>
                  <el-radio value="已处理">已处理</el-radio>
                  <el-radio value="未处理">未处理</el-radio>
                </el-radio-group>
              </div>
            </div>
          </div>

          <!-- 表格 -->
          <div class="flex-1 overflow-hidden">
            <ShowTable ref="reportTableRef" :columns="reportColumns" :get-list-api="getReportListApi" :is-show-selection="true" :pagination-is-show="true" />
          </div>
        </div>
      </el-tab-pane>

      <!-- 电话通知登记 Tab -->
      <el-tab-pane label="电话通知登记" name="phone" class="h-full">
        <div class="flex flex-col h-[600px]">
          <!-- Tab内部筛选条件：电话通知状态 -->
          <div class="flex-shrink-0 p-4">
            <div class="flex items-center gap-2">
              <span class="text-sm">电话通知状态:</span>
              <el-radio-group v-model="phoneQueryForm.dhtzzt">
                <el-radio value="未通知">未通知</el-radio>
                <el-radio value="通知成功">通知成功</el-radio>
                <el-radio value="通知失败">通知失败</el-radio>
                <el-radio value="全部">全部</el-radio>
              </el-radio-group>
            </div>
          </div>

          <!-- 表格 -->
          <div class="flex-1 overflow-hidden mb-4">
            <ShowTable ref="phoneTableRef" :columns="phoneColumns" :get-list-api="getPhoneListApi" :is-show-selection="true" :pagination-is-show="true" @handleCurrentChange="handlePhoneRowSelect" />
          </div>

          <!-- 底部表单 -->
          <div class="flex-shrink-0 border-t pt-4">
            <CustomForm ref="phoneDetailFormRef" :form-config="phoneDetailFormConfig" :form-data="phoneDetailForm" label-position="top" />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="flex justify-center gap-2">
        <el-button type="primary" @click="handleSubmit">通知确认</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  //危急值处理
  ybjy_ty_xmcl_wjzList, //危急值报告列表
  ybjy_ty_xmcl_wjzSent, //危急值发送
  ybjy_ty_xmcl_dhtzList, //电话通知登记列表
  ybjy_ty_xmcl_dhtz //电话通知登记
} from "@/api/server/ybjy/ybjy_right_ljz";
defineOptions({
  name: "Dialog_ybjg_wjzcl"
});

const dialogVisible = ref(false);
const activeTab = ref("report");
const reportTableRef = ref();
const phoneTableRef = ref();
const phoneDetailFormRef = ref();
const groupId = ref(null);
const selectedReportRows = ref([]);
const selectedPhoneRow = ref(null);

// 公共查询表单（检验组和检验日期）
const commonQueryForm = reactive({
  jybm: "", // 检验小组
  jysj: [] // 检验日期
});

// 危急值报告查询表单（Tab内部筛选）
const reportQueryForm = reactive({
  fssf: "全部", // 发送状态
  clsf: "全部" // 处理状态
});

// 危急值报告表格列配置
const reportColumns = [
  { prop: "groupName", label: "检验小组", minWidth: 100 },
  { prop: "testTime", label: "检验日期", minWidth: 100 },
  { prop: "patientName", label: "姓名", minWidth: 80 },
  { prop: "patientSex", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 60 },
  { prop: "detail", label: "项目", minWidth: 150 },
  { prop: "deptName", label: "科室", minWidth: 100 },
  { prop: "doctor", label: "医生", minWidth: 80 },
  { prop: "criticalTime", label: "报告时间", minWidth: 150 },
  { prop: "criticalSentTime", label: "发送时间", minWidth: 150 },
  { prop: "isCriticalSentName", label: "发送状态", width: 100 },
  { prop: "telephoneNotificationStatusName", label: "电话通知", width: 100 }
];

// 电话通知查询表单（Tab内部筛选）
const phoneQueryForm = reactive({
  dhtzzt: "未通知" // 电话通知状态
});

// 电话通知表格列配置
const phoneColumns = [
  { prop: "groupName", label: "检验小组", minWidth: 100 },
  { prop: "testTime", label: "检验日期", minWidth: 100 },
  { prop: "patientName", label: "姓名", minWidth: 80 },
  { prop: "patientSex", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 60 },
  { prop: "detail", label: "项目名称", minWidth: 150 },
  { prop: "deptName", label: "科室", minWidth: 100 },
  { prop: "doctor", label: "医生", minWidth: 80 },
  { prop: "criticalTime", label: "报告时间", minWidth: 150 },
  { prop: "criticalSentTime", label: "发送时间", minWidth: 150 },
  { prop: "isCriticalSentName", label: "发送状态", width: 100 },
  { prop: "telephoneNotificationStatusName", label: "电话通知", width: 100 }
];

// 电话通知详情表单
const phoneDetailForm = reactive({
  telephoneCaller: "", // 打电话人
  telephoneNotificationTime: "", // 电话通知时间
  telephoneRecipient: "", // 接电话人
  telephoneNumber: "", // 联系电话
  remark: "" // 备注
});

// 电话通知详情表单配置
const phoneDetailFormConfig = computed(() => [
  {
    type: "input",
    label: "打电话人",
    prop: "telephoneCaller",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "date",
    label: "打电话时间",
    prop: "telephoneNotificationTime",
    span: 4,
    attrs: {
      type: "datetime",
      placeholder: "选择日期",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  // {
  //   type: "input",
  //   label: " ",
  //   prop: "dtdhsj_time",
  //   span: 4,
  //   attrs: {
  //     type: "time",
  //     placeholder: "选择时间"
  //   }
  // },
  {
    type: "input",
    label: "接电话人",
    prop: "telephoneRecipient",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "input",
    label: "联系电话",
    prop: "telephoneNumber",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "input",
    label: "备注",
    prop: "remark",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  }
]);

// 危急值报告列表API
const getReportListApi = (params) => {
  // 映射中文状态为数字字符串（根据接口文档）
  const isCriticalSentMap = {
    "全部": undefined,
    "未发送": "0",
    "已发送": "1"
  };
  
  const processStatusMap = {
    "全部": undefined,
    "未处理": "0",
    "已处理": "1"
  };
  
  const queryParams = {
    groupId: groupId.value,
    startTime: commonQueryForm.jysj[0] || undefined,
    endTime: commonQueryForm.jysj[1] || undefined,
    isCriticalSent: isCriticalSentMap[reportQueryForm.fssf],
    processStatus: processStatusMap[reportQueryForm.clsf],
    ...params
  };

  return ybjy_ty_xmcl_wjzList(queryParams);
};

// 电话通知列表API
const getPhoneListApi = (params) => {
  // 映射中文状态为数字字符串（根据接口文档）
  const telephoneNotificationStatusMap = {
    "全部": undefined,
    "未通知": "0",
    "通知成功": "1",
    "通知失败": "2"
  };
  
  const queryParams = {
    groupId: groupId.value,
    startTime: commonQueryForm.jysj[0] || undefined,
    endTime: commonQueryForm.jysj[1] || undefined,
    telephoneNotificationStatus: telephoneNotificationStatusMap[phoneQueryForm.dhtzzt],
    ...params
  };

  return ybjy_ty_xmcl_dhtzList(queryParams);
};

// 统一查询方法（根据当前 tab 调用对应的表格查询）
const handleQuery = () => {
  if (activeTab.value === "report") {
    reportTableRef.value?.getList(
      {
        ...commonQueryForm,
        ...reportQueryForm
      },
      true
    );
  } else {
    phoneTableRef.value?.getList(
      {
        ...commonQueryForm,
        ...phoneQueryForm
      },
      true
    );
  }
};

// 电话通知表格行选中
const handlePhoneRowSelect = (row) => {
  selectedPhoneRow.value = row;
  if (row) {
    // 填充底部表单数据
    Object.assign(phoneDetailForm, {
      telephoneCaller: row.telephoneCaller || "",
      telephoneNotificationTime: row.telephoneNotificationTime || "",
      telephoneRecipient: row.telephoneRecipient || "",
      telephoneNumber: row.telephoneNumber || "",
      remark: row.remark || ""
    });
  }
};

// 提交
const handleSubmit = async () => {
  if (activeTab.value === "phone") {
    // 电话通知登记
    if (!selectedPhoneRow.value) {
      ElMessage.warning("请选择要登记的危急值记录");
      return;
    }

    try {
      const submitData = {
        id: selectedPhoneRow.value.id,
        telephoneNotificationTime: phoneDetailForm.telephoneNotificationTime,
        telephoneRecipient: phoneDetailForm.telephoneRecipient,
        telephoneNumber: phoneDetailForm.telephoneNumber,
        telephoneCaller: phoneDetailForm.telephoneCaller,
        remark: phoneDetailForm.remark,
        telephoneNotificationStatus: "1" // 1-通知成功
      };

      const res = await ybjy_ty_xmcl_dhtz(submitData);
      if (res.code === 200) {
        ElMessage.success("电话通知登记成功");
        // 刷新列表
        phoneTableRef.value?.getList({}, true);
        // 清空表单
        Object.assign(phoneDetailForm, {
          telephoneCaller: "",
          telephoneNotificationTime: "",
          telephoneRecipient: "",
          telephoneNumber: "",
          remark: ""
        });
        selectedPhoneRow.value = null;
      } else {
        ElMessage.error(res.message || "登记失败");
      }
    } catch (error) {
      console.error("电话通知登记失败:", error);
      ElMessage.error(error?.message || "登记失败");
    }
  } else {
    // 危急值发送
    const selectedRows = reportTableRef.value?.elTableRef?.getSelectionRows?.() || [];
    if (selectedRows.length === 0) {
      ElMessage.warning("请选择要发送的危急值记录");
      return;
    }

    try {
      const ids = selectedRows.map(row => row.id);
      const res = await ybjy_ty_xmcl_wjzSent({ ids });
      if (res.code === 200) {
        ElMessage.success("危急值发送成功");
        // 刷新列表
        reportTableRef.value?.getList({}, true);
      } else {
        ElMessage.error(res.message || "发送失败");
      }
    } catch (error) {
      console.error("危急值发送失败:", error);
      ElMessage.error(error?.message || "发送失败");
    }
  }
};

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false;
  // 重置表单
  Object.assign(commonQueryForm, {
    jybm: "",
    jysj: []
  });
  Object.assign(reportQueryForm, {
    fssf: "全部",
    clsf: "全部"
  });
  Object.assign(phoneQueryForm, {
    dhtzzt: "未通知"
  });
  Object.assign(phoneDetailForm, {
    telephoneCaller: "",
    telephoneNotificationTime: "",
    telephoneRecipient: "",
    telephoneNumber: "",
    remark: ""
  });
};

// 打开弹窗
const open = (gId) => {
  groupId.value = gId;
  dialogVisible.value = true;
  activeTab.value = "report";
  // 加载数据
  setTimeout(() => {
    if (reportTableRef.value?.getList) {
      reportTableRef.value.getList({}, true);
    }
  }, 100);
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  padding: 10px 20px;
}

:deep(.el-tabs__content) {
  height: 100%;
}

:deep(.el-tab-pane) {
  height: 100%;
}
</style>
