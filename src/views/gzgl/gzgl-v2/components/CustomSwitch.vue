<script setup>
import { ElMessageBox } from "element-plus";

const props = defineProps({
  httpRequest: {
    type: Function,
    default: () => {}
  },
  params: {
    type: Object,
    default: () => {}
  },
  activeValue: {
    type: String,
    default: "1"
  },
  inactiveValue: {
    type: String,
    default: "0"
  },
  content: {
    type: String,
    default: "确定要停用该项目吗？"
  }
});

const modelValue = defineModel();

const emits = defineEmits(["success"]);

const saveStatus = async () => {
  return new Promise(async (resolve) => {
    try {
      const res = await props.httpRequest({ ...props.params, status: modelValue.value == props.activeValue ? props.inactiveValue : props.activeValue });
      if (res.code == 0) {
        resolve(true);
        setTimeout(() => {
          emits("success");
        }, 200);
      }
    } catch (e) {
      resolve(false);
    }
  });
};

const beforeChange = async () => {
  return await new Promise(async (resolve) => {
    if (modelValue.value == props.activeValue) {
      ElMessageBox.confirm(props.content, "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      })
        .then(async () => {
          resolve(await saveStatus());
        })
        .catch(() => {
          resolve(false);
        });
      return;
    }
    resolve(await saveStatus());
  });
};
</script>

<template>
  <el-switch v-model="modelValue" v-bind="$attrs" :before-change="beforeChange" :activeValue="activeValue" :inactiveValue="inactiveValue"></el-switch>
</template>

<style scoped lang="scss"></style>
