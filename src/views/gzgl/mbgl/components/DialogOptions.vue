<script setup>
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
import { computed, ref, toRef } from "vue";

const dialogVisible = ref();

let options = [];

const open = (obj) => {
  dialogVisible.value = true;
  options = toRef(obj, "options");
};

defineExpose({
  open
});
</script>

<template>
  <el-dialog v-model="dialogVisible" title="选项配置" width="800px">
    <div class="flex flex-col gap-2">
      <el-table :data="options">
        <el-table-column label="序号" width="40">
          <template #default="scope">
            {{ scope.$index + 1 }}
          </template>
        </el-table-column>
        <el-table-column label="编码">
          <template #default="scope">
            <el-input v-model="scope.row.value" />
          </template>
        </el-table-column>
        <el-table-column label="名称">
          <template #default="scope">
            <el-input v-model="scope.row.label" />
          </template>
        </el-table-column>
        <el-table-column label="说明">
          <template #default="scope">
            <el-input v-model="scope.row.description" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="40">
          <template #default="{ row }">
            <el-button
              link
              icon="Delete"
              @click="
                () => {
                  const index_1 = options.indexOf(row);
                  if (index_1 !== -1) options.splice(index_1, 1);
                }
              "
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-button
        type="primary"
        @click="
          () => {
            if (!Array.isArray(options)) options = [];
            options.push({ label: '', value: '', description: ''});
          }
        "
      >
        增加
      </el-button>
    </div>

    <template #footer>
      <div class="w-full flex justify-center">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="
          () => {
            dialogVisible = false;
          }
        "
        >
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
:deep(.el-table--enable-row-hover .el-table__body tr:hover > td.el-table__cell) {
  background: unset !important;
}
</style>
