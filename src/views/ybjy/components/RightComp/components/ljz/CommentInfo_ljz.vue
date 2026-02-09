<template>
  <div class="comment-info bg-white border border-[#e5e6eb] rounded-md">
    <!-- Tabs切换 -->
    <el-tabs v-model="activeTab" class="comment-tabs">
      <!-- 细菌评语 Tab -->
      <el-tab-pane label="描述结果" name="bacteria">
        <div class="tab-content">
          <div class="mb-[12px]">
            <el-input v-model="commentData.bacteriaComment" type="textarea" :rows="3" placeholder="请输入..." maxlength="500" show-word-limit />
          </div>
          <!-- 操作人信息 -->
          <div class="text-xs text-gray-500 flex items-center felx gap-[12px]">
            <div>操作人:{{ commentData.operator || "迪丽热玛·迪力木拉提" }}</div>
            <div>操作时间:{{ commentData.operateTime || "2025.12.12 12:00:01" }}</div>
            <el-button size="small" type="primary" @click="handleSave" class="ml-auto">保存</el-button>
          </div>
        </div>
      </el-tab-pane>

      <!-- 审核意见 Tab -->
      <el-tab-pane label="审核意见" name="review">
        <div class="tab-content">
          <div class="mb-[12px]">
            <el-input v-model="commentData.reviewComment" type="textarea" :rows="3" placeholder="请输入..." maxlength="500" show-word-limit />
          </div>

          <!-- 操作人信息 -->
          <div class="text-xs text-gray-500 flex items-center felx gap-[12px]">
            <div>操作人:{{ commentData.operator || "迪丽热玛·迪力木拉提" }}</div>
            <div>操作时间:{{ commentData.operateTime || "2025.12.12 12:00:01" }}</div>
            <el-button size="small" type="primary" @click="handleSave" class="ml-auto">保存</el-button>
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import {
  ybjy_ty_ybjg_auditCommentGet, //描述结果/审核意见 查询
  ybjy_ty_ybjg_auditCommentSave //描述结果/审核意见 保存
} from "@/api/server/ybjy/ybjy_right_ljz";
const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  // 评论数据
  commentInfo: {
    type: Object,
    default: () => ({})
  }
});

const emit = defineEmits(["update:commentInfo", "save"]);

// 耐药表型选项
const resistanceOptions = ref([
  { label: "请选择", value: "" },
  { label: "敏感", value: "sensitive" },
  { label: "耐药", value: "resistant" },
  { label: "中度敏感", value: "intermediate" },
  { label: "未确定", value: "undetermined" }
]);

// 当前激活的 Tab
const activeTab = ref("bacteria");

// 评论数据
const commentData = reactive({
  bacteriaComment: "",
  reviewComment: "",
  resistanceType: "",
  operator: "迪丽热玛·迪力木拉提",
  operateTime: "2025.12.12 12:00:01"
});

// 监听props变化，更新本地数据
watch(
  () => props.commentInfo,
  (newVal) => {
    if (newVal) {
      Object.assign(commentData, newVal);
    }
  },
  { immediate: true, deep: true }
);

// 监听sampleData变化
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal?.sampleNo) {
      loadCommentData();
    }
  },
  { immediate: false }
);

// 监听本地数据变化，向外传递
watch(
  commentData,
  (newVal) => {
    emit("update:commentInfo", { ...newVal });
  },
  { deep: true }
);

/**
 * 加载描述结果/审核意见
 */
const loadCommentData = async () => {
  if (!props.sampleData?.sampleNo) {
    return;
  }

  try {
    const res = await ybjy_ty_ybjg_auditCommentGet({
      sampleId: props.sampleData.sampleNo
    });

    if (res.code === 200 && res.data) {
      // 描述结果对应 bacteriaComment
      commentData.bacteriaComment = res.data.descriptionResult || "";
      // 审核意见对应 reviewComment
      commentData.reviewComment = res.data.auditOpinion || "";
      // 更新操作人信息
      if (res.data.operator) {
        commentData.operator = res.data.operator;
      }
      if (res.data.operateTime) {
        commentData.operateTime = res.data.operateTime;
      }
    }
  } catch (error) {
    console.error("加载描述结果/审核意见失败:", error);
  }
};

// 保存评语
const handleSave = async () => {
  const currentComment = activeTab.value === "bacteria" ? commentData.bacteriaComment : commentData.reviewComment;

  if (!currentComment.trim()) {
    ElMessage.warning(`请输入${activeTab.value === "bacteria" ? "描述结果" : "审核意见"}`);
    return;
  }

  if (!props.sampleData?.sampleNo) {
    ElMessage.warning("样本信息不完整");
    return;
  }

  try {
    const saveData = {
      sampleNo: props.sampleData.sampleNo,
      descriptionResult: commentData.bacteriaComment,
      auditOpinion: commentData.reviewComment
    };

    const res = await ybjy_ty_ybjg_auditCommentSave(saveData);

    if (res.code === 200) {
      // 更新操作时间
      commentData.operateTime = new Date()
        .toLocaleString("zh-CN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        })
        .replace(/\//g, ".")
        .replace(",", "");

      emit("save", { ...commentData, activeTab: activeTab.value });
      ElMessage.success(`${activeTab.value === "bacteria" ? "描述结果" : "审核意见"}保存成功`);
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error(error?.message || "保存失败");
  }
};
onMounted(() => {
  loadCommentData();
});
</script>

<style scoped lang="scss">
.comment-info {
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
    background-color: #e5e6eb;
  }

  :deep(.el-tabs__item) {
    font-size: 14px;
    padding: 0 20px;
    height: 40px;
    line-height: 40px;
  }

  :deep(.el-tabs__content) {
    padding: 0;
  }

  .tab-content {
    padding: 8px 0;
  }

  :deep(.el-textarea__inner) {
    resize: none;
  }

  :deep(.el-input__count) {
    background: transparent;
    font-size: 12px;
  }
}
</style>
