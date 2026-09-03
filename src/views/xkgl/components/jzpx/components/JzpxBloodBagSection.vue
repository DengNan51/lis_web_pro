<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { ElMessageBox } from "element-plus";
import { ArrowDown, Search } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";
import JzpxStockDialog from "./JzpxStockDialog.vue";

const stockKeyword = ref("");
const isBagEditing = ref(false);
const originalBloodBagRows = ref([]);
const issueDialogVisible = ref(false);
const helpPopupVisible = ref(false);
const resultOptions = ref(["A型", "B型", "AB型", "O型", "阳性", "阴性", "无凝集无溶血", "匹配"]);
const crossMethodOptions = ref(["盐水法+特殊介质", "盐水介质法"]);
const moreActionList = ref(["取消审核", "撤销出库及发血", "撤销出库", "撤销发血"]);
const toolbarHelpRef = ref();
const helpPopupRef = ref();
const stockDialogRef = ref();
const receiveUserOptions = ref([
  { id: "1", name: "张亮" },
  { id: "2", name: "李领血" },
  { id: "3", name: "王护士" }
]);
const helpPopupColumns = ref([
  { key: "bloodType", label: "血型", className: "is-type" },
  { key: "crossSame", label: "交叉类(红细胞)相同性" },
  { key: "crossCompatible", label: "交叉类(红细胞)相容性" },
  { key: "nonCrossSame", label: "非交叉类相同性", className: "is-short" },
  { key: "nonCrossCompatible", label: "非交叉类相容性", className: "is-short" }
]);
const helpPopupRows = ref([
  { bloodType: "O−", crossSame: "O−", crossCompatible: "O−", nonCrossSame: "O", nonCrossCompatible: "任何" },
  { bloodType: "O−", crossSame: "O+", crossCompatible: "O+,O−", nonCrossSame: "O", nonCrossCompatible: "任何" },
  { bloodType: "0+", crossSame: "A−", crossCompatible: "A−,O−", nonCrossSame: "A", nonCrossCompatible: "A, AB" },
  { bloodType: "A−", crossSame: "A+", crossCompatible: "A+,A−,O+,O−", nonCrossSame: "A", nonCrossCompatible: "A, AB" },
  { bloodType: "A+", crossSame: "B−", crossCompatible: "B−,O−", nonCrossSame: "B", nonCrossCompatible: "B, AB" },
  { bloodType: "B−", crossSame: "B+", crossCompatible: "B+,B−,O+,O−", nonCrossSame: "B", nonCrossCompatible: "B, AB" },
  { bloodType: "AB−", crossSame: "AB−", crossCompatible: "AB−, A−, B−,O−", nonCrossSame: "AB", nonCrossCompatible: "仅AB" },
  { bloodType: "AB+", crossSame: "AB+", crossCompatible: "全部8种", nonCrossSame: "AB", nonCrossCompatible: "仅AB" }
]);

