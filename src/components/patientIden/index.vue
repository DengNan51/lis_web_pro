<!--
 * @Description: 患者标识
 * @version: 版本
 * @Author: luokun
 * @Date: 2024-12-11 16:37:27
 * @LastEditTime: 2024-12-11 17:13:31
-->
<template>
  <span v-for="i in props.tags" :key="i" :class="{
      bg_te: i == '特',
      bg_bao: i == '保',
      bg_xin: i == '新',
      bg_jin: i == '径',
      bg_shu: i == '术',
      bg_min: i == '敏',

      bg_red: i == '危',
      bg_zhong: i == '重',
      bg_tj: i == '1' || i == 'Ⅰ',
      bg_yj: i == '2' || i == 'Ⅱ',
      bg_ej: i == '3' || i == 'Ⅲ',
      bg_sj: i == '4' || i == 'Ⅳ',
    }" class="spanItem">
    {{ obj[i]?obj[i]:i }}
  </span>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";

const obj = {
  1: 'S',
  'Ⅰ': 'S',

  2: 'Ⅰ',
  'Ⅱ': 'Ⅰ',

  3: 'Ⅱ',
  'Ⅲ': 'Ⅱ',

  4: 'Ⅲ',
  'Ⅳ': 'Ⅲ',
}

const props = defineProps({
  tags: { type: Array, default: [] },
});
</script>

<style lang="scss" scoped>
.spanItem {
  width: 24px !important;
  height: 24px !important;
  border-radius: 50%;
  font-size: 12px !important;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 2px;
}

.bg_zhong {
  background-color: #c45656;
  color: white;
}

.bg_te {
  background-color: #f6e6e6;
  color: #c65c5c;
}

.bg_bao {
  background-color: #d7e0fb;
  color: #3562ec;
}

.bg_xin {
  background-color: #d7e0fb;
  color: #3562ec;
}

.bg_jin {
  background-color: #d6f1f6;
  color: #5fa8b5;
}

.bg_shu {
  background-color: #eee4fe;
  color: #6f40ba;
}

.bg_min {
  background-color: #f6e6e6;
  color: #ca6969;
}

.bg_red {
  background-color: #f6e6e6;
  color: red;
}

//特级护理
.bg_tj {
  background-color: #c45656;
  color: #fff;
}
// 一级护理
.bg_yj {
  background-color: #b88230;
  color: #fff;
}
// 二级护理
.bg_ej {
  background-color: #3562ec;
  color: #fff;
}
// 三级护理
.bg_sj {
  background-color: #529b2e;
  color: #fff;
}
</style>
