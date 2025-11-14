<template>
  <div class="flex mbgl-yzcs gap-[12px]">
    <el-scrollbar>
      <div class="left w-[240px] h-full pr-3 flex-shrink-0 flex flex-col gap-[8px]">
        <TitleShaw title="配置" class="" />
        <div>
          <TitleShaw2 title="阈值参数" @add="handleAddFzcs()"></TitleShaw2>
          <div class="flex flex-col gap-3">
            <el-tree
              :data="formData.thresholdParam"
              :draggable="true"
              :allow-drag="
                (node) => {
                  if (node.level == 1) return true;
                  return false;
                }
              "
              :allow-drop="
                (draggingNode, dropNode, type) => {
                  if (type == 'inner') return false;
                  return true;
                }
              "
            >
              <template #default="{ node, data: obj }">
                <div v-show="node.level == 1" class="flex gap-2 items-center w-full" @click.stop>
                  <el-input v-model="obj.label" class="flex-1 w-full" placeholder="请输入阈值名称" />
                  <el-icon
                    @click="
                      () => {
                        const index = formData.thresholdParam.indexOf(obj);
                        if (index !== -1) formData.thresholdParam.splice(index, 1);
                      }
                    "
                  >
                    <Delete />
                  </el-icon>
                </div>

                <div v-show="node.level == 2" class="overflow-hidden">
                  <PropComponent ref="formRef" :formData="obj" :formConfig="formConfig"></PropComponent>
                </div>
              </template>
            </el-tree>
          </div>
        </div>

        <TitleShaw title="输出设置" />

        <TitleShaw2
          title="违规内容"
          @add="
            () => {
              formData.violationContent.push({ itemName: '' });
              formData.violationContent = formData.violationContent.map((item, index) => ({ ...item, itemCode: '' }));
            }
          "
        ></TitleShaw2>

        <div class="flex flex-col">
          <DraggableList v-model="formData.violationContent">
            <template #item="{ item: obj, index }">
              <div class="flex gap-2 items-center" @click.stop>
                <div>{{ `{${index}\}` }}</div>
                <el-input v-model="obj.itemName" class="flex-1 w-full" placeholder="请输入参数名称"></el-input>

                <el-icon
                  class="cursor-pointer"
                  v-if="formData.violationContent.length > 1"
                  @click="
                    () => {
                      if (formData.violationContent.length > 1) {
                        formData.violationContent.splice(index, 1);
                      }
                    }
                  "
                >
                  <Delete />
                </el-icon>
              </div>
            </template>
          </DraggableList>
        </div>

        <TitleShaw2
          title="违规金额"
          @add="
            () => {
              formData.violationAmount.push({ itemName: '' });
              formData.violationAmount = formData.violationAmount.map((item, index) => ({ ...item, itemCode: '' }));
            }
          "
        ></TitleShaw2>

        <div class="flex flex-col">
          <DraggableList v-model="formData.violationAmount">
            <template #item="{ item: obj, index }">
              <div class="flex gap-2 items-center" @click.stop>
                <div>{{ `{${index}\}` }}</div>
                <el-input v-model="obj.itemName" class="flex-1 w-full" placeholder="请输入参数名称"></el-input>

                <el-icon
                  class="cursor-pointer"
                  v-if="formData.violationAmount.length > 1"
                  @click="
                    () => {
                      if (formData.violationAmount.length > 1) {
                        formData.violationAmount.splice(index, 1);
                      }
                    }
                  "
                >
                  <Delete />
                </el-icon>
              </div>
            </template>
          </DraggableList>
        </div>
      </div>
    </el-scrollbar>
    <div class="right flex-1 flex flex-col flex-shrink-0">
      <el-scrollbar class="flex-1">
        <h3 class="text-1 mb-3">预览</h3>
        <el-form :model="allData">
          <TitleShaw title="阈值参数" class="mb-[12px]" />
          <div class="overflow-hidden">
            <CustomForm :form-data="allData" :form-config="formConfigExample" label-width="auto" :gutter="20" disabled></CustomForm>
          </div>
          <TitleShaw title="输出设置" class="mb-[12px]" />
          <el-form-item label="违规内容" prop="illegalContent" required label-position="top">
            <el-input v-model="allData.illegalContent" disabled type="textarea" :rows="3" placeholder="请输入文本+参数；例如：{0}{1}，请注意核查" />
          </el-form-item>
          <el-row class="mb-[20px]">
            <div class="item-box">
              <div v-for="(item, index) in formData.violationContent" :key="item.value" class="item-card">
                { {{ index }} }
                <span class="ml-[4px]">{{ item.itemName }}</span>
              </div>
            </div>
          </el-row>
          <el-form-item label="违规金额" prop="illegalAmount" required label-position="top">
            <el-input v-model="allData.illegalAmount" disabled type="textarea" :rows="3" placeholder="请输入违规金额公式，例如：{0}；或例如{0}+{1}" />
          </el-form-item>
          <el-row>
            <div class="item-box">
              <div v-for="(item, index) in formData.violationAmount" :key="item.value" class="item-card">
                { {{ index + 1 }} }
                <span class="ml-[4px]">{{ item.itemName }}</span>
              </div>
            </div>
          </el-row>
        </el-form>
      </el-scrollbar>
      <view class="p-[20px] flex justify-center items-start w-full flex-shrink-0">
        <slot></slot>
      </view>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import TitleShaw from "./TitleShaw.vue";
