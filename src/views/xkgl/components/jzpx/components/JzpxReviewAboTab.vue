<script setup>
import { ref } from "vue";
import { Delete, Edit, Search } from "@element-plus/icons-vue";

const receiveCode = ref("");
const stockKeyword = ref("");
const isReviewEditing = ref(false);
const isBagEditing = ref(false);
const resultOptions = ref(["A型", "B型", "AB型", "O型", "阳性", "阴性", "无凝集无溶血", "匹配"]);
const crossMethodOptions = ref(["盐水法+特殊介质", "盐水介质法"]);

const reviewRows = ref([
  { id: 1, itemName: "ABO血型鉴定", shortName: "ABO", result: "A型", resultTime: "", remark: "" },
  { id: 2, itemName: "RhD血型鉴定", shortName: "RhD", result: "阳性", resultTime: "", remark: "" },
  { id: 3, itemName: "抗红细胞抗体筛查", shortName: "", result: "阴性", resultTime: "", remark: "" }
]);

// 复检结果默认只读，点击编辑后才进入编辑状态。
const handleReviewEdit = () => {
  isReviewEditing.value = true;
};

// 保存后退出编辑状态。
const handleReviewSave = () => {
  isReviewEditing.value = false;
};

// 血袋表默认只读，点击编辑后才进入编辑状态。
const handleBagEdit = () => {
  isBagEditing.value = true;
};

// 血袋表保存后退出编辑状态。
const handleBagSave = () => {
  isBagEditing.value = false;
};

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
</script>

<template>
  <div class="detail-content">
    <section class="review-section">
      <div class="section-toolbar">
        <div class="toolbar-actions flex gap-2">
          <el-button size="small" type="primary" @click="handleReviewEdit">编辑</el-button>
          <el-button size="small" type="primary" :disabled="!isReviewEditing" @click="handleReviewSave">保存</el-button>
        </div>
        <div class="toolbar-right">
          <span class="warning-text">当前患者输血申请单未关联样本,请先接收样本</span>
          <el-input v-model="receiveCode" size="small" class="toolbar-input" placeholder="请输入/扫描条码号" clearable />
          <el-button size="small" type="primary">样本接收</el-button>
          <el-button size="small" class="reject-button">拒收</el-button>
        </div>
      </div>

      <div class="table-wrapper">
        <el-table :data="reviewRows" size="small" border height="100%">
          <el-table-column type="index" label="序号" width="84" align="center" />
          <el-table-column prop="itemName" label="项目名称" min-width="260" />
          <el-table-column prop="shortName" label="简称" min-width="100" />
          <el-table-column label="结果" min-width="220">
            <template #default="{ row }">
              <el-select v-if="isReviewEditing" v-model="row.result" size="small" placeholder="请选择">
                <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
              </el-select>
              <span v-else>{{ row.result }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultTime" label="结果时间" min-width="180" />
          <el-table-column label="备注" min-width="180">
            <template #default="{ row }">
              <el-input v-if="isReviewEditing" v-model="row.remark" size="small" placeholder="" />
              <span v-else>{{ row.remark }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>

    <section class="bag-section">
      <div class="section-toolbar">
        <div class="toolbar-actions flex gap-2">
          <el-button size="small" circle @click="handleBagEdit">
            <el-icon><Edit /></el-icon>
          </el-button>
          <el-button size="small" class="delete-button" circle>
            <el-icon><Delete /></el-icon>
          </el-button>
          <el-button size="small" type="primary" :disabled="!isBagEditing" @click="handleBagSave">保存</el-button>
          <el-button size="small" type="primary">确认配血</el-button>
          <el-button size="small" type="primary">审核</el-button>
          <el-button size="small" class="success-button">出库</el-button>
          <el-button size="small" class="success-button">出库并发血</el-button>
          <el-button size="small" class="more-button">更多</el-button>
          <el-button size="small">发血单打印</el-button>
          <el-button size="small">条码打印</el-button>
        </div>
        <div class="toolbar-right">
          <el-input v-model="stockKeyword" size="small" class="toolbar-input stock-input" placeholder="请输入或扫描血袋号" clearable :suffix-icon="Search" />
          <el-button size="small" type="primary">库存</el-button>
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
    </section>
  </div>
</template>

<style scoped lang="scss">
.detail-content {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  gap: 12px;
}

.review-section,
.bag-section {
  display: flex;
  min-height: 0;
  flex-direction: column;
  border: 1px solid #e5e9f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(30, 55, 90, 0.04);
}

.review-section {
  height: 44%;
}

.bag-section {
  flex: 1;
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
  padding: 10px 12px;
}

.toolbar-right {
  justify-content: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.warning-text {
  color: #f97316;
  font-size: 13px;
  line-height: 20px;
}

.toolbar-input {
  width: 300px;
}

.stock-input {
  width: 320px;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

.reject-button {
  color: #ef4444;
  border-color: #ef4444;
  background: #fff;
}

.success-button {
  color: #fff;
  border-color: #12b76a;
  background: #12b76a;
}

.more-button {
  color: #ef4444;
  border-color: #f8d6d6;
  background: #fff1f1;
}

.delete-button {
  color: #ef4444;
  border-color: #ef4444;
  background: #fff;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 6px;
  box-shadow: 0 0 0 1px #d9dce3 inset;
}

:deep(.el-button) {
  margin-left: 0;
}

:deep(.el-table__header th) {
  height: 36px;
  color: #526173;
  background: #f7f9fc;
  font-weight: 600;
}

:deep(.el-table__cell) {
  height: 36px;
}

:deep(.el-table .cell) {
  font-size: 13px;
  line-height: 20px;
}
</style>
