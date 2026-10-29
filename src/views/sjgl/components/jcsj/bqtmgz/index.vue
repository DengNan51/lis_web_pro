<script setup>
import { ref } from "vue";
import LabelPreview from "./LabelPreview.vue";

// 静态配置沿用原型示例，暂不接入规则保存和条码生成。
const ruleName = ref("试剂入库");
const prefix = ref("XXXX");
const codeType = ref("qr");
const separator = ref("");
const fields = ref([
  { name: "商品编码", example: "SJ-SH-0001", enabled: false },
  { name: "批号", example: "23444", enabled: false },
  { name: "有效期", example: "20261227", enabled: false },
  { name: "入库时间", example: "20261027", enabled: false }
]);
const barcodeFields = ref([
  { name: "商品编码", length: "10", value: "SJ-SH-0001", enabled: false },
  { name: "批号", length: "6", value: "45345344", enabled: false },
  { name: "有效期", length: "6", value: "261027", enabled: false }
]);
</script>

<template>
  <div class="barcode-rules h-full flex flex-col bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <span class="text-[14px] font-bold text-[#303133]">入库条码规则设置</span>
      <el-button type="primary">保存并启用</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-auto p-[16px]">
      <div class="rules-layout">
        <section class="rules-config">
          <h3 class="section-title">生成规则配置</h3>
          <div class="rule-inputs">
            <div>
              <label class="field-label" for="reagent-rule-name">规则名称</label>
              <el-input id="reagent-rule-name" v-model="ruleName" />
            </div>
            <div>
              <label class="field-label" for="reagent-rule-prefix">固定前置（选填）</label>
              <el-input id="reagent-rule-prefix" v-model="prefix" />
            </div>
          </div>
          <div class="field-label">选择条形码类型（二选一）</div>
          <el-radio-group v-model="codeType" class="code-types" aria-label="条形码类型">
            <el-radio value="qr" border>
              <span class="code-type-text"><span>二维码 (QR Code)</span><span>支持分隔符，信息容量大</span></span>
            </el-radio>
            <el-radio value="barcode" border>
              <span class="code-type-text"><span>条形码（一维码）</span><span>容量小，需定长硬拼接</span></span>
            </el-radio>
          </el-radio-group>
          <div v-if="codeType == 'qr'" class="qr-fields">
            <div class="fields-heading">
              <span class="font-bold">包含字段与拼接顺序</span>
              <div class="separator-select">
                <label for="reagent-rule-separator">分隔符</label>
                <el-select id="reagent-rule-separator" v-model="separator" aria-label="分隔符">
                  <el-option label="无分隔符" value="" />
                  <el-option label="竖线（|）" value="|" />
                  <el-option label="横杠（-）" value="-" />
                  <el-option label="分号（;）" value=";" />
                </el-select>
              </div>
            </div>
            <div class="field-options">
              <el-checkbox v-for="field in fields" :key="field.name" v-model="field.enabled">{{ field.name }}({{ field.example }})</el-checkbox>
            </div>
          </div>
          <!-- 一维码按原型切换为定长字段表，实际拼接值仅作静态展示。 -->
          <table v-else class="barcode-fields">
            <thead>
              <tr><th>启用</th><th>包含字段</th><th>截取长度</th><th>实际拼接值</th></tr>
            </thead>
            <tbody>
              <tr v-for="field in barcodeFields" :key="field.name">
                <td><el-checkbox v-model="field.enabled" :aria-label="'启用' + field.name" /></td>
                <td>{{ field.name }}</td>
                <td><el-input v-model="field.length" :aria-label="field.name + '截取长度'" /></td>
                <td>{{ field.value }}</td>
              </tr>
            </tbody>
          </table>
        </section>
        <LabelPreview />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.barcode-rules { font-size: 14px; color: #303133; }
.rules-layout { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; min-width: 960px; min-height: 100%; }
.rules-config { padding: 16px; background: #fcfcfc; }
.section-title { margin: 0 0 36px; font-size: 16px; font-weight: 700; line-height: 24px; }
.rule-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-bottom: 28px; }
.field-label { display: block; margin-bottom: 12px; font-weight: 700; line-height: 20px; }
.code-types { display: flex; flex-wrap: nowrap; gap: 16px; margin-bottom: 28px; width: 100%; }
.code-types :deep(.el-radio) { flex: 1; min-width: 0; height: 72px; margin-right: 0; padding: 12px; border-radius: 8px; }
.code-types :deep(.el-radio__label) { min-width: 0; padding-left: 8px; color: #303133; }
.code-type-text { display: flex; flex-direction: column; gap: 6px; font-size: 14px; line-height: 20px; white-space: normal; }
.fields-heading { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 16px; }
.separator-select { display: flex; align-items: center; gap: 8px; }
.separator-select label { white-space: nowrap; }
.separator-select :deep(.el-select) { width: 150px; }
.field-options { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; padding: 12px 16px; background: #f2f2f2; }
.field-options :deep(.el-checkbox) { margin-right: 0; }
.field-options :deep(.el-checkbox__label) { color: #303133; }
.barcode-fields { width: 100%; border-collapse: collapse; table-layout: fixed; text-align: center; }
.barcode-fields th, .barcode-fields td { height: 44px; padding: 8px; border: 1px solid #e5e6eb; }
.barcode-fields th { background: #f2f2f2; font-weight: 400; }
.barcode-fields th:first-child { width: 60px; }
.barcode-fields th:last-child { width: 30%; }
.barcode-fields :deep(.el-input__inner) { text-align: center; }
</style>
