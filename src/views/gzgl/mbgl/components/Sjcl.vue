<template>
  <div class="flex gap-[12px]">
    <el-scrollbar>
      <div class="left w-[240px] h-full flex-shrink-0 pr-3 flex flex-col gap-[8px]">
        <TitleShaw title="配置" />
        <TitleShaw2
          title="分析对象"
          @add="
            () => {
              formData.analysisTarget.push({
                targetCode: '',
                targetName: '',
                items: []
              });
            }
          "
        ></TitleShaw2>

        <div class="flex flex-col">
          <DraggableList v-model="formData.analysisTarget">
            <template #item="{ item, index }">
              <el-select
                v-model="item.targetCode"
                class="flex-1"
                @change="
                  (val) => {
                    Object.assign(
                      item,
                      dictsData.analysisTarget?.find((item_1) => item_1.targetCode == val)
                    );
                  }
                "
                placeholder="请选择分析对象"
              >
                <el-option v-for="item_2 in dictsData.analysisTarget" :key="item_2.targetCode" :value="item_2.targetCode" :label="item_2.targetName"></el-option>
              </el-select>

              <!-- 删除按钮 -->
              <el-icon
                class="cursor-pointer"
                v-if="formData.analysisTarget.length > 1"
                @click="
                  () => {
                    formData.analysisTarget.splice(index, 1);
                  }
                "
              >
                <Delete />
              </el-icon>
            </template>
          </DraggableList>
        </div>

        <TitleShaw title="分析维度" class="">
          <template #leftSlot>
            <span class="text-[red]">*</span>
          </template>
        </TitleShaw>

        <div class="fxwd">
          <div v-for="(i, index) in dictsData.analysisDimensions" :key="index">
            <!--维度-->
            <el-checkbox
              v-model="i.checked"
              :label="i.diagnosisTypeValue"
              :value="i"
              @change="
                () => {
                  i.dateSelection?.forEach((item) => (item.checked = i.checked));
                  i.visitDimension?.forEach((item) => (item.checked = i.checked));
                  i.detailDimension?.forEach((item) => (item.checked = i.checked));
                  handleChange();
                }
              "
            ></el-checkbox>

            <!--日、月 有二级选项-->
            <div class="ml-[22px]" v-if="i.diagnosisTypeCode != 'ONCE' && i.dateSelection?.length > 0">
              <div>日期选择：</div>
              <el-checkbox v-model="item.checked" v-for="(item, index) in i.dateSelection" :key="index" :value="item.key" @change="handleChange">
                {{ item.value }}
              </el-checkbox>
            </div>

            <div class="ml-[22px]" v-if="i.diagnosisTypeCode != 'ONCE' && i.visitDimension?.length > 0">
              <div>就诊维度：</div>
              <el-checkbox v-model="item.checked" v-for="(item, index) in i.visitDimension" :key="index" :value="item.key" @change="handleChange">
                {{ item.value }}
              </el-checkbox>
            </div>

            <div class="ml-[22px]" v-if="i.detailDimension?.length > 0">
              <div>明细维度：</div>
              <el-checkbox v-model="item.checked" v-for="(item, index) in i.detailDimension" :key="index" :value="item.key" @change="handleChange">
                {{ item.value }}
              </el-checkbox>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>
    <div class="flex-1 flex flex-col">
      <el-scrollbar class="flex-1 right">
        <h3 class="text-1 mb-3">预览</h3>
        <TitleShaw title="分析对象" class="mb-[12px]" />
        <!-- 医疗类别 -->
        <div class="group-box" v-for="target in formData.analysisTarget" :key="target.targetCode">
          <div class="group-title">
            {{ target.targetName }}
            <el-checkbox v-model="allChecked[target.targetCode]" disabled :indeterminate="isIndeterminate[target.targetCode]" @change="(val) => handleAllCheck(target.targetCode)">全选</el-checkbox>
          </div>
          <el-checkbox-group v-model="allData[`${target.targetCode}`]" disabled @change="(val) => handleGroupChange(`${target.targetCode}`)">
            <el-checkbox v-for="item in target.items" :key="item.key" :value="item.key">
              {{ item.value }}
            </el-checkbox>
          </el-checkbox-group>
        </div>

        <!-- 分析维度 -->
        <TitleShaw title="分析维度" class="mb-[12px]">
          <template #leftSlot>
            <span class="text-[red]">*</span>
          </template>
        </TitleShaw>

        <div v-for="(i, index) in analysisDimensions" :key="index" class="group-box">
          <div class="group-title">
            <el-radio-group v-model="allData.diagnosisTypeCode" disabled>
              <el-radio :value="i.diagnosisTypeCode">{{ i.diagnosisTypeValue }}</el-radio>
            </el-radio-group>
          </div>

          <div v-if="i.dateSelection?.length > 0" class="flex items-center">
            <span>日期选择：</span>
            <el-checkbox-group v-model="allData.diagnosisDateCode" disabled>
              <el-checkbox v-for="item in i.dateSelection" :key="item.key" :value="item.key">
                {{ item.value }}
              </el-checkbox>
            </el-checkbox-group>
          </div>

          <div v-if="i.visitDimension?.length > 0" class="flex items-center">
            <span>就诊维度：</span>
            <el-checkbox-group v-model="allData.diagnosisDimensionCode" disabled>
              <el-checkbox v-for="item in i.visitDimension" :key="item.key" :value="item.key">
                {{ item.value }}
              </el-checkbox>
            </el-checkbox-group>
          </div>

          <div v-if="i.detailDimension?.length > 0" class="flex items-center">
            <span>明细维度：</span>
            <el-checkbox-group v-model="allData.detailDimensionCode" disabled>
              <el-checkbox v-for="(item, index) in i.detailDimension" :key="item.key" :value="item.key">
                {{ item.value }}
              </el-checkbox>
            </el-checkbox-group>
          </div>
        </div>
      </el-scrollbar>
      <view class="p-[20px] flex justify-center items-start w-full flex-shrink-0">
        <slot></slot>
      </view>
    </div>
  </div>
