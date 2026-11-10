<script setup>
import { getPrintTemplates, getTemplateCategories } from "@/api/server/sjgl/printTemplate";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { BARCODE_FIELD, BARCODE_LEVEL, BARCODE_TYPE, getBarcodeRuleConfig, queryBarcodeRecords, saveAndEnableBarcodeRule } from "@/api/server/sjgl/reagentBarcodeRule";
import { getPrintConfigApi } from "@/api/server/print";
import { useSso } from "@/stores/sso";
import LabelPreview from "./LabelPreview.vue";

const ssoStore = useSso();
const fieldOptions = [
  { field: BARCODE_FIELD.PRODUCT_CODE, name: "商品编码", length: 5 },
  { field: BARCODE_FIELD.BATCH_NO, name: "批号", length: 8 },
  { field: BARCODE_FIELD.EXPIRY_DATE, name: "有效期", length: 8, date: true },
  { field: BARCODE_FIELD.STOCK_IN_DATE, name: "入库时间", length: 8, date: true },
  { field: BARCODE_FIELD.SERIAL_NO, name: "流水号", length: 5 }
];
const loading = ref(false);
const saving = ref(false);
const ready = ref(false);
const status = ref(0);
const errorMessage = ref("");
const templateId = ref("");
const templateOptions = ref([]);
const loadTemplates = async () => {
  try {
    const [templateResult, categoryResult] = await Promise.all([
      getPrintTemplates(),
      getTemplateCategories()
    ]);
    const categories = new Map(categoryResult.data.map((item) => [String(item.id), item]));
    templateOptions.value = templateResult.data.map((item) => {
      const path = [];
      const visited = new Set();
      let category = categories.get(String(item.categoryId));
      while (category && !visited.has(String(category.id))) {
        visited.add(String(category.id));
        path.unshift(category.name);
        category = categories.get(String(category.parentId));
      }
      return { ...item, label: [...path, item.name].join(" / ") + "（" + item.templateId + "）" };
    });
  } catch (error) {
    ElMessage.error(messageOf(error, "打印模板加载失败，请重试"));
  }
};
const selectedBarcode = ref("");
const recordsError = ref("");
const savedRule = ref("");
const selectedLevel = ref(BARCODE_LEVEL.BOX);
const form = ref({ version: null, barcodeType: "", applicationLevel: "", prefix: "", separator: "", fields: [] });
const preview = ref(null);
const previewLoading = ref(false);
const previewError = ref("");
const visibleFields = computed(() => form.value.fields.filter((item) => form.value.applicationLevel == BARCODE_LEVEL.BOX || item.field != BARCODE_FIELD.SERIAL_NO));
const editingDisabled = computed(() => loading.value || saving.value || !ready.value);
const isDirty = computed(() => ready.value && JSON.stringify(rulePayload()) != savedRule.value);
let applyingConfig = false;
let disposed = false;
let previewTimer;
let previewSequence = 0;
let recordsSequence = 0;

const fieldOption = (field) => fieldOptions.find((item) => item.field == field) || { name: field };
const isDate = (field) => fieldOption(field).date === true;
const fieldName = (field) => fieldOption(field).name;
const maxLength = (item) => {
  if (item.field == BARCODE_FIELD.SERIAL_NO) return 18;
  return isDate(item.field) ? (item.dateFormat || "yyyyMMdd").length : 128;
};
const messageOf = (error, fallback) => error?.response?.data?.message || error?.message || error?.msg || fallback;

