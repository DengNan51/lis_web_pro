<script setup>
import { computed, ref } from "vue";
import { ElMessageBox } from "element-plus";
import { ArrowDown, Delete, Edit, Search } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";

const stockKeyword = ref("");
const isBagEditing = ref(false);
const issueDialogVisible = ref(false);
const resultOptions = ref(["A型", "B型", "AB型", "O型", "阳性", "阴性", "无凝集无溶血", "匹配"]);
const crossMethodOptions = ref(["盐水法+特殊介质", "盐水介质法"]);
const moreActionList = ref(["取消审核", "撤销出库及发血", "撤销出库", "撤销发血"]);
const receiveUserOptions = ref([
  { id: "1", name: "张亮" },
  { id: "2", name: "李领血" },
  { id: "3", name: "王护士" }
]);

const bloodBagRows = ref([
  {
    id: 1,
    status: "已审核",
    outboundStatus: "已出库",
    bloodBagNo: "0291126012606",
    abo: "AB型",
    rhd: "阳性",
    productName: "去白细胞悬浮红细胞",
    volume: "2U",
    price: "180.00",
    crossMethod: "盐水法+特殊介质",
    majorResult: "无凝集无溶血",
    minorResult: "无凝集无溶血",
    crossResult: "匹配",
    remark: "",
    matchUser: "李配血",
    matchTime: "2026-12-12 12:05:00",
    auditUser: "王审核",
    auditTime: "2026-12-12 12:10:00",
    outboundUser: "赵出库",
    outboundTime: "2026-12-12 12:20:00",
    issueUser: "孙发血",
    issueTime: "2026-12-12 12:30:00"
  },
  {
    id: 2,
    status: "取消审核",
    outboundStatus: "已出库、已发血",
    bloodBagNo: "0291126012607",
    abo: "AB型",
    rhd: "阳性",
    productName: "病毒灭活冰冻血浆",
    volume: "400ML",
    price: "180.00",
    crossMethod: "盐水介质法",
    majorResult: "无凝集无溶血",
    minorResult: "无凝集无溶血",
    crossResult: "匹配",
    remark: "",
    matchUser: "李配血",
    matchTime: "2026-12-12 13:10:00",
    auditUser: "王审核",
    auditTime: "2026-12-12 13:20:00",
    outboundUser: "赵出库",
    outboundTime: "2026-12-12 13:30:00",
    issueUser: "孙发血",
    issueTime: "2026-12-12 13:40:00"
  }
]);

// 读取当前登录用户，发血人默认回显当前用户名。
const getCurrentUser = () => {
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem("user-info") || "{}");
  } catch (error) {
    userInfo = {};
  }
  const userData = userInfo?.data || {};
  return {
    id: userData.userId ?? userData.id ?? "",
    name: userData.name ?? userData.nickname ?? userData.username ?? "",
    username: userData.username ?? userData.name ?? ""
  };
};

// 统一生成当前时间字符串，作为发血时间和领血时间默认值。
const getCurrentDateTime = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = `${currentDate.getMonth() + 1}`.padStart(2, "0");
  const day = `${currentDate.getDate()}`.padStart(2, "0");
  const hour = `${currentDate.getHours()}`.padStart(2, "0");
  const minute = `${currentDate.getMinutes()}`.padStart(2, "0");
  const second = `${currentDate.getSeconds()}`.padStart(2, "0");
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
};

const currentUser = ref(getCurrentUser());
const issueFormRef = ref();
const issueForm = ref({
  issueUser: currentUser.value.name || currentUser.value.username,
  receiveUser: "",
  issueTime: getCurrentDateTime(),
  receiveTime: getCurrentDateTime()
});
const issueFormRules = {
  issueUser: [{ required: true, message: "请输入发血人", trigger: "blur" }]
};

// 发血弹窗表单交给 CustomForm 统一渲染，保持默认弹窗样式。
const issueFormConfig = computed(() => [
  {
    type: "input",
    label: "发血人",
    prop: "issueUser",
    span: 12,
    rules: issueFormRules.issueUser,
    attrs: {
      placeholder: "请输入",
      clearable: true
    }
  },
  {
    type: "date",
    label: "发血时间",
    prop: "issueTime",
    span: 12,
    attrs: {
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择",
      clearable: true
    }
  },
  {
    type: "search-select-val",
    label: "领血人",
    prop: "receiveUser",
    span: 12,
    attrs: {
      placeholder: "请选择",
      clearable: true,
      label: "name",
      value: "id",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      includeKeyword: true,
      httpFn: getStaticReceiveUserApi,
      defaults: receiveUserOptions.value
    }
  },
  {
    type: "date",
    label: "领血时间",
    prop: "receiveTime",
    span: 12,
    attrs: {
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择",
      clearable: true
    }
  }
]);

