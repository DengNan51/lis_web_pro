<!--
 * @Author: fmr 2981759756@qq.com
 * @Date: 2025-06-05 09:41:22
 * @LastEditors: fmr 2981759756@qq.com
 * @LastEditTime: 2025-06-05 15:57:22
 * @FilePath: \miis_web\src\views\xtsz\jsqx\components\ywqx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="flex flex-col flex-1">
    <el-button
      type="primary"
      class="w-[80px] h-[35px]"
      @click="handleSaveSccredit"
      :disabled="selectRow?.tstatus == 2"
      >保存</el-button
    >
    <el-table
      :data="tableData"
      stripe
      style="width: 100%"
      height="100%"
      border
      class="mt-4"
      :span-method="arraySpanMethod"
    >
      <el-table-column type="index" label="序号" />
      <el-table-column prop="DICTIONARY" label="授权限制" />
      <el-table-column prop="LEAF" label="权限类别" />
      <el-table-column prop="LEAF" label="业务权限名称" />
      <el-table-column prop="LEAF" label="说明" />
      <el-table-column prop="LEAF" label="权限情况" >
        <!-- <template #default="scope">
          

        </template> -->
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { ref } from "vue";
const tableData = ref([]);
</script>

<style scoped></style>