const bloodBagRows = ref([
  {
    id: 1,
    status: "已审核",
    outboundStatus: "待配血",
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
    matchTime: "2026-12-12 13:10:00",
    auditUser: "王审核",
    auditTime: "2026-12-12 13:20:00",
    outboundUser: "赵出库",
    outboundTime: "2026-12-12 13:30:00",
    issueUser: "孙发血",
    issueTime: "2026-12-12 13:40:00"
  },
  {
    id: 3,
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
    matchTime: "2026-12-12 13:10:00",
    auditUser: "王审核",
    auditTime: "2026-12-12 13:20:00",
    outboundUser: "赵出库",
    outboundTime: "2026-12-12 13:30:00",
    issueUser: "",
    issueTime: ""
  },
  {
    id: 4,
    status: "取消审核",
    outboundStatus: "已出库、已配血",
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
    matchTime: "2026-12-12 13:10:00",
    auditUser: "王审核",
    auditTime: "2026-12-12 13:20:00",
    outboundUser: "赵出库",
    outboundTime: "2026-12-12 13:30:00",
    issueUser: "孙发血",
    issueTime: "2026-12-12 13:40:00"
  },
  {
    id: 5,
    status: "撤销出库",
    outboundStatus: "已出库、已发血",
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
    matchTime: "2026-12-12 13:10:00",
    auditUser: "王审核",
    auditTime: "2026-12-12 13:20:00",
    outboundUser: "赵出库",
    outboundTime: "2026-12-12 13:30:00",
    issueUser: "孙发血",
    issueTime: "2026-12-12 13:40:00"
  },
  {
    id: 6,
    status: "撤销发血",
    outboundStatus: "已出库、已发血",
    bloodBagNo: "0291126012606",
    abo: "AB型",
    rhd: "阳性",
    productName: "病毒灭活冰冻血浆",
    volume: "2U",
    price: "180.00",
    crossMethod: "盐水法+特殊介质",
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

// 表格状态标签按设计稿拆分颜色展示。
const getStatusTagClass = (status) => {
  if (["已审核", "已出库", "已发血", "已配血"].includes(status)) return "is-success";
  if (["待配血", "待配血审核"].includes(status)) return "is-warning";
  if (["取消审核", "撤销出库", "撤销发血"].includes(status)) return "is-danger";
  return "";
};

// 出库状态存在多标签场景，统一拆分渲染。
const getOutboundStatusList = (status) => {
  return (status || "").split("、").filter(Boolean);
};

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
  originalBloodBagRows.value = JSON.parse(JSON.stringify(bloodBagRows.value));
  isBagEditing.value = true;
};

// 取消血袋表编辑，恢复进入编辑状态前的数据。
const handleBagCancel = () => {
  bloodBagRows.value = JSON.parse(JSON.stringify(originalBloodBagRows.value));
  isBagEditing.value = false;
};

// 血袋表保存后退出编辑状态。
const handleBagSave = () => {
  isBagEditing.value = false;
  originalBloodBagRows.value = [];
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

// 打开库存列表弹窗。
const handleOpenStockDialog = () => {
  stockDialogRef.value?.open?.();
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

// 帮助图标点击后按设计稿展开血型相容性说明表。
const handleToggleHelpPopup = () => {
  helpPopupVisible.value = !helpPopupVisible.value;
};

// 点击帮助弹层外部时关闭悬浮窗口，保证交互和设计一致。
const handleDocumentClick = (event) => {
  if (!helpPopupVisible.value) return;
  const helpTrigger = toolbarHelpRef.value;
  const helpPopup = helpPopupRef.value;
  const target = event.target;
  if (helpTrigger?.contains(target) || helpPopup?.contains(target)) return;
  helpPopupVisible.value = false;
};

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
});
</script>

<template>
  <section class="bag-section">
    <div class="section-toolbar">
      <div class="toolbar-actions flex gap-2">
        <el-button v-if="!isBagEditing" size="small" type="primary" @click="handleBagEdit">编辑</el-button>
        <el-button v-else size="small" type="primary" @click="handleBagCancel">取消</el-button>
        <el-button size="small" type="primary" :disabled="!isBagEditing" @click="handleBagSave">保存</el-button>
        <el-button size="small" class="danger-button">删除</el-button>
        <span class="toolbar-divider"></span>
        <el-button size="small" type="primary" @click="handleConfirmMatch">确认配血</el-button>
        <el-button size="small" type="primary">审核</el-button>
        <el-button size="small" type="primary">出库</el-button>
        <el-button size="small" type="primary" @click="handleOpenIssueDialog">发血</el-button>
        <el-dropdown trigger="click" @command="handleMoreCommand">
          <el-button size="small" class="more-button">
            <span>更多</span>
            <el-icon class="more-icon"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu class="more-dropdown-menu">
              <el-dropdown-item v-for="item in moreActionList" :key="item" :command="item" class="">
              <!--<el-dropdown-item v-for="item in moreActionList" :key="item" :command="item" class="more-dropdown-item">-->
                {{ item }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <span class="toolbar-divider"></span>
        <el-button size="small" class="plain-button">发血单打印</el-button>
        <el-button size="small" class="plain-button">条码打印</el-button>
        <button ref="toolbarHelpRef" type="button" class="toolbar-help" @click.stop="handleToggleHelpPopup">?</button>
      </div>
      <div class="toolbar-right">
        <el-input v-model="stockKeyword" placeholder="请输入或扫描血袋号" clearable>
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button size="small" type="primary" @click="handleOpenStockDialog">库存</el-button>
      </div>
    </div>

    <div v-if="helpPopupVisible" ref="helpPopupRef" class="toolbar-help-popup" @click.stop>
      <div class="help-popup-table">
        <div class="help-popup-row is-head">
          <div v-for="column in helpPopupColumns" :key="column.key" class="help-popup-cell" :class="column.className">
            {{ column.label }}
          </div>
        </div>
        <div v-for="(row, rowIndex) in helpPopupRows" :key="rowIndex" class="help-popup-row">
          <div v-for="column in helpPopupColumns" :key="column.key" class="help-popup-cell" :class="column.className">
            {{ row[column.key] }}
          </div>
        </div>
      </div>
    </div>

    <div class="table-wrapper">
        <el-table :data="bloodBagRows" size="small" border height="100%">
        <el-table-column type="selection" width="40" align="center" fixed="left" />
        <el-table-column type="index" label="序号" width="50" align="center" fixed="left" />
        <el-table-column label="审核状态" min-width="110" fixed="left">
          <template #default="{ row }">
            <span class="table-status-tag" :class="getStatusTagClass(row.status)">{{ row.status }}</span>
          </template>
        </el-table-column>
        <el-table-column label="出库状态" min-width="170" fixed="left">
          <template #default="{ row }">
            <div class="table-status-group">
              <span v-for="item in getOutboundStatusList(row.outboundStatus)" :key="item" class="table-status-tag" :class="getStatusTagClass(item)">
                {{ item }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="bloodBagNo" label="血袋号" min-width="160" />
        <el-table-column prop="abo" label="ABO" min-width="92" align="center" />
        <el-table-column prop="rhd" label="RhD" min-width="92" align="center" />
        <el-table-column prop="productName" label="血液品种" min-width="180" />
        <el-table-column prop="volume" label="血量" min-width="92" align="center" />
        <el-table-column prop="price" label="价格" min-width="96" align="center" />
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

    <JzpxStockDialog ref="stockDialogRef" />
  </section>
</template>

<style scoped lang="scss">
.bag-section {
  position: relative;
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: #fff;
}

.section-toolbar,
.toolbar-right {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.section-toolbar {
  flex-shrink: 0;
  justify-content: space-between;
  gap: 12px;
  overflow-x: auto;
  padding: 0 0 8px;
}

.toolbar-actions {
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
  flex-shrink: 0;
}

.toolbar-right {
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  margin: 0 4px;
  background: #d9dce3;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
}

.toolbar-help-popup {
  position: absolute;
  right: 0;
  bottom: calc(100% + 12px);
  z-index: 20;
  width: 574px;
  padding: 8px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.15);
}

.help-popup-table {
  overflow: hidden;
  border-radius: 8px;
}

.help-popup-row {
  display: flex;
}

.help-popup-cell {
  min-width: 0;
  flex: 1;
  padding: 6px 12px;
  border-bottom: 1px solid #e7e7e7;
  color: rgba(0, 0, 0, 0.9);
  font-size: 12px;
  line-height: 20px;
}

.help-popup-row:first-child .help-popup-cell {
  font-weight: 600;
}

.help-popup-cell.is-type {
  flex: 0 0 64px;
}

.help-popup-cell.is-short {
  flex: 0 0 113px;
}

.help-popup-row .help-popup-cell:last-child.is-short {
  flex-basis: 120px;
}

.table-status-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.table-status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border: 1px solid #c6f3d7;
  border-radius: 999px;
  background: #e3f9e9;
  color: #2ba471;
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}

.table-status-tag.is-warning {
  border-color: #ffd9c2;
  background: #fff1e9;
  color: #e37318;
}

.table-status-tag.is-danger {
  border-color: #ffd8d2;
  background: #fff0ed;
  color: #d54941;
}

.danger-button {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}

.more-button {
  color: rgba(0, 0, 0, 0.9);
  border-color: rgba(0, 0, 0, 0.6);
  background: #fff;
}

.plain-button {
  color: rgba(0, 0, 0, 0.9);
  border-color: rgba(0, 0, 0, 0.6);
  background: #fff;
}

.toolbar-right :deep(.el-input) {
  width: 186px;
  flex-shrink: 0;
}

.toolbar-help {
  padding: 0;
  display: inline-flex;
  width: 20px;
  height: 20px;
  align-items: center;
  justify-content: center;
  border: 1px solid #3562ec;
  border-radius: 50%;
  background: #fff;
  color: #3562ec;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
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

.section-toolbar :deep(.el-button) {
  height: 32px;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
}

.section-toolbar :deep(.el-button--primary) {
  background: #3562ec;
  border-color: #3562ec;
}

.section-toolbar :deep(.el-button--primary.is-disabled) {
  color: rgba(255, 255, 255, 0.9);
  background: #9fb5f7;
  border-color: #9fb5f7;
}

.toolbar-right :deep(.el-input__wrapper) {
  min-height: 32px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #e7e7e7 inset;
}

.toolbar-right :deep(.el-input__inner) {
  font-size: 14px;
}

.section-toolbar::-webkit-scrollbar {
  height: 6px;
}

.section-toolbar::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.18);
}

.bag-section :deep(.el-table) {
  color: #303133;
  font-size: 14px;
}

.bag-section :deep(.el-table th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  background: #f5f5f5;
  color: #303133;
  font-weight: 500;
  text-align: left;
}

.bag-section :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0 8px;
}

.bag-section :deep(.el-table--border::before),
.bag-section :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.bag-section :deep(.el-table td.el-table__cell),
.bag-section :deep(.el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}

.bag-section :deep(.el-input__inner),
.bag-section :deep(.el-select__selected-item) {
  font-size: 14px;
}
</style>