// 血袋表默认只读，点击编辑后才进入编辑状态。
const handleBagEdit = () => {
  isBagEditing.value = true;
};

// 血袋表保存后退出编辑状态。
const handleBagSave = () => {
  isBagEditing.value = false;
};

// 确认配血当前未接真实配置，先用 Element 确认框承接二次确认。
const handleConfirmMatch = async () => {
  await ElMessageBox.confirm("当前患者血型为A型(阳性),血袋血型为O型(阳性),符合相容性原则,请确认是否确认配血?<br/><br/>当前患者血型复检结果未填写,请确认是否确认配血?", "确认配血", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    dangerouslyUseHTMLString: true,
    type: "warning"
  }).catch(() => false);
};

// 打开出库并发血弹窗时，默认回填当前登录用户和当前时间。
const handleOpenIssueDialog = () => {
  currentUser.value = getCurrentUser();
  issueForm.value = {
    issueUser: currentUser.value.name || currentUser.value.username,
    receiveUser: "",
    issueTime: getCurrentDateTime(),
    receiveTime: getCurrentDateTime()
  };
  issueDialogVisible.value = true;
};

// 出库并发血弹窗关闭时仅收起界面，提交逻辑后续再接。
const handleIssueDialogClose = () => {
  issueDialogVisible.value = false;
};

// 先校验当前已知必填项，再关闭弹窗，提交逻辑后续再接。
const handleIssueDialogConfirm = async () => {
  const valid = await issueFormRef.value?.validate?.();
  if (!valid) return;
  issueDialogVisible.value = false;
};

// searchSelectVal 暂无接口时，先用静态下拉占位。
const getStaticReceiveUserApi = () => {
  return Promise.resolve({
    data: {
      records: receiveUserOptions.value,
      total: receiveUserOptions.value.length
    }
  });
};

// 更多菜单当前仅补齐界面展示，不处理业务动作。
const handleMoreCommand = (command) => {
  return command;
};
</script>

