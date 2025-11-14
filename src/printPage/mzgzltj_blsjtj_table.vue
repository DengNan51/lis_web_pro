<!--
 * @Description: 不良事件统计打印模板
 * @version: 版本
 * @Author: luokun
 * @Date: 2024-07-19 10:25:57
 * @LastEditTime: 2024-07-19 10:26:28
-->
<script setup>
import dayjs from "dayjs";
import { ref, onMounted, toRefs } from "vue";

let props = defineProps({
  printData: Array || [],
});
var { printData } = toRefs(props);
let printTemplate = ref(null);
const emit = defineEmits(["isover"]);
onMounted(() => {
  emit("isover", printTemplate.value);
  console.log("打印数据", JSON.parse(JSON.stringify(props.printData)));
});
</script>

<template>
  <!-- 打印时强制分页 -->
  <!-- class="footer_print" -->
  <div ref="printTemplate">
    <div
      class="ui-flex-column ui-boxsizing ui-pdl-16 ui-pdr-16"
      style="width: 1123px; font-size: 12px"
    >
      <div class="ui-font-center ui-size-20 ui-mgt-12 ui-mgb-12">麻醉不良统计</div>
      <table
        border="1"
        align="center"
        style="
          width: 100%;
          border-collapse: collapse;
          border: 1px solid #000;
          font-size: 12px;
        "
      >
        <thead>
          <tr>
            <th>序号</th>
            <th>日期</th>
            <th>患者姓名</th>
            <th>性别</th>
            <th>年龄</th>
            <th>科室</th>
            <th>床号</th>
            <th>住院号</th>
            <th>手术间</th>
            <th>诊断</th>
            <th>手术名称</th>
            <th>麻醉方式</th>
            <th>麻醉医生</th>
            <th>接班医生</th>
            <th>不良事件经过</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in printData" :key="index">
            <td class="ui-font-center">{{ index + 1 }}</td>
            <td class="ui-font-center">{{ dayjs(item.created_at).format('YYYY-MM-DD HH:mm:ss') }}</td>
            <td class="ui-font-center">{{ item.name }}</td>
            <td class="ui-font-center"> {{ item.sex === 0 ? "女" : item.sex === 1 ? "男" : null }}</td>
             <!-- 我在这里修改了age -->
            <td class="ui-font-center">{{ item.age_str }}</td>
            <!-- <td class="ui-font-center">{{ item.age }}</td> -->
            <td class="ui-font-center">{{ item.department_name }}</td>
            <td class="ui-font-center">{{ item.bed_number }}</td>
            <td class="ui-font-center">{{ item.diagnostic_number }}</td>
            <td class="ui-font-center">{{ item.surgery_room }}</td>
            <td class="ui-font-center">{{ item.final_diagnosis }}</td>
            <td class="ui-font-center">{{ item.surgery_name }}</td>
            <td class="ui-font-center">{{ item.anesthesia_type }}</td>
            <td class="ui-font-center">{{ item.schedule_user_list_name }}</td>
            <td class="ui-font-center">{{ item.shifts_user_list_name }}</td>
            <td class="ui-font-center">{{ item.event_description }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style lang="scss" scoped></style>
