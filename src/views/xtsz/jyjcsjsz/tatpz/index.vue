<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white p-[16px]">
    <el-scrollbar class="flex-1 pr-[4px]">
      <div class="flex flex-col gap-[24px] pb-[24px]">
        <!-- 1. 全科默认配置 -->
        <div class="border border-[#e5e6eb] rounded-md p-[16px] bg-[#fafafa]">
          <div class="flex items-center justify-between mb-[16px]">
            <div class="flex items-center gap-2">
              <span class="text-[16px] font-bold text-[#1d2129]">全科默认配置</span>
              <span class="text-[12px] text-[#86909c]">(分钟)</span>
            </div>
            <div class="flex gap-2">
              <el-button type="primary" @click="saveDefault">保存</el-button>
              <el-button type="primary" @click="startEditDefault">编辑</el-button>
            </div>
          </div>

          <el-table v-loading="defaultTableLoading" :data="[defaultTat]" border style="width: 100%" class="custom-tat-table">
            <el-table-column label="开单" align="center" min-width="90">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.openOrderTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.openOrderTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="采样" align="center" min-width="90">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.sampleTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.sampleTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="样本送检" align="center" min-width="100">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.sampleSendTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.sampleSendTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="样本签收" align="center" min-width="100">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.sampleReceiveTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.sampleReceiveTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="样本核收" align="center" min-width="100">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.acceptTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.acceptTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="接收结果" align="center" min-width="100">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.receiveResultTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.receiveResultTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="审核报告" align="center" min-width="100">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.auditReportTime" size="small" type="number" min="0" max="99999" />
                <span v-else>{{ row.auditReportTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="各节点范围预警百分比" align="center" min-width="160">
              <template #default="{ row }">
                <div class="flex items-center justify-center gap-1">
                  <el-input v-if="isEditingDefault" v-model.number="row.nodeWarnPercent" size="small" type="number" class="w-[80px]" min="0" max="99999" />
                  <span v-else>{{ row.nodeWarnPercent }}</span>
                  <span>%</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="总预警时间" align="center" min-width="110">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.totalWarnTime" size="small" type="number" min="0" max="99999" disabled />
                <span v-else>{{ row.totalWarnTime }}</span>
              </template>
            </el-table-column>
            <el-table-column label="总TAT" align="center" min-width="90">
              <template #default="{ row }">
                <el-input v-if="isEditingDefault" v-model.number="row.totalTatTime" size="small" type="number" min="0" max="99999" disabled />
                <span v-else>{{ row.totalTatTime }}</span>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- 2. 就诊类型+项目专业类型配置 -->
        <div class="border border-[#e5e6eb] rounded-md p-[16px]">
          <div class="flex items-center justify-between mb-[16px]">
            <div class="flex items-center gap-2">
              <span class="text-[16px] font-bold text-[#1d2129]">就诊类型+项目专业类型配置</span>
              <span class="text-[12px] text-[#86909c]">(分钟)</span>
            </div>
            <div class="flex gap-2">
              <el-button type="primary" @click="saveVisitType">保存</el-button>
              <el-button type="primary" @click="addVisitTypeRow">新增</el-button>
              <el-button type="primary" @click="startEditVisitType">编辑</el-button>
            </div>
          </div>

          <div class="h-[320px]">
            <ShowTable v-loading="visitTypeTableLoading" ref="visitTypeTableRef" :columns="visitTypeColumns" :is-show-selection="false" :pagination-is-show="false" :data="visitTypeTatList" class="custom-tat-show-table">
              <!-- 就诊类型插槽 -->
              <template #visitType="{ row }">
                <div class="w-full flex justify-center">
                  <searchSelectVal
                    v-model="row.visitType"
                    placeholder="请选择"
                    clearable
                    class="w-full"
                    :disabled="!isEditingVisitType"
                    :httpFn="getDictList"
                    :sendData="{ type: 'visitType' }"
                    label="name"
                    value="code"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    @change="
                      (val, data) => {
                        if (val && data) {
                          row.visitTypeName = data.name;
                        } else {
                          row.visitTypeName = '';
                        }
                      }
                    "
                    :defaults="row.visitType && row.visitTypeName ? [{ code: row.visitType, name: row.visitTypeName }] : []"
                  />
                </div>
              </template>

              <!-- 项目专业类型插槽 -->
              <template #specialtyTypeId="{ row }">
                <div class="w-full flex justify-center">
                  <searchSelectVal
                    v-model="row.specialtyTypeId"
                    placeholder="请选择"
                    clearable
                    class="w-full"
                    :disabled="!isEditingVisitType"
                    :httpFn="zylxwh_getTableListWithoutWsw"
                    label="tname"
                    value="id"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    @change="
                      (val, data) => {
                        if (val && data) {
                          row.specialtyTypeName = data.tname;
                        } else {
                          row.specialtyTypeName = '';
                        }
                      }
                    "
                    :defaults="row.specialtyTypeId && row.specialtyTypeName ? [{ id: row.specialtyTypeId, tname: row.specialtyTypeName }] : []"
                  />
                </div>
              </template>

              <!-- 项目插槽 -->
              <template #itemId="{ row }">
                <div class="w-full flex justify-center">
                  <searchSelectVal
                    v-model="row.itemId"
                    placeholder="所有项目"
                    clearable
                    class="w-full"
                    :disabled="!isEditingVisitType"
                    :httpFn="xmsz_getTableList"
                    :sendData="{ status: 1 }"
                    label="tname"
                    value="id"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    @change="
                      (val, data) => {
                        if (val && data) {
                          row.itemName = data.tname;
                        } else {
                          row.itemName = '所有项目';
                        }
                      }
                    "
                    :defaults="row.itemId && row.itemName ? [{ id: row.itemId, tname: row.itemName }] : []"
                  />
                </div>
              </template>

              <!-- 时限参数插槽 -->
              <template #openOrderTime="{ row }">
                <el-input v-model.number="row.openOrderTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>
              <template #sampleTime="{ row }">
                <el-input v-model.number="row.sampleTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>
              <template #sampleSendTime="{ row }">
                <el-input v-model.number="row.sampleSendTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>
              <template #sampleReceiveTime="{ row }">
                <el-input v-model.number="row.sampleReceiveTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>
              <template #acceptTime="{ row }">
                <el-input v-model.number="row.acceptTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>
              <template #receiveResultTime="{ row }">
                <el-input v-model.number="row.receiveResultTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>
              <template #auditReportTime="{ row }">
                <el-input v-model.number="row.auditReportTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingVisitType" />
              </template>

              <template #totalWarnTime="{ row }">
                <el-input v-model.number="row.totalWarnTime" size="small" type="number" min="0" max="99999" disabled />
              </template>
              <template #nodeWarnPercent="{ row }">
                <div class="flex items-center justify-center gap-1">
                  <el-input v-model.number="row.nodeWarnPercent" size="small" type="number" class="w-[70px]" min="0" max="99999" :disabled="!isEditingVisitType" />
                  <span>%</span>
                </div>
              </template>
              <template #totalTatTime="{ row }">
                <el-input v-model.number="row.totalTatTime" size="small" type="number" min="0" max="99999" disabled />
              </template>

              <!-- 是否开启 -->
              <template #isOpen="{ row }">
                <el-switch v-model="row.isOpen" :active-value="1" :inactive-value="0" :disabled="!isEditingVisitType" />
              </template>

              <!-- 操作 -->
              <template #action="{ index, row }">
                <el-button link type="danger" @click="deleteVisitTypeRow(index, row)">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </div>

        <!-- 3. 微微生物TAT -->
        <div class="border border-[#e5e6eb] rounded-md p-[16px]">
          <div class="flex items-center justify-between mb-[16px]">
            <div class="flex items-center gap-2">
              <span class="text-[16px] font-bold text-[#1d2129]">微生物TAT</span>
            </div>
            <div class="flex gap-2">
              <el-button type="primary" @click="saveWsw">保存</el-button>
              <el-button type="primary" @click="addWswRow">新增</el-button>
              <el-button type="primary" @click="startEditWsw">编辑</el-button>
            </div>
          </div>

          <div class="h-[260px]">
            <ShowTable v-loading="wswTableLoading" ref="wswTableRef" :columns="wswColumns" :is-show-selection="false" :pagination-is-show="false" :data="wswTatList" class="custom-tat-show-table">
              <!-- 就诊类型插槽 -->
              <template #visitType="{ row }">
                <div class="w-full flex justify-center">
                  <searchSelectVal
                    v-model="row.visitType"
                    placeholder="请选择"
                    clearable
                    class="w-full"
                    :disabled="!isEditingWsw"
                    :httpFn="getDictList"
                    :sendData="{ type: 'visitType' }"
                    label="name"
                    value="code"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    @change="
                      (val, data) => {
                        if (val && data) {
                          row.visitTypeName = data.name;
                        } else {
                          row.visitTypeName = '';
                        }
                      }
                    "
                    :defaults="row.visitType && row.visitTypeName ? [{ code: row.visitType, name: row.visitTypeName }] : []"
                  />
                </div>
              </template>

              <!-- 样本类型插槽 -->
              <template #sampleType="{ row }">
                <div class="w-full flex justify-center">
                  <searchSelectVal
                    v-model="row.sampleType"
                    placeholder="请选择"
                    clearable
                    class="w-full"
                    :disabled="!isEditingWsw"
                    :httpFn="getDictList"
                    :sendData="{ type: 'sample_type' }"
                    label="name"
                    value="code"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    @change="
                      (val, data) => {
                        if (val && data) {
                          row.sampleTypeName = data.name;
                        } else {
                          row.sampleTypeName = '';
                        }
                      }
                    "
                    :defaults="row.sampleType && row.sampleTypeName ? [{ code: row.sampleType, name: row.sampleTypeName }] : []"
                  />
                </div>
              </template>

              <!-- 项目插槽 -->
              <template #itemId="{ row }">
                <div class="w-full flex justify-center">
                  <searchSelectVal
                    v-model="row.itemId"
                    placeholder="所有项目"
                    clearable
                    class="w-full"
                    :disabled="!isEditingWsw"
                    :httpFn="xmsz_getTableList"
                    :sendData="{ status: 1, specialtyCode: 3 }"
                    label="tname"
                    value="id"
                    listName="records"
                    pageSizeKey="pageSize"
                    pageKey="pageNum"
                    :includeKeyword="true"
                    @change="
                      (val, data) => {
                        if (val && data) {
                          row.itemName = data.tname;
                        } else {
                          row.itemName = '所有项目';
                        }
                      }
                    "
                    :defaults="row.itemId && row.itemName ? [{ id: row.itemId, tname: row.itemName }] : []"
                  />
                </div>
              </template>

              <!-- 时限参数插槽 -->
              <template #openOrderTime="{ row }">
                <el-input v-model.number="row.openOrderTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #sampleTime="{ row }">
                <el-input v-model.number="row.sampleTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #sampleSendTime="{ row }">
                <el-input v-model.number="row.sampleSendTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #sampleReceiveTime="{ row }">
                <el-input v-model.number="row.sampleReceiveTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #acceptTime="{ row }">
                <el-input v-model.number="row.acceptTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #smearResultTime="{ row }">
                <el-input v-model.number="row.smearResultTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #firstLevelReportTime="{ row }">
                <el-input v-model.number="row.firstLevelReportTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>
              <template #auditReportTime="{ row }">
                <el-input v-model.number="row.auditReportTime" size="small" type="number" min="0" max="99999" :disabled="!isEditingWsw" />
              </template>

              <template #totalWarnTime="{ row }">
                <el-input v-model.number="row.totalWarnTime" size="small" type="number" min="0" max="99999" disabled />
              </template>
              <template #nodeWarnPercent="{ row }">
                <div class="flex items-center justify-center gap-1">
                  <el-input v-model.number="row.nodeWarnPercent" size="small" type="number" class="w-[70px]" min="0" max="99999" :disabled="!isEditingWsw" />
                  <span>%</span>
                </div>
              </template>
              <template #totalTatTime="{ row }">
                <el-input v-model.number="row.totalTatTime" size="small" type="number" min="0" max="99999" disabled />
              </template>

              <!-- 是否开启 -->
              <template #isOpen="{ row }">
                <el-switch v-model="row.isOpen" :active-value="1" :inactive-value="0" :disabled="!isEditingWsw" />
              </template>

              <!-- 操作 -->
              <template #action="{ index, row }">
                <el-button link type="danger" @click="deleteWswRow(index, row)">删除</el-button>
              </template>
            </ShowTable>
          </div>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Edit, Check, Close } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";
import { zylxwh_getTableList, xmsz_getTableList, tat_getDefaultConfig, tat_getTableList, tat_save, tat_saveBatch, tat_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";

// ==================== 专业类型与接口数据加载 ====================
const wswSpecialty = ref({ id: null, tname: "微生物" });

// 初始化获取专业类型，找到“微生物”对应的ID
const initSpecialty = async () => {
  try {
    const res = await zylxwh_getTableList({ pageSize: 1000 });
    if (res?.data?.records) {
      const found = res.data.records.find((item) => item.tname === "微生物");
      if (found) {
        wswSpecialty.value = { id: found.id, tname: found.tname };
      }
    }
  } catch (error) {
    console.error("加载专业类型失败:", error);
  }
};

// 过滤掉微生物专业的专业类型列表查询方法
const zylxwh_getTableListWithoutWsw = async (params) => {
  const res = await zylxwh_getTableList(params);
  if (res?.data?.records) {
    res.data.records = res.data.records.filter((item) => item.tname !== "微生物" && item.id !== wswSpecialty.value.id);
  }
  return res;
};

// ==================== 1. 全科默认配置数据与逻辑 ====================
const defaultTat = ref({
  configType: 0,
  openOrderTime: null,
  sampleTime: null,
  sampleSendTime: null,
  sampleReceiveTime: null,
  acceptTime: null,
  receiveResultTime: null,
  auditReportTime: null,
  nodeWarnPercent: null,
  totalWarnTime: null,
  totalTatTime: null,
  isOpen: 1
});
// 全科默认配置表加载态
const defaultTableLoading = ref(false);
const isEditingDefault = ref(false);
let originalDefaultTat = {};

const loadDefaultConfig = async () => {
  defaultTableLoading.value = true;
  try {
    const res = await tat_getDefaultConfig();
    if (res?.data) {
      defaultTat.value = res.data;
    }
  } catch (error) {
    console.error("加载全科默认配置失败:", error);
  } finally {
    defaultTableLoading.value = false;
  }
};

const startEditDefault = () => {
  originalDefaultTat = { ...defaultTat.value };
  isEditingDefault.value = true;
};

const cancelEditDefault = () => {
  defaultTat.value = { ...originalDefaultTat };
  isEditingDefault.value = false;
};

const validateTimeFields = (row) => {
  const fields = [
    { key: "openOrderTime", label: "开单" },
    { key: "sampleTime", label: "采样" },
    { key: "sampleSendTime", label: "样本送检" },
    { key: "sampleReceiveTime", label: "样本签收" },
    { key: "acceptTime", label: "样本核收" },
    { key: "receiveResultTime", label: "接收结果" },
    { key: "auditReportTime", label: "审核报告" },
    { key: "totalWarnTime", label: "总预警时间" },
    { key: "totalTatTime", label: "总TAT" },
    { key: "smearResultTime", label: "涂片结果" },
    { key: "firstLevelReportTime", label: "一级报告" },
    { key: "nodeWarnPercent", label: "各节点范围预警百分比" }
  ];
  for (const field of fields) {
    if (row[field.key] !== null && row[field.key] !== undefined) {
      if (row[field.key] < 0) {
        ElMessage.warning(`${field.label}不能为负数`);
        return false;
      }
      if (row[field.key] > 99999) {
        ElMessage.warning(`${field.label}不能超过99999`);
        return false;
      }
    }
  }
  return true;
};

const saveDefault = async () => {
  try {
    if (!validateTimeFields(defaultTat.value)) return;
    const dataToSave = {
      ...defaultTat.value,
      configType: 0,
      isOpen: 1
    };
    await tat_save(dataToSave);
    ElMessage.success("全科默认配置保存成功");
    isEditingDefault.value = false;
    await loadDefaultConfig();
  } catch (error) {
    console.error("保存全科默认配置失败:", error);
  }
};

// ==================== 2. 就诊类型+项目专业类型配置数据与逻辑 ====================
// 明细配置表加载态
const visitTypeTableLoading = ref(false);
const wswTableLoading = ref(false);
const isEditingVisitType = ref(false);
let originalVisitTypeTatList = [];

const visitTypeColumns = [
  { prop: "visitType", label: "就诊类型", width: 140, slot: true, align: "center" },
  { prop: "specialtyTypeId", label: "项目专业类型", width: 150, slot: true, align: "center" },
  { prop: "itemId", label: "项目", width: 160, slot: true, align: "center" },
  { prop: "openOrderTime", label: "开单", width: 100, slot: true, align: "center" },
  { prop: "sampleTime", label: "采样", width: 100, slot: true, align: "center" },
  { prop: "sampleSendTime", label: "样本送检", width: 110, slot: true, align: "center" },
  { prop: "sampleReceiveTime", label: "样本签收", width: 110, slot: true, align: "center" },
  { prop: "acceptTime", label: "样本核收", width: 110, slot: true, align: "center" },
  { prop: "receiveResultTime", label: "接收结果", width: 110, slot: true, align: "center" },
  { prop: "auditReportTime", label: "审核报告", width: 110, slot: true, align: "center" },
  { prop: "totalWarnTime", label: "总预警时间", width: 120, slot: true, align: "center" },
  { prop: "nodeWarnPercent", label: "各节点范围预警百分比", width: 180, slot: true, align: "center" },
  { prop: "totalTatTime", label: "总TAT", width: 100, slot: true, align: "center" },
  { prop: "isOpen", label: "是否开启", width: 100, slot: true, align: "center", fixed: "right" },
  { prop: "action", label: "操作", width: 100, slot: true, align: "center", fixed: "right" }
];

const visitTypeTatList = ref([]);

const startEditVisitType = () => {
  originalVisitTypeTatList = JSON.parse(JSON.stringify(visitTypeTatList.value));
  isEditingVisitType.value = true;
};

const cancelEditVisitType = () => {
  visitTypeTatList.value = JSON.parse(JSON.stringify(originalVisitTypeTatList));
  isEditingVisitType.value = false;
};

const saveVisitType = async () => {
  try {
    for (const row of visitTypeTatList.value) {
      // 就诊类型、项目专业类型、项目三者至少选择一项
      if (!row.visitType && !row.specialtyTypeId && !row.itemId) {
        ElMessage.warning("请至少选择就诊类型、项目专业类型、项目中的一项");
        return;
      }
      if (!validateTimeFields(row)) return;
    }

    const payload = visitTypeTatList.value.map((item) => {
      const row = { ...item };
      if (row.id && String(row.id).startsWith("new_")) {
        delete row.id;
      }
      return row;
    });

    console.log("saveVisitType payload:", JSON.parse(JSON.stringify(payload)));
    await tat_saveBatch(payload);
    ElMessage.success("就诊类型+项目专业类型配置保存成功");
    isEditingVisitType.value = false;
    await loadVisitTypeTatList();
  } catch (error) {
    console.error("保存就诊类型配置失败:", error);
  }
};

const addVisitTypeRow = () => {
  if (!isEditingVisitType.value) {
    startEditVisitType();
  }
  visitTypeTatList.value.push({
    id: "new_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
    configType: 1,
    visitType: "",
    visitTypeName: "",
    specialtyTypeId: null,
    specialtyTypeName: "",
    itemId: null,
    itemName: "所有项目",
    openOrderTime: null,
    sampleTime: null,
    sampleSendTime: null,
    sampleReceiveTime: null,
    acceptTime: null,
    receiveResultTime: null,
    auditReportTime: null,
    totalWarnTime: null,
    nodeWarnPercent: null,
    totalTatTime: null,
    isOpen: 1
  });
};

const deleteVisitTypeRow = (index, row) => {
  ElMessageBox.confirm("确认删除该行配置记录吗？", "提示", {
    type: "warning",
    confirmButtonText: "确认",
    cancelButtonText: "取消"
  })
    .then(async () => {
      if (row.id && !String(row.id).startsWith("new_")) {
        try {
          await tat_del({ ids: [row.id] });
          ElMessage.success("删除成功");
          // 从备份列表中移除，防止取消编辑时又还原出来
          const origIndex = originalVisitTypeTatList.findIndex((item) => item.id === row.id);
          if (origIndex !== -1) {
            originalVisitTypeTatList.splice(origIndex, 1);
          }
        } catch (error) {
          console.error("删除配置失败:", error);
          return;
        }
      } else {
        ElMessage.success("删除成功");
      }
      visitTypeTatList.value.splice(index, 1);
    })
    .catch(() => {});
};

// ==================== 3. 微生物TAT数据与逻辑 ====================
const isEditingWsw = ref(false);
let originalWswTatList = [];

const wswColumns = [
  { prop: "visitType", label: "就诊类型", width: 140, slot: true, align: "center" },
  { prop: "sampleType", label: "样本类型", width: 150, slot: true, align: "center" },
  { prop: "itemId", label: "项目", width: 160, slot: true, align: "center" },
  { prop: "openOrderTime", label: "开单", width: 100, slot: true, align: "center" },
  { prop: "sampleTime", label: "采样", width: 100, slot: true, align: "center" },
  { prop: "sampleSendTime", label: "样本送检", width: 110, slot: true, align: "center" },
  { prop: "sampleReceiveTime", label: "样本签收", width: 110, slot: true, align: "center" },
  { prop: "acceptTime", label: "样本核收", width: 110, slot: true, align: "center" },
  { prop: "smearResultTime", label: "涂片结果", width: 110, slot: true, align: "center" },
  { prop: "firstLevelReportTime", label: "一级报告", width: 110, slot: true, align: "center" },
  { prop: "auditReportTime", label: "审核报告", width: 110, slot: true, align: "center" },
  { prop: "totalWarnTime", label: "总预警时间", width: 120, slot: true, align: "center" },
  { prop: "nodeWarnPercent", label: "各节点范围预警百分比", width: 180, slot: true, align: "center" },
  { prop: "totalTatTime", label: "总TAT", width: 100, slot: true, align: "center" },
  { prop: "isOpen", label: "是否开启", width: 100, slot: true, align: "center", fixed: "right" },
  { prop: "action", label: "操作", width: 100, slot: true, align: "center", fixed: "right" }
];

const wswTatList = ref([]);

const startEditWsw = () => {
  originalWswTatList = JSON.parse(JSON.stringify(wswTatList.value));
  isEditingWsw.value = true;
};

const cancelEditWsw = () => {
  wswTatList.value = JSON.parse(JSON.stringify(originalWswTatList));
  isEditingWsw.value = false;
};

const saveWsw = async () => {
  try {
    for (const row of wswTatList.value) {
      if (!row.specialtyTypeId) {
        ElMessage.warning("请选择项目专业类型");
        return;
      }
      if (!validateTimeFields(row)) return;
    }

    const payload = wswTatList.value.map((item) => {
      const row = { ...item };
      if (row.id && String(row.id).startsWith("new_")) {
        delete row.id;
      }
      return row;
    });

    console.log("saveWsw payload:", JSON.parse(JSON.stringify(payload)));
    await tat_saveBatch(payload);
    ElMessage.success("微生物TAT配置保存成功");
    isEditingWsw.value = false;
    await loadWswTatList();
  } catch (error) {
    console.error("保存微生物配置失败:", error);
  }
};

const addWswRow = () => {
  if (!isEditingWsw.value) {
    startEditWsw();
  }
  wswTatList.value.push({
    id: "new_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
    configType: 2,
    visitType: "",
    visitTypeName: "",
    sampleType: "",
    sampleTypeName: "",
    specialtyTypeId: wswSpecialty.value.id,
    specialtyTypeName: wswSpecialty.value.tname,
    itemId: null,
    itemName: "所有项目",
    openOrderTime: null,
    sampleTime: null,
    sampleSendTime: null,
    sampleReceiveTime: null,
    acceptTime: null,
    smearResultTime: null,
    firstLevelReportTime: null,
    auditReportTime: null,
    totalWarnTime: null,
    nodeWarnPercent: null,
    totalTatTime: null,
    isOpen: 1
  });
};

const deleteWswRow = (index, row) => {
  ElMessageBox.confirm("确认删除该微生物配置记录吗？", "提示", {
    type: "warning",
    confirmButtonText: "确认",
    cancelButtonText: "取消"
  })
    .then(async () => {
      if (row.id && !String(row.id).startsWith("new_")) {
        try {
          await tat_del({ ids: [row.id] });
          ElMessage.success("删除成功");
          // 从备份列表中移除，防止取消编辑时又还原出来
          const origIndex = originalWswTatList.findIndex((item) => item.id === row.id);
          if (origIndex !== -1) {
            originalWswTatList.splice(origIndex, 1);
          }
        } catch (error) {
          console.error("删除配置失败:", error);
          return;
        }
      } else {
        ElMessage.success("删除成功");
      }
      wswTatList.value.splice(index, 1);
    })
    .catch(() => {});
};

// ==================== 4. 数据查询 ====================
const loadVisitTypeTatList = async () => {
  visitTypeTableLoading.value = true;
  try {
    const res = await tat_getTableList({ configType: 1, pageNum: 1, pageSize: 1000 });
    const list = res?.data?.records || [];
    let newVisitTypeList = [];

    if (list.length) {
      // 过滤普通就诊类型配置（需要排除微生物相关的配置）
      newVisitTypeList = list.filter((item) => !((wswSpecialty.value.id && item.specialtyTypeId == wswSpecialty.value.id) || item.specialtyTypeName == "微生物"));
    }

    // 只有在非编辑状态下，才更新前端列表，以防冲掉正在编辑的临时数据
    if (!isEditingVisitType.value) {
      visitTypeTatList.value = newVisitTypeList;
    }
  } catch (error) {
    console.error("加载就诊类型TAT配置失败:", error);
  } finally {
    visitTypeTableLoading.value = false;
  }
};

const loadWswTatList = async () => {
  wswTableLoading.value = true;
  try {
    const res = await tat_getTableList({ configType: 2, pageNum: 1, pageSize: 1000 });
    const list = res?.data?.records || [];
    let newWswList = [];

    if (list.length) {
      // 过滤微生物配置（新微生物记录使用 configType == 2，向前兼容旧记录使用专业类型判定）
      newWswList = list.filter((item) => item.configType == 2 || (wswSpecialty.value.id && item.specialtyTypeId == wswSpecialty.value.id) || item.specialtyTypeName == "微生物");
    }

    // 只有在非编辑状态下，才更新前端列表，以防冲掉正在编辑的临时数据
    if (!isEditingWsw.value) {
      wswTatList.value = newWswList;
    }
  } catch (error) {
    console.error("加载微生物TAT配置失败:", error);
  } finally {
    wswTableLoading.value = false;
  }
};

const queryData = async () => {
  await Promise.all([loadVisitTypeTatList(), loadWswTatList()]);
};

// ==================== 5. 自动计算总TAT与总预警时间 ====================
// 常规配置累加字段（开单、采样、样本送检、样本签收、样本核收、接收结果、审核报告）
const regularTimeFields = ["openOrderTime", "sampleTime", "sampleSendTime", "sampleReceiveTime", "acceptTime", "receiveResultTime", "auditReportTime"];
// 微生物配置累加字段（开单、采样、样本送检、样本签收、样本核收、涂片结果、一级报告、审核报告）
const wswTimeFields = ["openOrderTime", "sampleTime", "sampleSendTime", "sampleReceiveTime", "acceptTime", "smearResultTime", "firstLevelReportTime", "auditReportTime"];

// 通用计算函数：根据指定字段列表累加总TAT，并通过预警百分比计算总预警时间
const calcTatForRow = (row, fields) => {
  const total = fields.reduce((sum, key) => sum + (row[key] || 0), 0);
  if (row.totalTatTime !== total) row.totalTatTime = total;

  const warnTime = Number(((total * (row.nodeWarnPercent || 0)) / 100).toFixed(2));
  if (row.totalWarnTime !== warnTime) row.totalWarnTime = warnTime;
};

// 全科默认配置
watch(
  () => defaultTat.value,
  (val) => {
    if (val) calcTatForRow(val, regularTimeFields);
  },
  { deep: true }
);
// 就诊类型配置
watch(
  () => visitTypeTatList.value,
  (list) => {
    list?.forEach((row) => calcTatForRow(row, regularTimeFields));
  },
  { deep: true }
);
// 微生物TAT配置
watch(
  () => wswTatList.value,
  (list) => {
    list?.forEach((row) => calcTatForRow(row, wswTimeFields));
  },
  { deep: true }
);

// 初始化
onMounted( () => {
  initSpecialty();
  loadDefaultConfig();
  queryData();
})
</script>

<style scoped lang="scss">
.custom-tat-table {
  :deep(.el-table__cell) {
    padding: 8px 0;
  }
}
.custom-tat-show-table {
  :deep(.el-input__inner) {
    text-align: center;
  }
  :deep(.el-table__cell) {
    padding: 6px 0;
  }
}
</style>