<template>
  <section class="bag-section">
    <div class="section-toolbar">
      <div class="toolbar-actions flex gap-2">
        <el-button size="small" circle class="icon-button" @click="handleBagEdit">
          <el-icon><Edit /></el-icon>
        </el-button>
        <el-button size="small" class="icon-button delete-button" circle>
          <el-icon><Delete /></el-icon>
        </el-button>
        <el-button size="small" type="primary" :disabled="!isBagEditing" @click="handleBagSave">保存</el-button>
        <span class="toolbar-divider"></span>
        <el-button size="small" type="primary" @click="handleConfirmMatch">确认配血</el-button>
        <el-button size="small" type="primary">审核</el-button>
        <el-button size="small" class="success-button">出库</el-button>
        <el-button size="small" class="success-button" @click="handleOpenIssueDialog">出库并发血</el-button>
        <el-dropdown trigger="click" @command="handleMoreCommand">
          <el-button size="small" class="more-button">
            <span>更多</span>
            <el-icon class="more-icon"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu class="more-dropdown-menu">
              <el-dropdown-item v-for="item in moreActionList" :key="item" :command="item" class="more-dropdown-item">
                {{ item }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <span class="toolbar-divider"></span>
        <el-button size="small">发血单打印</el-button>
        <el-button size="small">条码打印</el-button>
        <el-button size="small" type="primary">库存</el-button>
      </div>
      <div class="toolbar-right">
        <el-input v-model="stockKeyword" size="small" placeholder="请输入或扫描血袋号" clearable>
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>

    <div class="table-wrapper">
      <el-table :data="bloodBagRows" size="small" border height="100%">
        <el-table-column type="index" label="序号" width="64" align="center" fixed="left" />
        <el-table-column prop="status" label="审核状态" min-width="110" fixed="left" />
        <el-table-column prop="outboundStatus" label="出库状态" min-width="150" fixed="left" />
        <el-table-column prop="bloodBagNo" label="血袋号" min-width="160" />
        <el-table-column prop="abo" label="ABO" width="92" align="center" />
        <el-table-column prop="rhd" label="RhD" width="92" align="center" />
        <el-table-column prop="productName" label="血液品种" min-width="180" />
        <el-table-column prop="volume" label="血量" width="92" align="center" />
        <el-table-column prop="price" label="价格" width="96" align="center" />
        <el-table-column label="交叉方法" min-width="180">
          <template #default="{ row }">
            <el-select v-if="isBagEditing" v-model="row.crossMethod" size="small" placeholder="请选择">
              <el-option v-for="item in crossMethodOptions" :key="item" :label="item" :value="item" />
            </el-select>
            <span v-else>{{ row.crossMethod }}</span>
          </template>
        </el-table-column>
        <el-table-column label="主侧结果" min-width="170">
          <template #default="{ row }">
            <el-select v-if="isBagEditing" v-model="row.majorResult" size="small" placeholder="请选择">
              <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
            </el-select>
            <span v-else>{{ row.majorResult }}</span>
          </template>
        </el-table-column>
        <el-table-column label="次侧结果" min-width="170">
          <template #default="{ row }">
            <el-select v-if="isBagEditing" v-model="row.minorResult" size="small" placeholder="请选择">
              <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
            </el-select>
            <span v-else>{{ row.minorResult }}</span>
          </template>
        </el-table-column>
        <el-table-column label="配血结果" min-width="150">
          <template #default="{ row }">
            <el-select v-if="isBagEditing" v-model="row.crossResult" size="small" placeholder="请选择">
              <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
            </el-select>
            <span v-else>{{ row.crossResult }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="160">
          <template #default="{ row }">
            <el-input v-if="isBagEditing" v-model="row.remark" size="small" placeholder="" />
            <span v-else>{{ row.remark }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="matchUser" label="配血人" min-width="100" />
        <el-table-column prop="matchTime" label="配血时间" min-width="170" />
        <el-table-column prop="auditUser" label="审核人" min-width="100" />
        <el-table-column prop="auditTime" label="审核时间" min-width="170" />
        <el-table-column prop="outboundUser" label="出库人" min-width="100" />
        <el-table-column prop="outboundTime" label="出库时间" min-width="170" />
        <el-table-column prop="issueUser" label="发血人" min-width="100" />
        <el-table-column prop="issueTime" label="发血时间" min-width="170" />
      </el-table>
    </div>

    <el-dialog v-model="issueDialogVisible" title="发血" width="720px" append-to-body destroy-on-close>
      <CustomForm ref="issueFormRef" class="issue-form" :form-data="issueForm" :form-config="issueFormConfig" :form-rules="issueFormRules" label-position="top" :gutter="18" />

      <template #footer>
        <el-button @click="handleIssueDialogClose">取消</el-button>
        <el-button type="primary" @click="handleIssueDialogConfirm">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped lang="scss">
.bag-section {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #fff;
}

.section-toolbar,
.toolbar-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.section-toolbar {
  flex-shrink: 0;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 10px;
  border-bottom: 1px solid #ebeef5;
}

.toolbar-actions {
  align-items: center;
  flex-wrap: wrap;
}

.toolbar-right {
  gap: 8px;
  margin-left: auto;
}

.icon-button {
  width: 32px;
  min-width: 32px;
  padding: 0;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  margin: 0 2px;
  background: #dcdfe6;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
}

.delete-button {
  color: #f56c6c;
}

.success-button {
  color: #fff;
  background: #31c26a;
  border-color: #31c26a;
}

.more-button {
  color: #f56c6c;
}

.toolbar-right :deep(.el-input) {
  width: 186px;
}

.more-icon {
  margin-left: 4px;
}

:deep(.more-dropdown-menu) {
  padding: 6px 0;
}

:deep(.more-dropdown-item) {
  min-width: 128px;
  color: #f56c6c;
  font-size: 13px;
  line-height: 20px;
}

:deep(.more-dropdown-item:not(.is-disabled):hover) {
  color: #f56c6c;
  background: #fff5f5;
}

.issue-form :deep(.el-date-editor.el-input__wrapper) {
  width: 100%;
}
</style>
