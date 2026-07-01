<template>
  <div class="flex items-center justify-center">
    <!-- alertLevel 控制异常/危急/警告图标 -->
    <el-tooltip v-if="row.alertLevel == '1' || row.alertLevel == '2'" content="异常" placement="top">
      <img :src="jgIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
    <el-tooltip v-else-if="row.alertLevel == '3' || row.alertLevel == '4'" content="危急" placement="top">
      <img :src="wjIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
    <el-tooltip v-else-if="row.alertLevel == '5' || row.alertLevel == '6'" content="警告" placement="top">
      <img :src="yzjgIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
    <!-- 下面三组标识允许与 alertLevel 图标并存 -->
    <el-tooltip v-if="row.isCriticalSent == 2" content="发送失败" placement="top">
      <img :src="fbsbIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
    <el-tooltip v-if="row.isCriticalSent == 1" content="发送成功" placement="top">
      <img :src="fbcgIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
    <el-tooltip v-if="row.isPositive == 1" content="阳性" placement="top">
      <img :src="yangIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
    <el-tooltip v-if="row.isPositive == 0" content="阴性" placement="top">
      <img :src="yinIcon" class="w-4 h-4" alt="" />
    </el-tooltip>
  </div>
</template>

<script setup>
import jgIcon from "@/assets/image/ybcl_view/icons/异常.svg";
import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
import yzjgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
import fbcgIcon from "@/assets/image/ybcl_view/icons/发送成功.svg";
import fbsbIcon from "@/assets/image/ybcl_view/icons/发送失败.svg";
import yangIcon from "@/assets/image/ybcl_view/icons/阳.svg";
import yinIcon from "@/assets/image/ybcl_view/icons/阴.svg";

defineProps({
  row: {
    type: Object,
    default: () => ({})
  }
});
</script>
