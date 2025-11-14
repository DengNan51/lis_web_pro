<template>
  <div class="flex-1 overflow-hidden flex flex-col items-center gap-[8px]">
    <div class="flex-1 overflow-hidden flex flex-col gap-[12px] min-w-[280px]">
      <TitleShaw title="选择数据方式：导入数据" :style="{ width: '200px', fontWeight: 'bold' }" />
      <div class="flex items-center">
        <el-text>第一步：</el-text>
        <el-button link type="primary" @click="xzmb()">下载模板</el-button>
      </div>
      <div class="flex items-center">
        <el-text>第二步：编辑模板内容</el-text>
      </div>
      <div class="flex items-center upload">
        <el-text>第三步：</el-text>
        <el-upload ref="upload" :auto-upload="false" :multiple="true" v-model:file-list="fileList" accept=".xls, .xlsx" :before-remove="beforeRemove">
          <!-- :on-exceed="handleExceed" -->
          <template #trigger>
            <el-button type="primary">上传</el-button>
          </template>
        </el-upload>
      </div>
      <el-checkbox class="mt-[20px]" label="保存当前数据" v-model="checkbox" />
    </div>
  </div>
</template>

<script setup>
import { ElMessage, ElMessageBox } from "element-plus";
import { onMounted, reactive, ref } from "vue";
import { testExportExcel, testImportExcel, testData, testSaveExcel } from "@/api/server/yqgl/csrw.js";
import { genFileId } from "element-plus";
import { executeData } from "@/views/yqgl/csrw/components/execute.js";
import TitleShaw from "@/views/gzgl/gzgl/components/TitleShaw.vue";

const upload = ref();
const fileList = ref([]);
const checkbox = ref(false);

// 删除前提示
const beforeRemove = (uploadFile, uploadFiles) => {
  return ElMessageBox.confirm(`是否确认删除 ${uploadFile.name}?`, "请确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).then(
    () => true,
    () => false
  );
};
// 下载模板
const xzmb = async () => {
  try {
    await testExportExcel({}, "测试任务-导出数据模板");
    ElMessage.success("下载成功！");
  } catch (error) {
    console.error(error);
  }
};

// 开始上传
const scSeavFun = async () => {
  let formDatas = [];
  fileList.value.forEach((item) => {
    formDatas.push(item.raw || item);
  });
  try {
    // 开始上传
    let res = await testImportExcel({ files: formDatas });
    if (res.code === 0) {
      executeData.excelIds = res.data;
      !checkbox.value ? ElMessage.success("上传数据成功") : null;
      // 勾选了保存当前数据
      if (checkbox.value) {
        let res1 = await testSaveExcel(executeData.excelIds); //开始保存上传数据
        if (res1.code === 0) {
          ElMessage.success("上传数据并保存成功!");
        }
      }
    }
  } catch (err) {
    console.error(err);
  }
};

// 解析二进制为file
const jxFile = (data) => {
  // 你的Base64编码数据
  let base64Data = data.fileContent;
  if (!base64Data) return;
  // 清除 Base64 字符串中的非法字符
  const cleanedBase64Data = base64Data.replace(/[^A-Za-z0-9\+\/\=]/g, "");
  // 使用 atob 解码 Base64 数据
  const binaryData = atob(cleanedBase64Data);
  // 将二进制数据转为 Uint8Array
  const uint8Array = new Uint8Array(binaryData.length);
  for (let i = 0; i < binaryData.length; i++) {
    uint8Array[i] = binaryData.charCodeAt(i);
  }
  // 创建 Blob 对象，并指定 MIME 类型为 .xlsx 文件
  const blob = new Blob([uint8Array], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  // 创建 File 对象
  const file = new File([blob], data.fileName, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  // 输出 File 对象
  // console.log("file", file);
  return file

  // // 你可以使用以下代码触发下载链接 (如果需要保存文件)
  // const downloadLink = document.createElement("a");
  // downloadLink.href = URL.createObjectURL(file);
  // downloadLink.download = data.fileName;
  // downloadLink.click();
};

// 查询导入file导入列表
async function testDataApi() {
  try {
    let res = await testData({
      dataSource: "2",
      dataSourceIds: executeData.excelIds.join(",")
    });
    if (res.code === 0) {
      fileList.value = res.data.map(item=>{
        return jxFile(item)
      })
      console.log(fileList.value);
      
    }
  } catch (error) {
    console.error(error);
  }
}

onMounted(() => {
  // 若有数据，则视为复制操作，对fuleList进行回显
  if (executeData.excelIds.length !== 0) {
    console.log("executeData.excelIds", executeData.excelIds);
    testDataApi()
  }
  window.$ob.on("scSeavFun", scSeavFun);
});
</script>

<style lang="scss" scoped>
.upload {
  :deep(.el-text) {
    // display: flex;
    // flex-direction: column;
    // justify-content: start;
    height: 100%;
  }
}
</style>