// 二维码拼接完整字段，只有流水号保留补零位数；一维码按配置定长截取。
const rulePayload = () => ({
  version: form.value.version,
  printTemplateId: templateId.value || undefined,
  barcodeType: form.value.barcodeType,
  applicationLevel: form.value.applicationLevel,
  prefix: form.value.barcodeType == BARCODE_TYPE.CODE128 ? "" : form.value.prefix.trim(),
  separator: form.value.barcodeType == BARCODE_TYPE.CODE128 ? "" : form.value.separator,
  fields: form.value.fields.map((item) => ({
    field: item.field,
    enabled: item.enabled,
    length: form.value.barcodeType == BARCODE_TYPE.CODE128 || item.field == BARCODE_FIELD.SERIAL_NO ? item.length ?? null : null,
    dateFormat: isDate(item.field)
      ? (form.value.barcodeType == BARCODE_TYPE.CODE128 ? item.dateFormat || "yyyyMMdd" : "yyyyMMdd")
      : null
  }))
});

const validateRule = () => {
  const enabled = form.value.fields.filter((item) => item.enabled);
  if (form.value.applicationLevel == BARCODE_LEVEL.BOX && !enabled.some((item) => item.field == BARCODE_FIELD.SERIAL_NO)) return "盒条码规则必须启用流水号，确保每盒条码唯一";
  if (!enabled.length && !rulePayload().prefix) return "请填写固定前置或启用至少一个条码字段";
  for (const item of form.value.fields) {
    if (form.value.barcodeType == BARCODE_TYPE.QR_CODE && item.field != BARCODE_FIELD.SERIAL_NO) continue;
    if (item.length != null && (!Number.isInteger(item.length) || item.length < 1 || item.length > maxLength(item))) return fieldName(item.field) + "长度必须为1至" + maxLength(item);
    if (item.enabled && item.length == null) return "请设置" + fieldName(item.field) + "长度";
  }
  return "";
};

const clearPreview = () => {
  previewSequence++;
  clearTimeout(previewTimer);
  preview.value = null;
  previewLoading.value = false;
  previewError.value = "";
};

const previewProblem = () => {
  if (isDirty.value) return "规则已修改，请保存并启用后预览";
  if (!templateId.value) return "未配置入库标签模板，请联系管理员配置后刷新页面";
  if (!selectedBarcode.value) return "请选择条码";
  if (!ssoStore.ssoData?.data?.orgId) return "当前登录机构信息为空，无法预览";
  return "";
};

// 使用选择的真实条码查询模板数据集。
const handlePreview = async () => {
  if (disposed || editingDisabled.value) return;
  clearPreview();
  previewError.value = previewProblem();
  if (previewError.value) return;
  const sequence = previewSequence;
  const selected = JSON.parse(selectedBarcode.value);
  const barcode = selected.barcode;
  const printTemplateId = templateId.value;
  const orgId = ssoStore.ssoData.data.orgId;
  previewLoading.value = true;
  try {
    const printConfig = await getPrintConfigApi();
    if (disposed || sequence != previewSequence) return;
    if (!printConfig.serverUrl || !printConfig.token) throw new Error("未获取到打印平台配置，请重试");
    preview.value = { barcode, printTemplateId, printConfig, queryParams: { barcode, orgId, detailId: selected.detailId } };
  } catch (error) {
    if (!disposed && sequence == previewSequence) previewError.value = messageOf(error, "标签预览失败，请重试");
  } finally {
    if (sequence == previewSequence) previewLoading.value = false;
  }
};

// 条码接口返回完整数组，按 httpSelect 的分页协议提供选项。
const searchBarcodeRecords = async ({ keyword = "", page, page_size }) => {
  const sequence = ++recordsSequence;
  recordsError.value = "";
  try {
    const res = await queryBarcodeRecords({ applicationLevel: form.value.applicationLevel, barcodeType: form.value.barcodeType, keyword });
    const start = (page - 1) * page_size;
    const list = res.data.slice(start, start + page_size).map((record) => ({
      ...record,
      selection: JSON.stringify({ id: record.id, detailId: record.detailId, barcode: record.barcode }),
      label: '条码：' + record.barcode + '　商品编码：' + (record.productCode || '—') + '　批号：' + (record.batchNo || '—') + '　入库明细：' + (record.detailId || '历史记录')
    }));
    return { data: { list, total: res.data.length } };
  } catch (error) {
    if (!disposed && sequence == recordsSequence) {
      recordsError.value = messageOf(error, "条码查询失败，请重试");
    }
    return { data: { list: [], total: 0 } };
  }
};

