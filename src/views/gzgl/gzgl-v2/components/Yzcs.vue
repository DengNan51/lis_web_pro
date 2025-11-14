<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-03 13:54:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-30 16:21:18
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\Yzcs.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div>
    <el-form :model="allData" :rules="rules" ref="formRef">
      <TitleShaw title="阈值参数" class="mb-[12px]" />
      <div class="overflow-hidden">
        <CustomForm ref="formRefForm" :form-data="allData.thresholdParam" :form-config="formConfigExample" label-width="auto" :gutter="20"></CustomForm>
      </div>
      <!--<el-form-item label="排除自费" prop="excludeSelfPay" required>-->
      <!--  <el-radio-group v-model="allData.excludeSelfPay">-->
      <!--    <el-radio v-for="(item,index) in dictsData.excludeSelfPay" :key="index" :value="item.key">{{item.value}}</el-radio>-->
      <!--  </el-radio-group>-->
      <!--</el-form-item>-->
      <TitleShaw title="输出设置" class="mb-[12px]" />
      <el-form-item label="违规内容" prop="illegalContent" required label-position="top">
        <el-input v-model="allData.illegalContent" type="textarea" :rows="3" placeholder="请输入文本+参数；例如：{0}{1}，请注意核查" />
      </el-form-item>
      <el-row class="mb-[20px]">
        <div class="item-box">
          <div v-for="(item, index) in dictsData.violationContent" :key="item.value" class="item-card">
            { {{ item.itemCode }} }
            <span class="ml-[4px]">{{ item.itemName }}</span>
          </div>
          <!--<div v-for="item in options.violationItems" :key="item.value" class="item-card">-->
          <!--  { {{ item.value }} } <span class="ml-[4px]">{{ item.label }}</span>-->
          <!--</div>-->
        </div>
      </el-row>
      <el-form-item label="违规金额" prop="illegalAmount" required label-position="top">
        <el-input v-model="allData.illegalAmount" type="textarea" :rows="3" placeholder="请输入违规金额公式，例如：{0}；或例如{0}+{1}" />
      </el-form-item>
      <el-row>
        <div class="item-box">
          <div v-for="(item, index) in dictsData.violationAmount" :key="item.value" class="item-card">
            { {{ item.itemCode }} }
            <span class="ml-[4px]">{{ item.itemName }}</span>
          </div>
          <!--<div v-for="item in options.amountItems" :key="item.value" class="item-card">-->
          <!--  { {{ item.value }} } <span class="ml-[4px]">{{ item.label }}</span>-->
          <!--</div>-->
        </div>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import TitleShaw from "./TitleShaw.vue";
import _ from "lodash";
import { ElMessage } from "element-plus";
const allData = defineModel("allData");
const chooseTempData = defineModel("chooseTempData");
import {
  gzgl_zcgz //暂存
} from "@/api/gzgl/gzgl";
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import { typeToCom } from "@/views/gzgl/mbgl/components/index.js";
const emits = defineEmits(["nextStep", "prevStep"]);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {
      return {};
    }
  },
  openType: {
    type: String,
    default: ""
  }
});

const options = reactive({
  violationItems: [
    { value: "0", label: "项目名称" },
    { value: "1", label: "说明" }
  ],
  amountItems: [
    { value: "0", label: "明细.总费用" },
    { value: "1", label: "明细.符合范围金额" }
  ]
});
const rules = reactive({
  excludeSelfPay: [{ required: true, message: "请选择是否排除自费", trigger: "change" }],
  illegalContent: [{ required: true, message: "请输入违规内容", trigger: "blur" }],
  illegalAmount: [{ required: true, message: "请输入违规金额", trigger: "blur" }]
});
const formRef = ref();
const formRefForm = ref();
const save = async () => {
  const valid_1 = await new Promise((resolve) => {
    formRefForm.value.getRef().validate((valid) => resolve(valid))
  })
  if (!valid_1) {
    ElMessage.error("请填写必填项");
    return false;
  }

  const valid_2 = await new Promise(resolve => {
    formRef.value.validate((valid) => resolve(valid))
  })

  if (!valid_2) {
    ElMessage.error("请填写必填项");
    return false;
  }

  //处理analysisTarget
  let analysisTargetData = [];
  props.dictsData?.analysisTarget.forEach((item) => {
    analysisTargetData.push({
      targetCode: item.targetCode,
      targetName: item.targetName,
      //如果没有值则设置为空数组
      items:
        allData.value[item.targetCode]?.map((item2) => {
          return {
            key: item2,
            value: _.find(item.items, { key: item2 }).value
          };
        }) || []
    });
  });
  //如果是复制，点击暂存去掉ruleId入参
  if (props.openType === "copy" || props.openType === "add") {
    allData.value.ruleId = "";
    allData.value.chooseTempData = chooseTempData.value;
  }
  //暂存接口并返回id
  gzgl_zcgz({
    ...allData.value,
    analysisTarget: analysisTargetData
  }).then((res) => {
    allData.value.ruleId = res.data.ruleId;
    ElMessage.success("暂存成功");

    setTimeout(() => {
      emits("nextStep");
    }, 200);
  });
};

const formConfigExample = computed(() => {
  return (
    props.dictsData.thresholdParam?.map((item) => {
      const label = item.label;
      const obj = item.children?.[0] || {};

      // 设置默认值
      if (obj.defaultValue) {
        allData.value[obj.code] = obj.defaultValue;
      }

      return {
        label: label,
        prop: obj.code,
        type: typeToCom[obj.fieldType],
        span: 6,
        rules: [{ required: obj.isRequired, message: "请输入", trigger: "blur" }],
        attrs: {
          placeholder: typeToCom[obj.fieldType] == "input" ? "请输入" : "请选择",
          maxLength: obj.maxLength,
          class: "w-full"
        },
        events: {},
        options: obj.options
      };
    }) || []
  );
});

defineExpose({
  save
});
</script>

<style scoped lang="scss">
.item-box {
  width: 100%;
  border: 1px solid #f3f3f3;
  border-radius: 4px;

  .item-card {
    border-bottom: 1px solid #f3f3f3;
    padding: 8px 12px;
    font-size: 14px;
    color: #222;
  }

  //最后一个item-card不需要border-bottom
  .item-card:last-child {
    border-bottom: none;
  }
}
</style>
