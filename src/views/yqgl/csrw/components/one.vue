<template>
  <div class="flex flex-col gap-[8px]">
    <el-form label-width="auto" label-position="top">
      <el-row>
        <el-col :span="11">
          <el-form-item label="任务名称">
            <el-input clearable placeholder="请输入" v-model="executeData.taskName" />
          </el-form-item>
        </el-col>
        <el-col :span="11" :offset="2">
          <el-form-item label="说明">
            <el-input clearable placeholder="请输入" v-model="executeData.taskMemo" />
          </el-form-item>
        </el-col>
        <el-col :span="11">
          <el-form-item label="选择方式" prop="dataSource">
            <el-select clearable v-model="executeData.dataSource" @change="change">
              <el-option label="录入数据" value="1" />
              <el-option label="导入数据" value="2" />
              <el-option label="选择已有就诊" value="3" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div class="overflow-hidden flex-1 flex flex-col">
      <Lrsj v-if="executeData.dataSource === '1'" />
      <Drsj v-else-if="executeData.dataSource === '2'" />
      <Yyjz v-else-if="executeData.dataSource === '3'" />
      <h3 v-else class="font-bold">选择数据方式：</h3>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import Lrsj from "@/views/yqgl/csrw/xzsjComponents/lrsj.vue";
import Drsj from "@/views/yqgl/csrw/xzsjComponents/drsj.vue";
import Yyjz from "@/views/yqgl/csrw/xzsjComponents/yyjz.vue";
import { executeData } from "@/views/yqgl/csrw/components/execute.js";

const change = (val) => {
  switch (val) {
    case "1": //录入数据
      executeData.excelIds = [];
      executeData.mdtrtIds = [];
      break;
    case "2": //导入数据
      executeData.jsonData = [];
      executeData.mdtrtIds = [];
      break;
    case "3": //选择已诊断数据
      executeData.jsonData = [];
      executeData.excelIds = [];
      break;
  }
};
</script>

<style lang="" scoped></style>