const queuePreview = () => {
  if (disposed || applyingConfig || !ready.value) return;
  clearPreview();
  previewError.value = previewProblem();
  if (!previewError.value && !editingDisabled.value) previewTimer = setTimeout(handlePreview, 600);
};

const applyConfig = (data) => {
  if (data?.version == null || !Array.isArray(data.fields) || !Object.values(BARCODE_TYPE).includes(data.barcodeType) || !Object.values(BARCODE_LEVEL).includes(data.applicationLevel)) throw new Error("条码规则数据不完整，请刷新页面");
  applyingConfig = true;
  const fields = data.fields.map((item) => ({
    ...item,
    length: data.barcodeType == BARCODE_TYPE.CODE128 || item.field == BARCODE_FIELD.SERIAL_NO ? item.length ?? null : null,
    dateFormat: data.barcodeType == BARCODE_TYPE.CODE128 ? item.dateFormat || "yyyyMMdd" : "yyyyMMdd"
  }));
  fieldOptions.forEach((item) => {
    if (!fields.some((field) => field.field == item.field)) fields.push({ field: item.field, enabled: false, length: item.field == BARCODE_FIELD.SERIAL_NO ? item.length : null, dateFormat: "yyyyMMdd" });
  });
  form.value = { version: data.version, barcodeType: data.barcodeType, applicationLevel: data.applicationLevel, prefix: data.prefix || "", separator: data.separator ?? "", fields };
  templateId.value = data.printTemplateId || "";
  status.value = data.status;
  savedRule.value = JSON.stringify({ ...rulePayload(), prefix: (data.prefix || "").trim() });
  if (data.applicationLevel == BARCODE_LEVEL.BATCH) {
    const serialField = form.value.fields.find((item) => item.field == BARCODE_FIELD.SERIAL_NO);
    if (serialField) serialField.enabled = false;
  }
  ready.value = true;
  applyingConfig = false;
};

const loadConfig = async () => {
  if (loading.value || saving.value) return;
  loading.value = true;
  recordsSequence++;
  selectedBarcode.value = "";
  recordsError.value = "";
  ready.value = false;
  errorMessage.value = "";
  clearPreview();
  try {
    const res = await getBarcodeRuleConfig(selectedLevel.value);
    if (!disposed) applyConfig(res.data);
  } catch (error) {
    if (!disposed) errorMessage.value = messageOf(error, "条码规则加载失败，请重试");
  } finally {
    loading.value = false;
    queuePreview();
  }
};

const switchLevel = async (level) => {
  if (level == selectedLevel.value || loading.value || saving.value) return;
  if (isDirty.value) {
    try {
      await ElMessageBox.confirm("当前规则有未保存的修改，切换后将丢失，是否继续？", "切换应用层级", { type: "warning" });
    } catch {
      return;
    }
  }
  selectedLevel.value = level;
  await loadConfig();
};

const handleSave = async () => {
  if (editingDisabled.value) return;
  const error = validateRule();
  if (error) return ElMessage.warning(error);
  saving.value = true;
  errorMessage.value = "";
  clearPreview();
  try {
    const res = await saveAndEnableBarcodeRule(rulePayload());
    if (!disposed) {
      applyConfig(res.data);
      ElMessage.success("保存并启用成功");
    }
  } catch (error) {
    if (!disposed) errorMessage.value = messageOf(error, "保存失败，请重试；如规则已变更，请刷新页面");
  } finally {
    saving.value = false;
    queuePreview();
  }
};

const changeCodeType = () => {
  if (form.value.barcodeType != BARCODE_TYPE.CODE128) return;
  form.value.separator = "";
  form.value.fields.forEach((item) => {
    if (item.length == null) item.length = isDate(item.field) ? maxLength(item) : fieldOption(item.field).length;
  });
};

