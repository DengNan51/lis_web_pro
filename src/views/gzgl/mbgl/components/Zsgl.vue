<template>
  <div class="flex mbgl-zsgl gap-[12px]">
    <el-scrollbar>
      <div class="left h-full w-[240px] pr-3 flex-shrink-0 flex flex-col">
        <TitleShaw title="配置" class="" />
        <div class="flex flex-col gap-[8px]">
          <el-tree
            :data="formData.tables"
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
              <div v-if="node.level == 1" class="flex gap-[8px] items-start w-full" @click.stop>
                <div class="flex flex-col gap-[8px]">
                  <el-input v-model="obj.tableDescription" class="flex-1 w-full my-require" placeholder="表描述" />
                  <el-input v-model="obj.tableName" class="flex-1 w-full my-require" placeholder="表名" :disabled="props.openType != 'copy' && obj?.disabledKeys?.includes('tableName')" />
                </div>

                <div class="h-[32px] flex gap-[8px] items-center">
                  <other-action
                    :length="formData.tables?.length"
                    @add="handleAddTables()"
                    @copy=""
                    @del="
                      () => {
                        const index = formData.tables.indexOf(obj);
                        if (index !== -1) formData.tables.splice(index, 1);
                      }
                    "
                  ></other-action>
                </div>
              </div>

              <div v-if="node.level == 2" class="" @click.stop>
                <div class="flex gap-[8px] items-center">
                  <el-input v-model="obj.label" class="flex-1 w-full" placeholder="字段" />
                  <other-action
                    :length="node.parent.data.children?.length"
                    @add="handleAddColumn(node.parent.data.children)"
                    @copy="handleAddColumn(node.parent.data.children, obj)"
                    @del="
                      () => {
                        const index = node.parent.data.children.indexOf(obj);
                        if (index !== -1) node.parent.data.children.splice(index, 1);
                      }
                    "
                  ></other-action>
                </div>
              </div>

              <div v-if="node.level == 3" class="overflow-hidden">
                <PropComponent :form-data="obj" :form-config="formConfig"></PropComponent>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
    </el-scrollbar>
    <div class="right flex-1 overflow-hidden flex flex-col">
      <el-scrollbar class="flex-1">
        <h3 class="flex-shrink-0 text-1 mb-3">预览</h3>
        <div class="flex-1 overflow-hidden">
          <el-scrollbar>
            <div class="flex flex-col gap-3">
              <TableCommon v-for="(i, index) in templateData" :key="index" :disabled="true" :title="i.tableDescription" :columns="i.children"></TableCommon>
            </div>
          </el-scrollbar>
        </div>
      </el-scrollbar>
      <view class="p-[20px] flex justify-center items-start w-full flex-shrink-0">
        <slot></slot>
      </view>
    </div>
    <DialogOptions ref="dialogOptionsRef" @success=""></DialogOptions>
  </div>
</template>

<script setup>
import _ from "lodash";
import { ref, computed, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import TableCommon from "@/views/gzgl/gzgl-v2/components/TableCommon.vue";
import DialogOptions from "@/views/gzgl/mbgl/components/DialogOptions.vue";
import PropComponent from "@/views/gzgl/mbgl/components/propComponent.vue";
import { mbgl_addOrUpdate } from "@/api/gzgl/mbgl.js";
import TitleShaw from "@/views/gzgl/mbgl/components/TitleShaw.vue";
import OtherAction from "@/views/gzgl/mbgl/components/otherAction.vue";

const allData = defineModel("allData");
const emits = defineEmits(["handleSave", "refresh"]);
const props = defineProps({
  openType: {
    type: String,
    default: "" //新增、复制、编辑
  },
  dictsData: {
    type: Object,
    default: () => {}
  }
});
const formData = defineModel("formData");

const getFieldDetail = (data) => {
  return {
    ...data,
    items: data?.options?.map((item) => ({ itemName: item.label, itemCode: item.value, description: item.description })) || []
  };
};

// 本地数据结构转化位服务器数据结构
const localToService = (data) => {
  return {
    ...data,
    thresholdParam: data.thresholdParam?.map((item) => {
      const obj = _.cloneDeep(item);
      obj.fieldDetail = getFieldDetail(obj.children[0]);
      return obj;
    }),
    tables: data.tables?.map((item, index) => {
      const obj = _.cloneDeep(item);
      obj.sortOrder = index;
      obj.children = obj?.children?.map((item_1) => {
        const obj_1 = _.cloneDeep(item_1);
        obj_1.fieldDetail = getFieldDetail(obj_1.children[0]);
        return obj_1;
      });
      return obj;
    })
  };
};

const save = async () => {
  const res = await mbgl_addOrUpdate(localToService(formData.value));
  if (res.code == 0) {
    ElMessage.success("保存成功");
    emits("refresh");
  }
};

onMounted(() => {
  // 默认添加一条数据
  if (formData.value.tables?.length == 0) {
    handleAddTables();
  }
});

const dialogOptionsRef = ref();

const templateData = ref([]);

watch(
  () => formData.value.tables,
  _.debounce(() => {
    templateData.value = _.cloneDeep(formData.value.tables);
  }, 500),
  {
    deep: true,
    immediate: true
  }
);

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
    events: (form, item) => {
      return {};
    },
    attrs: (form, item) => {
      return {
        placeholder: "选择",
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
    label: "必填",
    prop: "isRequired",
    type: "slot",
    span: 24,
    rules: [{ required: false, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入",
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
      placeholder: "请输入"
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
    label: "唯一",
    prop: "isUnique",
    type: "select",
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

// 新增table
const handleAddTables = () => {
  formData.value.tables.push({
    tableDescription: "",
    tableName: "",
    children: [
      {
        label: "",
        children: [
          {
            code: "",
            fieldType: "text",
            maxLength: "",
            isRequired: "",
            defaultValue: "",
            description: "",
            isUnique: false,
            strategy: ""
          }
        ]
      }
    ]
  });
};

// 新增属性项
const handleAddColumn = (item, obj = {}) => {
  item.push({
    label: "",
    children: [
      {
        code: "",
        fieldType: "text",
        maxLength: "",
        isRequired: "",
        defaultValue: "",
        description: "",
        isUnique: false,
        strategy: ""
      }
    ],
    ...obj
  });
};

defineExpose({
  save
});
</script>
<style scoped lang="scss">
.my-require:before {
  color: var(--el-color-danger);
  content: "*";
  margin-right: 4px;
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

<style lang="scss">
.mbgl-zsgl {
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
</style>
