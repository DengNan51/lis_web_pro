<script setup>
import { ref } from "vue";
import { Delete, Edit, Search } from "@element-plus/icons-vue";

const stockKeyword = ref("");
const isBagEditing = ref(false);
const resultOptions = ref(["A型", "B型", "AB型", "O型", "阳性", "阴性", "无凝集无溶血", "匹配"]);
const crossMethodOptions = ref(["盐水法+特殊介质", "盐水介质法"]);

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

// 血袋表默认只读，点击编辑后才进入编辑状态。
const handleBagEdit = () => {
  isBagEditing.value = true;
};

// 血袋表保存后退出编辑状态。
const handleBagSave = () => {
  isBagEditing.value = false;
};
</script>

<template>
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
  </section>
</template>

<style scoped lang="scss">
.bag-section {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  border: 1px solid #e5e9f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(30, 55, 90, 0.04);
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
  border-bottom: 1px solid #e5e9f0;
}

.toolbar-actions {
  flex-wrap: wrap;
}

.toolbar-right {
  gap: 8px;
  margin-left: auto;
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
</style>
