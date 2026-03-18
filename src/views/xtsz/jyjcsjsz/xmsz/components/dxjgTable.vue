<script setup>
const modelValue = defineModel();
const options = ["H", "HH", "L", "LL", "阳", "阴", "+", "-", "+-", "空"];
</script>

<template>
  <table class="no-gap-table">
    <tr>
      <td>高值H状态时</td>
      <td>将报告值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultH" placeholder="请输入"></el-input>
      </td>
      <td>状态转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultHOverride" placeholder="请选择">
          <el-option v-for="item in options" :key="item" :label="item" :value="item" />
        </el-select>
      </td>
    </tr>
    <tr>
      <td>低值L状态时</td>
      <td>将报告值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultL" placeholder="请输入"></el-input>
      </td>
      <td>状态转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultLOverride" placeholder="请选择">
          <el-option v-for="item in options" :key="item" :label="item" :value="item" />
        </el-select>
      </td>
    </tr>
    <tr>
      <td>异常高HH状态时</td>
      <td>将报告值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultHh" placeholder="请输入"></el-input>
      </td>
      <td>状态转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultHhOverride" placeholder="请选择">
          <el-option v-for="item in options" :key="item" :label="item" :value="item" />
        </el-select>
      </td>
    </tr>
    <tr>
      <td>异常低LL状态时</td>
      <td>将报告值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultLl" placeholder="请输入"></el-input>
      </td>
      <td>状态转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultLlOverride" placeholder="请选择">
          <el-option v-for="item in options" :key="item" :label="item" :value="item" />
        </el-select>
      </td>
    </tr>

    <tr>
      <td>异常高HHH状态时</td>
      <td>将报告值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultHhh" placeholder="请输入"></el-input>
      </td>
      <td>状态转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultHhhOverride" placeholder="请选择">
          <el-option v-for="item in options" :key="item" :label="item" :value="item" />
        </el-select>
      </td>
    </tr>
    <tr>
      <td>异常低LLL状态时</td>
      <td>将报告值转换为</td>
      <td>
        <el-input v-model="modelValue.qualitativeResultLll" placeholder="请输入"></el-input>
      </td>
      <td>状态转换为</td>
      <td>
        <el-select v-model="modelValue.qualitativeResultLllOverride" placeholder="请选择">
          <el-option v-for="item in options" :key="item" :label="item" :value="item" />
        </el-select>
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
  //border-left: 1px solid #e7e7e7;
  //border-bottom: 1px solid #e7e7e7;
  tr {
    display: flex;
  }

  td,
  th {
    border: 1px solid #e7e7e7;
    //border-top: 1px solid #e7e7e7;
    //border-right: 1px solid #e7e7e7;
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
