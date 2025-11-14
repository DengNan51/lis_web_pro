<template>
  <div class="insurance-audit-container">
    <!-- 滚动内容区域 -->
    <el-scrollbar class="scrollable-content flex-1 overflow-hidden">

      <div class="alert-content">
        <!-- 医保审核提醒 -->
        <div class="alert-section" v-for="(item, index) in tableData" :key="index">
          <div class="section-header">
            <span>医保审核提醒</span>
            <span class="timestamp">{{ item.crteTime }}</span>
            <span class="detail-link" @click="checkInfo(item)">详情</span>
          </div>

          <!-- 违规项目列表 -->
          <div class="alert-items" v-for="(jj, ii) in item.judge_result_detail_dtos" :key="ii">
            <!-- 明确违规 -->
            <div class="alert-item">
              <div class="item-header">
                <div class="item-title">
                  <span class="bullet">•</span>
                  <span>{{ jj.rule_name }}</span>
                </div>
                <div class="tag tag-red"
                  :class="[jj.sev_deg == '1' ? 'tag-red' : jj.sev_deg == '2' ? 'tag-orange' : jj.sev_deg == '3' ? 'tag-blue' : '']">
                  {{
                    yzcdOptions[jj.sev_deg] }}</div>
              </div>
              <div class="item-detail">
                <div class="detail-row">
                  <span class="detail-label">违规金额：</span>
                  <span class="detail-value">{{ jj.vola_amt }}元</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">说明：</span>
                  <span class="detail-value">{{ jj.vola_cont }}</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">状态：{{ statusOptions[jj.opt_status] }}</span>
                </div>
              </div>
              <div class="item-actions">
                <el-button type="primary" size="small" v-if="jj.opt_status == '6'" @click="changeHandelStatus(jj,'5')">确认</el-button>
                <el-button plain size="small" v-if="jj.opt_status == '6'" @click="dialogRemarkRef?.openDialog(jj)">备注</el-button>
                <el-button plain size="small" v-if="jj.opt_status == '6'" @click="changeHandelStatus(jj,'2')">忽略</el-button>
                <el-button plain size="small" v-if="jj.revoke_status=='0'" class="withdraw-btn" @click="changeHandelStatus(jj,'','1')">撤销</el-button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </el-scrollbar>
    <DialogRemark ref="dialogRemarkRef" @refresh="getList"/>
  </div>
</template>


<!-- 医保审核独立组件 -->
<script setup>
import { ref, onMounted } from 'vue';
import { outData } from "./data"
import {cloneDeep, get} from "lodash"
import {
  ybsh_getMzFw,
  ybsh_getZyFw,
  ybsh_getCyFw,
  ybsh_SetStatus,
} from '@/api/ybsh/ybsh.js';
import DialogRemark from './DialogRemark.vue'
const props = defineProps({
  apiType: {
    type: String,
    default: '1',
  },
});
const apiObj={
  1: ybsh_getMzFw,
  2: ybsh_getZyFw,
  3: ybsh_getCyFw,
}
const dialogRemarkRef = ref(null);
// 筛选条件
const filterStatus = ref('pending');
const filterType = ref('all');
const yzcdOptions = ref({
  1: '明确违规',
  2: '高度可疑',
  3: '轻度可疑',
})
const statusOptions = ref({
  1: '已遵从',
  2: '已忽略',
  3: '已备注',
  4: '已删除医嘱',
  5: '已确认',
  6: '待处理',
  7: '已处理',
  8: '其他',
})

