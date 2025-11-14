<template>
  <div class="flex-1 overflow-hidden flex flex-col gap-[8px]">
    <TitleShaw title="选择数据方式：录入数据" :style="{ width: '200px', fontWeight: 'bold' }" />
    <div class="flex-1 overflow-hidden flex gap-[16px]">
      <div class="flex-1 flex flex-col gap-[8px]">
        <el-form ref="formDataRef" :model="formData" label-width="auto" :rules="rules">
          <el-form-item label="json名称" prop="fileName">
            <div class="w-full flex">
              <el-input class="min-w-[100px] max-w-[300px] mr-auto" v-model="formData.fileName" placeholder="请输入" clearable />
              <el-button type="primary" @click="add()">保存为样例</el-button>
            </div>
          </el-form-item>
          <el-form-item label="录入json" prop="jsonContent">
            <div class="flex-1 input_box">
              <el-input class="w-full" :autosize="{ minRows: 29, maxRows: 29 }" type="textarea" placeholder="请输入" v-model="formData.jsonContent" clearable @input="inputChange" />
            </div>
          </el-form-item>
        </el-form>
      </div>

      <div class="flex-1 flex flex-col overflow-y-auto mb-[1px]">
        <el-table ref="tableRef" class="flex-1" border :data="tableList" :row-style="rowStyle" highlight-current-row @row-click="rowClick">
          <el-table-column prop="fileName" label="json名称" />
          <el-table-column label="操作" width="140px" align="center">
            <template #default="{ row }">
              <el-button link v-if="isXzBtnState(row)" size="small" type="danger" @click.stop="isXz(row, '取消选中')">取消选中</el-button>
              <el-button link v-if="!isXzBtnState(row)" size="small" type="primary" @click.stop="isXz(row, '选中')">选中</el-button>
              <el-button link v-if="!isXzBtnState(row)" size="small" @click.stop="del(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from "vue";
import { testImportJson, testData, testDelete } from "@/api/server/yqgl/csrw.js";
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { executeData, isEdit } from "@/views/yqgl/csrw/components/execute.js";

const rules = {
  fileName: [{ required: true, message: "不能为空", trigger: "blur" }],
  jsonContent: [{ required: true, message: "不能为空", trigger: "blur" }]
};
const FORMDATA = () => {
  return {
    id: null,
    fileName: null,
    jsonContent: null
  };
};
const formData = ref(FORMDATA());
const tableList = ref([]);
const formDataRef = ref();
const tableRef = ref();
const rowClick = (row) => {
  isEdit.value = false;
  if (formData.value.id === row.id) {
    formData.value = FORMDATA();
    tableRef.value.setCurrentRow(tableList.value.find((i) => i.id === formData.value.id) || null);
  } else {
    formData.value = FORMDATA();
    for (const key in FORMDATA()) {
      formData.value[key] = row[key];
    }
    executeData.jsonData = JSON.parse(formData.value.jsonContent);
    executeData.dataSourceName = formData.value.fileName;
    executeData.jsonId = formData.value.id;
    tableRef.value.setCurrentRow(tableList.value.find((i) => i.id === formData.value.id) || null);
  }
  formDataRef.value.resetFields();
};

// 是否选中
const isXzBtnState = (row) => {
  if (!row) return false;
  return row.id === formData.value.id;
};
const rowStyle = ({ row }) => {
  if (row.isXz) {
    return { backgroundColor: "#dfe4f7" };
  }
};

const getList = async () => {
  try {
    let res = await testData({ dataSource: 1 });
    if (res.code === 0) {
      tableList.value = res.data;
    }
  } catch (error) {
    console.error(error);
  }
};

const add = async () => {
  formDataRef.value.validate(async (valid, fields) => {
    if (valid) {
      let obj = JSON.parse(JSON.stringify(formData.value));
      try {
        if (obj.jsonContent) {
          obj.jsonContent = JSON.stringify(JSON.parse(obj.jsonContent)) || null;
        }
      } catch (error) {
        console.error(error);
        ElMessage.warning("请输入正确的数据格式");
        return;
      }
      try {
        let res = await testImportJson(obj);
        if (res.code === 0) {
          // ElMessage.success(res.data || "成功");
          ElMessage.success("保存成功");
          formDataRef.value.resetFields();
          formData.value = FORMDATA();
          getList();
        }
      } catch (error) {
        console.error(error);
      }
    } else {
      console.error(fields);
    }
  });
};
const del = (row) => {
  ElMessageBox.confirm("是否确认删除?", "注意", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  })
    .then(async () => {
      try {
        let res = await testDelete([row.id]);
        if (res.code === 0) {
          getList();
          ElMessage.success("删除成功");
        }
      } catch (error) {
        console.error(error);
      }
    })
    .catch(() => {
      ElMessage.info("取消操作");
    });
};
const isXz = (row, type) => {
  isEdit.value = false;
  if (type === "选中") {
    formDataRef.value.resetFields();
    formData.value = FORMDATA();
    for (const key in FORMDATA()) {
      formData.value[key] = row[key];
    }
    executeData.jsonData = JSON.parse(formData.value.jsonContent);
    executeData.dataSourceName = formData.value.fileName;
    executeData.jsonId = formData.value.id;
    tableRef.value.setCurrentRow(tableList.value.find((i) => i.id === formData.value.id) || null, true);
    return;
  }
  formDataRef.value.resetFields();
  formData.value = FORMDATA();
  executeData.jsonData = [];
  executeData.dataSourceName = null;
  executeData.jsonId = null;
  tableRef.value.setCurrentRow(tableList.value.find((i) => i.id === formData.value.id) || null);
};

const inputChange = (val) => {
  if (isEdit.value === false) {
    isEdit.value = true;
  }
};

onMounted(async () => {
  await getList();
  // 若有数据，则视为复制操作 则回显数据
  if (executeData.jsonData.length !== 0) {
    formData.value.fileName = executeData.dataSourceName || null;
    formData.value.id = executeData.jsonId || null;
    formData.value.jsonContent = executeData.jsonData[0] ? JSON.stringify(executeData.jsonData[0]) : null;
    tableRef.value.setCurrentRow(tableList.value.find((i) => i.id === formData.value.id) || null, true);
  }
});
</script>

<style lang="scss" scoped>
.input_box {
  // border: 1px solid var(--el-input-border-color, var(--el-border-color));
  border-radius: 4px;
  overflow: hidden;
}
</style>