</template>

<script setup>
import TitleShaw from "./TitleShaw.vue";
import { computed, onActivated, reactive, ref, watch } from "vue";
import DraggableList from "@/views/gzgl/mbgl/components/DraggableList.vue";
import _ from "lodash";
import TitleShaw2 from "@/views/gzgl/mbgl/components/TitleShaw2.vue";

const allData = defineModel("allData");
const emits = defineEmits(["nextStep", "prevStep"]);
const props = defineProps({
  dictsData: {
    type: Object,
    default: () => {
      return {};
    }
  }
});

// 动态生成全选状态对象
const allChecked = reactive({});
const isIndeterminate = reactive({});

// 监听 analysisTarget 变化，初始化全选状态
watch(
  () => props.dictsData.analysisTarget,
  (targets) => {
    if (targets) {
      targets.forEach((target) => {
        const key = target.targetCode;
        allChecked[key] = false;
        isIndeterminate[key] = false;
      });
    }
  },
  { immediate: true }
);

// 全选逻辑
const handleAllCheck = (type) => {
  const target = props.dictsData.analysisTarget.find((t) => t.targetCode === type);
  if (!target) return;

  if (allChecked[type]) {
    allData.value[`${type}`] = target.items.map((i) => i.key);
  } else {
    allData.value[`${type}`] = [];
  }
  isIndeterminate[type] = false;
};

// 监听分组变化，自动勾选/取消全选
watch(
  () => props.dictsData.analysisTarget,
  (targets) => {
    if (!targets) return;

    targets.forEach((target) => {
      const type = target.targetCode;
      watch(
        () => allData.value?.[`${type}`] || [],
        (val) => {
          const checkedCount = val.length;
          allChecked[type] = checkedCount === target.items.length;
          isIndeterminate[type] = checkedCount > 0 && checkedCount < target.items.length;
        },
        { immediate: true }
      );
    });
  },
  { immediate: true }
);