const tableData = ref([])
const getList = () => {
  tableData.value = outData.output.result
  let data= {}
  apiObj[props.apiType](data).then((res)=>{
     tableData.value = res.output.result
  })

};
const changeHandelStatus = (item,type='',cx='') => {
    let obj = cloneDeep(item)
    if(type)obj.opt_status=type
    if(cx)obj.revoke_status='1'
    ybsh_SetStatus(obj).then(res => { 
      console.log(res)
    })
}
onMounted(async() => {
  try {
       window.addEventListener('message', function(event) {
          // if (event.origin !== "http://example.com") { // 确保消息来源是可信的
          //     return;
          // }
          console.log(event.data); // 显示从父页面收到的消息
      });
        // 初始化医保助手
        getList();
    } catch (error) {
        console.error('医保助手初始化失败：', error);
    }



});
const checkInfo = async (itme) => {
  console.log('itme',itme)
  //跳转详情页面
  // http://172.10.96.27:32103/auth/sso?username=工号&medinsCode=机构标准编码&redirectUrl=http://118.123.15.205:86/shgl/sqtx?source=hisly&mdtrtId=手动拼接参数&taskId=手动拼接参数
  window.open("http://172.10.96.27:32103/auth/sso?username=工号&medinsCode=机构标准编码&redirectUrl=http://118.123.15.205:86/shgl/sqtx?source=hisly&mdtrtId=手动拼接参数&taskId=手动拼接参数")
    // window.parent.postMessage(item,'*')
};

// 对外暴露的方法和数据
defineExpose({
  filterStatus,
  filterType
});
</script>


<style scoped lang="scss">
.insurance-audit-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.filter-row {
  display: flex;
  padding: 12px;
  background-color: #F9FAFB;
  flex-shrink: 0;

  .filter-item {
    flex: 1;
    display: flex;
    align-items: center;
    margin-right: 12px;

    &:last-child {
      margin-right: 0;
    }

    .filter-label {
      color: #606266;
      margin-right: 8px;
      white-space: nowrap;
    }

    .filter-select {
      flex: 1;
    }
  }
}

.scrollable-content {
  flex: 1;
  height: 0;
  min-height: 200px;

  :deep(.el-scrollbar__view) {
    padding: 0;
  }

  :deep(.el-scrollbar__wrap) {
    overflow-x: hidden;
  }
}

.alert-content {
  padding: 0;
}

.alert-section {
  padding: 0 16px;
  margin-bottom: 10px;
  background-color: #F2F5F8;

  .section-header {
    display: flex;
    align-items: center;
    padding: 12px;
    background-color: #E6EFFF;
    font-size: 14px;
    font-weight: 500;
    border-radius: 8px 8px 0px 0px;

    .timestamp {
      margin-left: 10px;
      color: #909399;
      font-size: 12px;
      font-weight: normal;
    }

    .detail-link {
      margin-left: auto;
      color: #409EFF;
      cursor: pointer;
      font-size: 12px;
    }
  }

  .alert-items {
    padding: 0;
  }

  .alert-item {
    padding: 12px;
    border-bottom: 1px solid #EBEEF5;
    background-color: #FFFFFF;

    &:last-child {
      border-bottom: none;
    }

    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;

      .item-title {
        display: flex;
        align-items: center;
        font-weight: 600;

        .bullet {
          margin-right: 6px;
          font-size: 18px;
        }
      }

      .tag {
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 12px;

        &.tag-red {
          background-color: #FEF0F0;
          color: #F56C6C;
        }

        &.tag-orange {
          background-color: #FDF6EC;
          color: #E6A23C;
        }

        &.tag-blue {
          background-color: #ECF5FF;
          color: #409EFF;
        }
      }
    }

    .item-detail {
      margin-bottom: 12px;

      .detail-row {
        margin-bottom: 4px;
        font-size: 13px;

        &:last-child {
          margin-bottom: 0;
        }

        .detail-label {
          color: #606266;
        }

        .detail-value {
          color: #303133;
        }
      }
    }

    .item-actions {
      display: flex;

      .el-button {
        margin-right: 8px;
        padding: 5px 12px;

        &:last-child {
          margin-right: 0;
        }
      }

      .withdraw-btn {
        margin-left: auto;
      }
    }
  }
}
</style>