import TitleShaw2 from "./TitleShaw2.vue";
import { ElMessage } from "element-plus";

const allData = defineModel("allData");

import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import DraggableList from "@/views/gzgl/mbgl/components/DraggableList.vue";
import PropComponent from "@/views/gzgl/mbgl/components/propComponent.vue";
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

const formData = defineModel("formData");

const formRef = ref();
const save = () => {
  return new Promise((resolve) => {
    console.log(formRef.value);
    formRef.value.validate((valid, invalidFields) => {
      if (valid) {
        resolve(true);
      } else {
        ElMessage.error("请填写必填项");
        resolve(false);
      }
    });
  });
};

const handleAddFzcs = () => {
  formData.value.thresholdParam.push({
    label: "",
    children: [
      {
        code: "",
        fieldType: "text",
        maxLength: "",
        isRequired: "",
        defaultValue: "",
        description: "",
        strategy: ""
      }
    ]
  });
};

const formConfig = computed(() => [
  {
    label: "编码",
    prop: "code",
    type: "input",
    span: 24,
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: (form, item) => {
      return {
        placeholder: "请输入",
        disabled: props.openType != "copy" && form?.disabledKeys?.includes(item.prop)
      };
    },
    events: {}
  },
  {
    label: "类型",
    prop: "fieldType",
    type: "slot",
    span: 24,
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    events: {},
    attrs: (form, item) => {
      return {
        placeholder: "请选择",
        disabled: props.openType != "copy" && form?.disabledKeys?.includes(item.prop)
      };
    },
    options: props.dictsData.fieldType?.map((item) => ({
      label: item.value,
      value: item.key
    }))
  },
  {
    label: "长度",
    prop: "maxLength",
    type: "input",
    span: 24,
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: (form, item) => {
      return {
        placeholder: "请输入",
        disabled: props.openType != "copy" && form?.disabledKeys?.includes(item.prop)
      };
    },
    events: {}
  },
  {
    label: "必填",
    prop: "isRequired",
    type: "slot",
    span: 24,
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请选择",
      clearable: true
    },
    events: {},
    options: [
      {
        label: "是",
        value: true
      },
      {
        label: "否",
        value: false
      }
    ]
  },
  {
    label: "默认值",
    prop: "defaultValue",
    type: "slot",
    span: 24,
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请选择"
    },
    events: {}
  },
  {
    label: "说明",
    prop: "description",
    type: "input",
    span: 24,
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    label: "校验",
    prop: "strategy",
    type: "input",
    span: 24,
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  }
]);

const formConfigExample = computed(() => {
  return (
    formData.value.thresholdParam?.map((item) => {
      const label = item.label;
      const obj = item.children?.[0] || {};

      // 设置默认值
      allData.value[obj.code] = obj.defaultValue;

      return {
        label: label,
        prop: obj.code,
        type: typeToCom[obj.fieldType],
        placeholder: "请输入",
        span: 6,
        rules: [{ required: obj.isRequired, message: "请输入", trigger: "blur" }],
        attrs: {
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

<style lang="scss">
.mbgl-yzcs {
  .el-icon.el-collapse-item__arrow {
    order: -1;
  }

  .el-collapse-item__content {
    padding-bottom: 0;
  }

  .el-collapse,
  .el-collapse-item__header {
    border: none;
  }

  .el-collapse {
    overflow: hidden;
  }
  .el-tree {
    display: flex;
    flex-direction: column;
    background: #f9fafb;
    //gap: 8px;
  }
  .el-tree-node__content {
    height: auto;
    background-color: unset !important;
    align-items: start;
    margin-top: 8px !important;
  }
  .el-icon.el-tree-node__expand-icon {
    padding: 10px 6px;
  }
  .el-col {
    &:last-child {
      .el-form-item {
        margin-bottom: 0px;
      }
    }
    .el-form-item {
      margin-bottom: 8px;
    }
  }
  .el-form-item__error {
    display: none;
  }
}
.text-1 {
  color: #333;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  line-height: 22px; /* 157.143% */
  letter-spacing: 0.35px;
}
.left {
  border-right: 1px solid #dcdfe6;
  background: #f9fafb;
  padding: 12px 12px 0 12px;
}
.right {
  padding: 12px 20px 0px 0px;
}
</style>