// 分组change事件
const handleGroupChange = (type) => {
  const baseType = type.replace("Code", "");
  const target = props.dictsData.analysisTarget.find((t) => t.targetCode === baseType);
  if (!target) return;

  const checkedCount = allData.value[type].length;
  allChecked[baseType] = checkedCount === target.items.length;
  isIndeterminate[baseType] = checkedCount > 0 && checkedCount < target.items.length;
};

const save = () => {
  return new Promise(resolve => {
    resolve(true);
  })
};

const formData = defineModel("formData");

const analysisDimensions = computed(() => {
  return props.dictsData.analysisDimensions
    ?.map((item) => {
      const obj = _.cloneDeep(item);
      obj.dateSelection = obj.dateSelection?.filter((item) => item.checked) || [];
      obj.visitDimension = obj.visitDimension?.filter((item) => item.checked) || [];
      obj.detailDimension = obj.detailDimension?.filter((item) => item.checked) || [];
      return obj;
    })
    ?.filter((item) => item.checked);
});

const handleChange = () => {
  formData.value.analysisDimensions = analysisDimensions.value;
};

onActivated(() => {
  // 收集所有选中值
  const arr = [];

  for (const item of formData.value.analysisDimensions) {
    const { diagnosisTypeValue } = item;
    arr.push(diagnosisTypeValue);

    // 统一处理三个子维度
    const subKeys = ["dateSelection", "visitDimension", "detailDimension"];
    for (const key of subKeys) {
      for (const sub of item[key] || []) {
        arr.push(`${diagnosisTypeValue}-${sub.value}`);
      }
    }
  }

  // 根据 arr 更新 checked 状态
  for (const item of props.dictsData?.analysisDimensions || []) {
    const { diagnosisTypeValue } = item;
    item.checked = arr.includes(diagnosisTypeValue);

    const subKeys = ["dateSelection", "visitDimension", "detailDimension"];
    for (const key of subKeys) {
      for (const sub of item[key] || []) {
        sub.checked = arr.includes(`${diagnosisTypeValue}-${sub.value}`);
      }
    }
  }
});

defineExpose({
  save,
  formData
});
</script>

<style scoped lang="scss">
.section-title {
  font-weight: bold;
  font-size: 16px;
  margin: 20px 0 10px 0;
  color: #222;
  background: #f7f9fc;
  padding: 4px 12px;
  border-radius: 4px;
}

.group-box {
  border: 1px solid #f0f0f0;
  border-radius: 8px;
  padding: 16px 16px 0 16px;
  margin-bottom: 18px;
}

.group-title {
  font-weight: 600;
  margin-bottom: 12px;
  display: inline-block;
  background: #f7f8fa;
  padding: 5px 8px;
  border-radius: 8px;
  font-size: 14px;

  .el-checkbox {
    margin-left: 20px;
  }
}

.el-checkbox-group {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
}

.mt-24 {
  margin-top: 24px;
}

/* 拖拽相关样式 */
.draggable-item {
  transition: all 0.2s ease;
  user-select: none;
}

.draggable-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.draggable-item:active {
  transform: scale(0.98);
}

/* 拖拽时的视觉反馈 */
.draggable-item[draggable="true"]:hover {
  cursor: move;
}

/* 拖拽手柄样式 */
.draggable-item .el-icon-rank {
  transition: color 0.2s ease;
}

.draggable-item:hover .el-icon-rank {
  color: #409eff;
}

/* 拖拽过程中的样式 */
.draggable-item.dragging {
  opacity: 0.5;
  transform: rotate(2deg);
}

/* 拖拽目标区域高亮 */
.draggable-item.drag-over {
  background-color: #f0f9ff;
  border-color: #3b82f6;
  transform: scale(1.02);
}
</style>

<style lang="scss" scoped>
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
.fxwd {
  .el-checkbox-group {
    flex-direction: column;
    gap: 0px;
    margin-bottom: 0 !important;
  }
}
</style>
