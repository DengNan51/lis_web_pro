<template>
  <div class="floating-dialog">
    <!-- <div class="dialog-header">
      <span>智能助手</span>
      <el-button type="text" :icon="Close" circle size="large" style="font-size: 20px;" @click="toggleCollapse" />
    </div> -->
    <div class="dialog-content">
      <!-- 标签页 -->
      <el-tabs v-model="activeTab" class="custom-tabs overflow-hidden">
        <el-tab-pane label="医保审核" name="insurance" style="height: 100%;overflow: hidden;">
          <InsuranceAudit :apiType='apiType'/>
        </el-tab-pane>

        <!-- <el-tab-pane label="病历" name="medicalRecord" style="height: 100%;overflow: hidden;">
          <div class="developing-content">
            <p>开发中...</p>
          </div>
        </el-tab-pane>

        <el-tab-pane label="质控" name="qualityControl" style="height: 100%;overflow: hidden;">
          <div class="developing-content">
            <p>开发中...</p>
          </div>
        </el-tab-pane>

        <el-tab-pane label="DRG|DIP" name="drg" style="height: 100%;overflow: hidden;">
          <div class="developing-content">
            <p>开发中...</p>
          </div>
        </el-tab-pane> -->
      </el-tabs>
    </div>
  </div>
  <div>
  </div>
</template>
<!-- 医保审核组件 -->
<script setup>
import { ref, onMounted, nextTick } from 'vue';
import { Close } from '@element-plus/icons-vue';
import InsuranceAudit from './InsuranceAudit.vue';

// 标签页相关
const activeTab = ref('insurance');
const apiType = ref('1')


//暴漏给父组件方法
defineExpose({
});

// 确保组件挂载后能够正确定位到右下角
onMounted(() => {
  function getUrlQuery(queryName) {
    var reg = new RegExp("(^|&)" + queryName + "=([^&]*)(&|$)");
    var r = window.location.search.substr(1).match(reg);
    if (r != null) return r[2];
    return null;
  }
  window.onload = function () {
    console.log("iframe页面的事件：window.onload");
    // console.log(getUrlQuery("id"), decodeURIComponent(getUrlQuery("name")));

    // apiType.value=  getUrlQuery("type")
  };
});
</script>

<style scoped lang="scss">
.floating-ball {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409EFF, #1e6ec7);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  z-index: 9999099999;
  cursor: pointer;
  user-select: none;
  transition: transform 0.2s ease;

  &:hover {
    transform: scale(1.1);
  }
}

.ball-text {
  font-size: 16px;
}

.floating-dialog {
  width: 100%;
  height: 100%;
  // border-radius: 16px;
  // border: 2px solid #FFF;
  background: linear-gradient(179deg, #E7EDFF 0.46%, rgba(231, 237, 255, 0.96) 5.63%, #F9FAFB 14.63%, #F2F5F8 99.35%);
  box-shadow: 0px 4px 20px 0px rgba(0, 0, 0, 0.16);
  z-index: 9999;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .dialog-header {
    height: 50px;
    // background: #F2F4F9;
    color: #333;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 15px;
    font-size: 16px;
    font-weight: bold;
    cursor: move;
    border-bottom: 1px solid #E4E7ED;
  }

  .dialog-content {
    flex: 1;
    padding: 10px 0;
    height: 600px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .custom-tabs {
    flex: 1;
    display: flex;
    flex-direction: column;

    :deep(.el-tabs__header) {
      margin: 0;
      // background-color: #F2F4F9;
      flex-shrink: 0;
    }

    :deep(.el-tabs__content) {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    :deep(.el-tab-pane) {
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    :deep(.el-tabs__nav) {
      width: 100%;
      display: flex;
    }

    :deep(.el-tabs__item) {
      flex: 1;
      text-align: center;
      font-size: 14px;
      height: 40px;
      line-height: 40px;
    }

    :deep(.el-tabs__active-bar) {
      background-color: #3562EC;
    }

    :deep(.el-tabs__item.is-active) {
      color: #3562EC;
    }
  }



  .developing-content {
    height: 300px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #909399;
    font-size: 16px;
    background-color: #F5F7FA;
  }
}
</style>