watch(form, queuePreview, { deep: true, flush: "sync" });
watch(selectedBarcode, queuePreview, { flush: "sync" });
watch(templateId, queuePreview, { flush: "sync" });
watch(() => [form.value.applicationLevel, form.value.barcodeType], () => {
  recordsSequence++;
  selectedBarcode.value = "";
  recordsError.value = "";
});
onMounted(() => { loadConfig(); loadTemplates(); });
onBeforeUnmount(() => {
  disposed = true;
  clearPreview();
});
</script>

<template>
  <div class="barcode-rules h-full flex flex-col bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="flex items-center gap-[12px]">
        <span class="text-[14px] font-bold text-[#303133]">入库条码规则设置</span>
        <el-tag v-if="ready" :type="status == 1 ? 'success' : 'info'" size="small">{{ status == 1 ? "当前规则已启用" : "尚未启用" }}</el-tag>
      </div>
      <div>
        <el-button type="primary" :loading="saving" :disabled="editingDisabled" @click="handleSave">保存并启用</el-button>
      </div>
    </div>
    <div v-loading="loading" class="flex-1 min-h-0 overflow-auto p-[16px]">
      <el-alert v-if="errorMessage" :title="errorMessage" type="error" show-icon :closable="false" class="mb-[16px]" />
      <div class="rules-layout">
        <section class="rules-config">
          <h3 class="section-title">生成规则配置</h3>
          <el-form :disabled="editingDisabled">
            <div class="field-label">应用层级</div>
            <div class="code-types" aria-label="选择要配置的应用层级">
              <el-button :type="selectedLevel == BARCODE_LEVEL.BOX ? 'primary' : 'default'" :disabled="loading || saving" @click="switchLevel(BARCODE_LEVEL.BOX)">盒级条码配置</el-button>
              <el-button :type="selectedLevel == BARCODE_LEVEL.BATCH ? 'primary' : 'default'" :disabled="loading || saving" @click="switchLevel(BARCODE_LEVEL.BATCH)">批级条码配置</el-button>
            </div>
            <div class="field-label">打印模板</div>
            <div class="template-select">
              <el-select v-model="templateId" filterable placeholder="请选择打印模板">
                <el-option v-if="templateId && !templateOptions.some((item) => item.templateId == templateId)" :label="'当前模板：' + templateId" :value="templateId" />
                <el-option v-for="item in templateOptions" :key="item.id" :label="item.label" :value="item.templateId" />
              </el-select>
            </div>
            <div class="field-label">选择条形码类型（二选一）</div>
            <el-radio-group v-model="form.barcodeType" class="code-types" aria-label="条形码类型" @change="changeCodeType">
              <el-radio :value="BARCODE_TYPE.QR_CODE" border>
                <span class="code-type-text"><span>二维码 (QR Code)</span><span>支持分隔符，信息容量大</span></span>
              </el-radio>
              <el-radio :value="BARCODE_TYPE.CODE128" border>
                <span class="code-type-text"><span>条形码（一维码）</span><span>容量较小，按配置长度拼接</span></span>
              </el-radio>
            </el-radio-group>
            <div class="fields-heading">
              <span class="font-bold">包含字段与拼接顺序</span>
              <div v-if="form.barcodeType == BARCODE_TYPE.QR_CODE" class="separator-select">
                <label for="reagent-rule-separator">分隔符</label>
                <el-select id="reagent-rule-separator" v-model="form.separator" aria-label="分隔符">
                  <el-option label="无分隔符" value="" />
                  <el-option label="竖线（|）" value="|" />
                  <el-option label="横杠（-）" value="-" />
                  <el-option label="分号（;）" value=";" />
                </el-select>
              </div>
            </div>
            <div v-if="form.barcodeType == BARCODE_TYPE.QR_CODE" class="qr-fields">
              <div class="qr-prefix">
                <label for="reagent-qr-prefix" class="font-bold shrink-0">固定前置（选填）</label>
                <el-input id="reagent-qr-prefix" v-model="form.prefix" maxlength="64" clearable />
              </div>
              <div class="field-options">
                <div v-for="item in visibleFields" :key="item.field" class="qr-field">
                  <el-checkbox v-model="item.enabled">
                    {{ fieldName(item.field) }}
                  </el-checkbox>
                </div>
              </div>
            </div>
            <div v-else class="qr-fields overflow-auto">
              <table class="barcode-fields">
                <thead>
                  <tr><th>启用</th><th>包含字段</th><th>定长长度</th></tr>
                </thead>
                <tbody>
                  <tr v-for="item in visibleFields" :key="item.field">
                    <td><el-checkbox v-model="item.enabled" :aria-label="'启用' + fieldName(item.field)" /></td>
                    <td>{{ fieldName(item.field) }}</td>
                    <td>
                      <el-input-number
                        v-model="item.length"
                        :disabled="!item.enabled"
                        :min="1"
                        :max="maxLength(item)"
                        :precision="0"
                        :controls="false"
                        :placeholder="form.barcodeType == BARCODE_TYPE.CODE128 || item.field == BARCODE_FIELD.SERIAL_NO ? '必填' : '不截取'"
                        :aria-label="fieldName(item.field) + '长度'"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </el-form>
        </section>
        <LabelPreview
          v-model:barcode="selectedBarcode"
          :records-key="form.applicationLevel + ':' + form.barcodeType + ':' + ready + ':' + isDirty"
          :http-fn="searchBarcodeRecords"
          :records-error="recordsError"
          :result="preview"
          :loading="previewLoading"
          :error="previewError"
          :selection-disabled="editingDisabled || isDirty"
          :disabled="editingDisabled || !templateId || isDirty"
          @refresh="handlePreview"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.barcode-rules { font-size: 14px; color: #303133; }
.rules-layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 16px; width: 100%; height: 100%; }
.rules-config { min-width: 0; padding: 16px; background: #fcfcfc; }
.section-title { margin: 0 0 36px; font-size: 16px; font-weight: 700; line-height: 24px; }
.field-label { display: block; margin-bottom: 12px; font-weight: 700; line-height: 20px; }
.template-select { display: flex; gap: 12px; margin-bottom: 28px; }
.template-select :deep(.el-select) { flex: 1; }
.code-types { display: flex; flex-wrap: nowrap; gap: 16px; margin-bottom: 28px; width: 100%; }
.code-types :deep(.el-radio) { flex: 1; min-width: 0; height: 72px; margin-right: 0; padding: 12px; border-radius: 8px; }
.code-types :deep(.el-radio__label) { min-width: 0; padding-left: 8px; color: #303133; }
.code-type-text { display: flex; flex-direction: column; gap: 6px; font-size: 14px; line-height: 20px; white-space: normal; }
.fields-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.separator-select { display: flex; align-items: center; gap: 8px; }
.separator-select label { white-space: nowrap; }
.separator-select :deep(.el-select) { width: 150px; }
.barcode-fields { width: 100%; border-collapse: collapse; table-layout: fixed; text-align: center; }
.barcode-fields th, .barcode-fields td { height: 44px; padding: 8px; border: 1px solid #e5e6eb; }
.barcode-fields th { background: #f2f2f2; font-weight: 400; }
.barcode-fields th:first-child { width: 60px; }
.barcode-fields :deep(.el-input-number), .barcode-fields :deep(.el-select) { width: 100%; }
.qr-fields { padding: 16px; background: #f2f2f2; }
.qr-prefix { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.qr-prefix :deep(.el-input) { max-width: 240px; }
.field-options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; }
.qr-field { display: flex; align-items: center; gap: 4px; min-width: 0; flex-wrap: wrap; }
.qr-field :deep(.el-checkbox) { margin-right: 0; }
.qr-field :deep(.el-checkbox__label) { white-space: normal; overflow-wrap: anywhere; }
</style>
