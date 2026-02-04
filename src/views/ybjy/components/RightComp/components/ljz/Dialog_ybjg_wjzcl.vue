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
        <el-date-picker
          v-model="commonQueryForm.jysj"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="w-[280px]"
        />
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

defineOptions({
  name: "Dialog_ybjg_wjzcl"
});

const dialogVisible = ref(false);
const activeTab = ref("report");
const reportTableRef = ref();
const phoneTableRef = ref();
const phoneDetailFormRef = ref();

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
  { prop: "xh", label: "序号", width: 60 },
  { prop: "jyxz", label: "检验小组", minWidth: 100 },
  { prop: "jysj", label: "检验日期", minWidth: 100 },
  { prop: "xm", label: "姓名", minWidth: 80 },
  { prop: "xb", label: "性别", width: 60 },
  { prop: "nl", label: "年龄", width: 60 },
  { prop: "xmmc", label: "项目", minWidth: 150 },
  { prop: "ks", label: "科室", minWidth: 100 },
  { prop: "ys", label: "医生", minWidth: 80 },
  { prop: "bgsj", label: "报告时间", minWidth: 150 },
  { prop: "fssj", label: "发送时间", minWidth: 150 },
  { prop: "fszk", label: "发送状态", width: 100 },
  { prop: "dhtz", label: "电话通知", width: 100 }
];

// 电话通知查询表单（Tab内部筛选）
const phoneQueryForm = reactive({
  dhtzzt: "未通知" // 电话通知状态
});

// 电话通知表格列配置
const phoneColumns = [
  { prop: "xh", label: "序号", width: 60 },
  { prop: "jyxz", label: "检验小组", minWidth: 100 },
  { prop: "jysj", label: "检验日期", minWidth: 100 },
  { prop: "xmmc", label: "项目名称", minWidth: 150 },
  { prop: "xb", label: "性别", width: 60 },
  { prop: "nl", label: "年龄", width: 60 },
  { prop: "ks", label: "科室", minWidth: 100 },
  { prop: "ys", label: "医生", minWidth: 80 },
  { prop: "bgsj", label: "报告时间", minWidth: 150 },
  { prop: "fssj", label: "发送时间", minWidth: 150 },
  { prop: "fszk", label: "发送状态", width: 100 },
  { prop: "dhtz", label: "电话通知", width: 100 }
];

// 电话通知详情表单
const phoneDetailForm = reactive({
  dtdhr: "", // 打电话人
  dtdhsj: "", // 打电话时间
  dtdhsj_time: "", // 打电话时间（时分秒）
  jdhr: "", // 接电话人
  lxdh: "", // 联系电话
  bz: "" // 备注
});

// 电话通知详情表单配置
const phoneDetailFormConfig = computed(() => [
  {
    type: "input",
    label: "打电话人",
    prop: "dtdhr",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "date",
    label: "打电话时间",
    prop: "dtdhsj",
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
    prop: "jdhr",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "input",
    label: "联系电话",
    prop: "lxdh",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "input",
    label: "备注",
    prop: "bz",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  }
]);

// 危急值报告列表API
const getReportListApi = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          xh: 1,
          jyxz: "生化",
          jysj: "2025-10-10",
          xm: "王化",
          xb: "21",
          nl: "",
          xmmc: "Na+(100ULL), 李冬",
          ks: "",
          ys: "",
          bgsj: "2025-10-10 10:00:00",
          fssj: "2025-10-10 10:00:00",
          fszk: "未发送",
          dhtz: "未通知"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 300);
  });
};

// 电话通知列表API
const getPhoneListApi = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          xh: 1,
          jyxz: "生化",
          jysj: "2025-10-10",
          xmmc: "Na+(100ULL)",
          xb: "21",
          nl: "",
          ks: "",
          ys: "",
          bgsj: "2025-10-10 10:00:00",
          fssj: "2025-10-10 10:00:00",
          fszk: "未发送",
          dhtz: "未通知"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 300);
  });
};

// 统一查询方法（根据当前 tab 调用对应的表格查询）
const handleQuery = () => {
  if (activeTab.value === "report") {
    reportTableRef.value?.getList({
      ...commonQueryForm,
      ...reportQueryForm
    }, true);
  } else {
    phoneTableRef.value?.getList({
      ...commonQueryForm,
      ...phoneQueryForm
    }, true);
  }
};

// 电话通知表格行选中
const handlePhoneRowSelect = (row) => {
  if (row) {
    // 填充底部表单数据
    Object.assign(phoneDetailForm, {
      dtdhr: row.dtdhr || "",
      dtdhsj: row.dtdhsj || "",
      dtdhsj_time: row.dtdhsj_time || "",
      jdhr: row.jdhr || "",
      lxdh: row.lxdh || "",
      bz: row.bz || ""
    });
  }
};

// 提交
const handleSubmit = () => {
  if (activeTab.value === "phone") {
    // 验证表单
    phoneDetailFormRef.value?.validate?.((valid) => {
      if (valid) {
        console.log("提交电话通知数据:", phoneDetailForm);
        ElMessage.success("通知确认成功");
        // TODO: 调用API提交数据
      } else {
        ElMessage.warning("请完善表单信息");
      }
    });
  } else {
    ElMessage.success("发送成功");
    // TODO: 调用API提交数据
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
    dtdhr: "",
    dtdhsj: "",
    dtdhsj_time: "",
    jdhr: "",
    lxdh: "",
    bz: ""
  });
};

// 打开弹窗
const open = () => {
  dialogVisible.value = true;
  activeTab.value = "report";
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
