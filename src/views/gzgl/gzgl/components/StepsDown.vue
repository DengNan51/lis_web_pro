<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-17 14:47:33
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-08-20 13:37:54
 * @FilePath: \miis_web\src\views\gzgl\gzgl\components\StepsDown.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup>
import { ref, onMounted } from 'vue'
import { gzgl_getLogDict } from '@/api/gzgl/gzgl.js'
import _ from "lodash"
const props = defineProps({
  data: {
    type: Array,
    default: () => []
  }
})
const dictConstData = ref({
  type: []
})
const getDictConstData = async () => {
  let res = await gzgl_getLogDict()
  dictConstData.value = res.data
}
const isMore3 = ref()
const showAllLogs = ref(false)
onMounted(() => {
  showAllLogs.value = props.data.length > 3
})
onMounted(() => {
  getDictConstData()
})
</script>

<template>
  <div class="steps-down">
    <div v-for="(item, index) in showAllLogs ? data.slice(0, 3) : data" :key="index" class="item-box">
      <div class="title">
        <div class="point"></div>
        <!-- <span>{{ _.find(dictConstData.type,{key:item.type}) }}</span> -->
        <span>{{ item.type }}</span>
      </div>
      <div class="content">
        <div class="line"></div>
        <div class="info">
          <span>{{ item.crteTime }}</span>
          <span>操作者：{{ item.crterName }}</span>
          <span>所属科室：{{ item.deptName }}</span>
        </div>
      </div>
    </div>


    <!-- 更多按钮 - 与日志条目对齐，在连接线延续上 -->
    <div v-if="props.data.length > 3" class="item-box more-btn-container">
      <div class="title">
        <div class="point"></div>
        <div class="log-more-btn text-[#3562ec] cursor-pointer" @click="showAllLogs=!showAllLogs">
          {{ showAllLogs ? "点击查看更多记录" : "收起" }}
        </div>
      </div>
    </div>



    <div v-if="data.length == 0">
      <el-empty description="暂无日志" />
    </div>

  </div>
</template>

<style scoped lang="scss">
.steps-down {
  width: 100%;
  padding: 12px;
  box-sizing: border-box;

  .item-box {
    .title {
      display: flex;
      align-items: center;
      padding-bottom: 4px;

      .point {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        margin-right: 12px;
        border: 2px solid #0052D9;
      }

      >span {
        font-size: 14px;
        color: #3562EC;
        font-weight: 600;
      }
    }

    .content {
      display: flex;

      .line {
        width: 2px;
        height: 36px;
        background: #DCDCDC;
        margin: 0 16px 0 2px;
      }

      .info {
        display: flex;

        >span {
          font-size: 12px;
          color: #666666;
          margin-right: 20px;
        }
      }
    }

     // 更多按钮容器特殊样式
  &.more-btn-container {
    .title {
      padding-bottom: 0;

      .point {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        margin-right: 12px;
        border: 2px solid #0052d9;
      }
    }
  }

  }
}
</style>
