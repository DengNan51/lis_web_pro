<script setup>
const modelValue = defineModel();
</script>

<template>
  <table class="no-gap-table">
    <tr>
      <td>高值H状态时</td>
      <td>将参考值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultH"></el-input>
      </td>
      <td>将参考值转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultHOverride"></el-select>
      </td>
    </tr>
    <tr>
      <td>低值L状态时</td>
      <td>将参考值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultL"></el-input>
      </td>
      <td>将参考值转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultLOverride"></el-select>
      </td>
    </tr>
    <tr>
      <td>异常高HH状态时</td>
      <td>将参考值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultHH"></el-input>
      </td>
      <td>将参考值转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultHHOverride"></el-select>
      </td>
    </tr>
    <tr>
      <td>异常低LL状态时</td>
      <td>将参考值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultLL"></el-input>
      </td>
      <td>将参考值转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultLLOverride"></el-select>
      </td>
    </tr>
  </table>
</template>

<style scoped lang="scss">
.no-gap-table {
  width: 100%;
  /* 必设：合并单元格边框，彻底取消间隔 */
  border-collapse: collapse;
  /* 兜底：明确设置间距为0 */
  border-spacing: 0;
  border: 1px solid #e7e7e7;
  tr {
    display: flex;
  }

  th {
    border: 1px solid #e7e7e7;
  }
  td {
    border: 1px solid #e7e7e7;
    text-align: center;
    flex: 1;
    overflow: hidden;
    display: flex;
    align-items: center;
    padding: 0 8px;
    height: 40px;
  }
}
</style>
