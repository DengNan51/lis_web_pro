<template>
  <div class="left-comp h-full flex overflow-hidden">
    <!-- 左侧：表格 -->
    <div class="flex-1 h-full overflow-hidden bg-white border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
      <div class="receive-bar flex align-center gap-2 px-[12px] py-[8px]" style="border-bottom: 1px solid #e5e6eb">
        <!-- 单选 复选 -->
        <el-checkbox v-model="receiveForm.autoIncrement" :true-value="1" :false-value="0" label="自动新增" class="mr-[25px]" @change="handleAutoIncrementChange" />
        <!-- 样本号 -->
        <el-input ref="sampleNoInputRef" v-model="receiveForm.sampleNo" placeholder="样本号" class="receive-sample-no" :disabled="receiveForm.autoIncrement == 0" @blur="handleSampleNoBlur" @keyup.enter="handleSampleNoEnter" />
        <el-input ref="barcodeInputRef" v-model="receiveForm.barcode" placeholder="输入条码号/扫码" class="receive-barcode" :suffix-icon="Search" @keydown.enter="handleReceive"></el-input>
        <el-checkbox v-model="receiveForm.downward" :true-value="1" :false-value="0" label="向下" class="mr-[4px]" :disabled="receiveForm.autoIncrement === 1" />
        <!--<el-checkbox v-model="receiveForm.refresh" :true-value="1" :false-value="0" label="刷新" class="mr-[4px]" />-->
        <el-button type="primary" @click="handleReceive">核收</el-button>
      </div>
      <!-- 搜索栏 -->
      <div class="search-bar border-b border-[#e5e6eb] px-[12px]">
        <!-- 高级搜索（折叠面板） -->
        <el-collapse v-model="activeCollapse">
          <el-collapse-item name="advanced">
            <template #title="{ isActive }">
              <div ref="searchTitleRef" class="search-title flex align-center gap-[4px] flex-wrap" @click.stop>
                <el-select v-model="searchForm.dateType" :clearable="false" class="search-date-type" @change="handleSearch">
                  <el-option v-for="item in selectedOptions.dateTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <div class="search-date-range overflow-hidden !w-[230px] flex">
                  <el-date-picker v-model="searchForm.dateRange" type="daterange" range-separator="~" start-placeholder="请选择开始日期" end-placeholder="请选择结束日期" value-format="YYYY-MM-DD" size="default" class="!w-full" style="" @change="handleSearch" />
                </div>
                <el-radio-group v-if="!showTodayInAdvanced" v-model="searchForm.today" size="default" @change="handleSearch" class="flex-shrink-0">
                  <el-radio v-for="item in selectedOptions.dateRangeOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-radio-group>
                <!--<div class="flex-1"></div>-->
              </div>
            </template>
            <!-- 右侧高级搜索按钮 -->
            <template #icon="{ isActive }">
              <span class="text-[#3562EC] flex-shrink-0" style="line-height: 32px">
                {{ isActive ? "收起" : "高级搜索" }}
              </span>
            </template>
            <!-- 高级内容搜索表单 -->
            <div class="flex gap-[8px] flex-wrap pb-[8px]">
              <el-radio-group v-if="showTodayInAdvanced" v-model="searchForm.today" size="default" @change="handleSearch">
                <el-radio v-for="item in selectedOptions.dateRangeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-radio-group>
              <el-select v-model="searchForm.queryType" clearable class="search-query-type" @change="handleSearch">
                <el-option v-for="item in selectedOptions.queryTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
              <el-input v-model="searchForm.keyword" placeholder="请输入" class="search-keyword" :suffix-icon="Search" @input="handleSearch" @keyup.enter="handleSearchImmediate" clearable></el-input>
              <el-checkbox v-model="searchForm.fuzzy" :true-value="1" :false-value="0" label="模糊匹配" class="mr-[4px]" @change="handleSearch" />
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
      <div class="search-status-bar flex justify-between align-center px-[12px] py-[8px] pb-[0]">
        <div class="search-status-list w-[100%] flex flex-wrap gap-[12px] items-start">
          <!-- 多选 复选 -->
          <el-checkbox-group class="search-status-group flex-1 min-w-0" v-model="searchForm.status" size="default" @change="handleSearch">
            <el-checkbox :value="1" color="blue"><span class="text-[#3562EC]">检验中</span></el-checkbox>
            <el-checkbox v-if="!props.hideConfirmBtn" :value="2" color="green"><span class="text-[#3562EC]">检验确认</span></el-checkbox>
            <el-checkbox v-if="props.businessPermission != '0'" :value="3" color="red"><span class="text-[#3562EC]">初审</span></el-checkbox>
            <el-checkbox :value="4" color="yellow"><span class="text-[#3562EC]">审核</span></el-checkbox>
            <el-checkbox :value="5" color="blue"><span class="text-[#E37318]">反审</span></el-checkbox>
            <el-checkbox :value="6" color="green"><span class="text-[#2BA471]">智审</span></el-checkbox>
            <el-checkbox :value="7" color="blue"><span class="text-[#E37318]">复查</span></el-checkbox>
            <el-checkbox :value="8" color="blue"><span class="text-[#D54941]">删除</span></el-checkbox>
          </el-checkbox-group>
          <!-- 排序下拉：1-按样本号排序 2-按检验时间排序 -->
          <el-dropdown
            @command="
              (value) => {
                searchForm.sort = value;
                handleSearch();
              }
            "
            size="small"
          >
            <span class="cursor-pointer flex items-start mr-[8px]" style="line-height: 32px">
              <span class="mr-1">{{ searchForm.sort == 1 ? "按样本号排序" : "按检验时间排序" }}</span>
              <div>
                <el-icon>
                  <arrow-down />
                </el-icon>
              </div>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :command="1">按样本号排序</el-dropdown-item>
                <el-dropdown-item :command="2">按检验时间排序</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
        <div>
          <!-- 列控制按钮和弹窗 -->
          <el-popover :visible="showColumnPanel" placement="bottom-start" :width="280" trigger="click" :teleported="false" @hide="showColumnPanel = false">
            <template #reference>
              <div class="border border-[#e5e6eb] rounded-md cursor-pointer border-solid w-[32px] h-[32px] flex items-center justify-center" @click="toggleColumnPanel">
                <img src="@/assets/image/ybcl_view/icons/列表排序.svg" alt="" class="w-[12px] h-[12px]" />
              </div>
            </template>

            <!-- 列控制面板内容 -->
            <div>
              <div class="text-xs text-gray-500 mb-2">拖拽排序，勾选显示/隐藏</div>

              <!-- 使用拖拽组件 -->
              <DragListComp :list="columnControlsLocal" key-field="prop" @change="handleColumnOrderChange">
                <template #default="{ item: element }">
                  <div class="flex items-center gap-2 p-2 bg-white border border-gray-200 rounded">
                    <div class="cursor-grab active:cursor-grabbing flex items-center">
                      <el-icon class="text-gray-400">
                        <Rank />
                      </el-icon>
                    </div>
                    <el-checkbox v-model="element.visible" size="small" @click.stop @change="onColumnVisibilityChange" />
                    <span class="flex-1 text-sm font-medium">{{ element.label }}</span>
                  </div>
                </template>
              </DragListComp>
            </div>
          </el-popover>
        </div>
      </div>
      <!-- 表格 -->
      <div class="flex-1 overflow-hidden p-2 pb-[0]">
        <ShowTable
          ref="tableRef"
          :is-loading="true"
          :columns="visibleColumns"
          :get-list-api="getTableListApi"
          :highlight-current-row="true"
          :row-style="getRowStyle"
          row-key="id"
          :reserve-selection="true"
          :pagination-is-show="false"
          :isShowSelection="true"
          :row-click-to-select="true"
          :row-click-single-select="true"
          :keyboard-arrow-select="true"
          selection-width="30px"
          :indexType="false"
          @handleRowClick="handleRowClick"
          @handleSelectionChange="handleSelectionChange"
          @row-contextmenu="handleRowContextMenu"
        >
          <!-- 状态列自定义 -->
          <template #statusList="{ row }">
            <div class="flex items-center gap-[4px] flex-wrap">
              <!-- 根据 statusList 数组显示状态 -->
              <template v-if="row.statusList && row.statusList.length > 0">
                <div v-for="status in row.statusList" :key="status.id" class="downOtherIcons">
                  <el-tooltip class="box-item" effect="dark" :content="getStatusTooltip(status)" raw-content placement="top-start">
                    <!-- <img v-if="status.id === 10" src="@/assets/image/ybcl_view/icons/发送成功.svg" alt="" /> -->
                    <span v-if="status.id === '12'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/蓝色感叹号.svg" alt="" class="table-status-icon" />
                    </span>
                    <span v-else-if="status.id === '13'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/绿勾.svg" alt="" class="table-status-icon" />
                    </span>

                    <span v-else-if="status.id === '9'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/智能审核通过.svg" alt="" class="table-status-icon" />
                    </span>
                    <span v-else-if="status.id === '10'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/智能审核失败.svg" alt="" class="table-status-icon" />
                    </span>
                    <span v-else-if="status.id === '14'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/回传失败.svg" alt="" class="table-status-icon" />
                    </span>
                    <span v-else-if="status.id === '15'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/报告生成失败.svg" alt="" class="table-status-icon" />
                    </span>
                    <span v-else-if="status.id === '16'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/危急.svg" alt="" class="table-status-icon" />
                    </span>
                    <span v-else-if="status.id === '17'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/警告.svg" alt="" class="table-status-icon" />
                    </span>
                    <!--<span v-else-if="status.id == '11'" class="flex items-center gap-[8px]">-->
                    <!--  <img src="@/assets/image/ybcl_view/icons/已打印.svg" alt="" class="table-status-icon" />-->
                    <!--</span>-->
                    <span v-else-if="status.id == '18'" class="flex items-center gap-[8px]">
                      <img src="@/assets/image/ybcl_view/icons/外送.svg" alt="" class="table-status-icon" />
                    </span>
                    <div v-else class="divBox !w-[17px] !h-[17px]" :class="getStatusClass(status.id)">{{ getStatusLabel(status.id) }}</div>
                  </el-tooltip>
                </div>
              </template>
            </div>
          </template>
          <template #urgentFlag="{ row }">
            <el-tag type="danger" effect="dark" v-if="row.urgentFlag === 1">急</el-tag>
            <span v-else></span>
          </template>
        </ShowTable>
      </div>

      <!-- 底部统计 -->
      <div class="border-t border-[#e5e6eb] text-[14px]">
        <div class="px-3 py-[4px] flex items-center gap-[16px]">
          <span>总样本数：{{ sampleTotalNum }}</span>
          <span>已审核：{{ auditedSampleNum }}</span>
          <span>未审核：{{ unauditedSampleNum }}</span>
        </div>
        <div class="flex items-center justify-between px-[12px] py-[8px]" style="background: linear-gradient(90deg, #f5f8ff 0%, #f6f4ff 100%)">
          <span>检验人:{{ bottomInfo.checkUserName }}</span>
          <span>初审人:{{ bottomInfo.firstReviewUserName }}</span>
          <span>审核人:{{ bottomInfo.finalReviewUserName }}</span>
          <span>选中样本项目数:{{ bottomInfo.selectedCount }}</span>
        </div>
        <div class="bottom-status-legend flex items-center gap-[12px] px-[12px] py-[8px]">
          <span class="bottom-status-item flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/蓝色感叹号.svg" alt="" class="w-[24px] h-[24px]" />
            <span class="bottom-status-text" title="基本信息存在">基本信息存在</span>
          </span>
          <span class="bottom-status-item flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/绿勾.svg" alt="" class="w-[24px] h-[24px]" />
            <span class="bottom-status-text" title="项目检验完成">项目检验完成</span>
          </span>
          <span class="bottom-status-item flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/智能审核通过.svg" alt="" class="w-[24px] h-[24px]" />
            <span class="bottom-status-text" title="智能审核成功">智能审核成功</span>
          </span>
          <span class="bottom-status-item flex items-center gap-[8px]">
            <img src="@/assets/image/ybcl_view/icons/智能审核失败.svg" alt="" class="w-[24px] h-[24px]" />
            <span class="bottom-status-text" title="智能审核失败">智能审核失败</span>
          </span>
          <span class="flex items-center gap-[8px]">
            <el-dropdown>
              <span class="el-dropdown-link">
                其他
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox jyz_statusStyle">检</div>
                      <span class="titleSpan">检验中</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox jyqr_statusStyle">确</div>
                      <span class="titleSpan">检验确认</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox chu_statusStyle">初</div>
                      <span class="titleSpan">初审</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox shenhe_statusStyle">审</div>
                      <span class="titleSpan">审核</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fu_statusStyle">复</div>
                      <span class="titleSpan">复查</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fanshen_statusStyle">反</div>
                      <span class="titleSpan">反审</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fanshen_statusStyle">删</div>
                      <span class="titleSpan">删除</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox fanshen_statusStyle">急</div>
                      <span class="titleSpan">加急</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/已打印.svg" alt="" />
                      <span class="titleSpan">已打印</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/异常.svg" alt="" />
                      <span class="titleSpan">异常</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/警告.svg" alt="" />
                      <span class="titleSpan">警告</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/危急.svg" alt="" />
                      <span class="titleSpan">危急</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/发送成功.svg" alt="" />
                      <span class="titleSpan">发送成功</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/发送失败.svg" alt="" />
                      <span class="titleSpan">发送失败</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox yang_statusStyle">阳</div>
                      <span class="titleSpan">阳性</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <div class="divBox yin_statusStyle">阴</div>
                      <span class="titleSpan">阴性</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/回传失败.svg" alt="" />
                      <span class="titleSpan">回传报告失败</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/报告生成失败.svg" alt="" />
                      <span class="titleSpan">生成报告失败</span>
                    </div>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <div class="downOtherIcons">
                      <img src="@/assets/image/ybcl_view/icons/外送.svg" alt="" />
                      <span class="titleSpan">外送</span>
                    </div>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </span>
        </div>
      </div>
    </div>

    <!-- 右侧：样本基本信息（根据 showSampleInfo 控制显示） -->
    <div v-if="showSampleInfo" class="sample-info-panel h-full overflow-hidden flex-shrink-0" :style="{ width: props.leftInfoWidth }">
      <YbBaseInfo ref="ybBaseInfoRef" :sample-data="tableClickRow" :groupId="props.groupId" :groupType="props.groupType" :isEditBarCode="props.isEditBarCode" :isEditAuditTime="props.isEditAuditTime" :is-add-status="isAddStatus" />
    </div>

    <!-- 右键菜单 -->
    <ContextMenu v-model:visible="contextMenuVisible" :x="contextMenuX" :y="contextMenuY" :menu-items="contextMenuItems" @select="handleContextMenuSelect" />
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, computed, nextTick, onBeforeUnmount, onUnmounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import YbBaseInfo from "./YbBaseInfo.vue";
import ContextMenu from "./ContextMenu.vue";
import DragListComp from "../RightComp/components/DragListComp.vue";
import { Search, ArrowDown, InfoFilled, Rank } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import { debounce } from "lodash-es";

import {
  getCurrentUserCheckGroup, //获取当前用户检验组
  acceptSample, // 检验确认
  ybjy_left_getMaxGenerateSampleNo, // 获取最大样本号
  ybjy_left_ybxxTableList, // 样本列表表格接口
  ybjy_left_totalNum, //样本总数
  ybjy_left_updateCheckGroupOrder //保存列表显示顺序
} from "@/api/server/ybjy/ybjy_left_yb.js";
import { emitter } from "@/utils/eventEmitter.js";

const props = defineProps({
  showSampleInfo: {
    type: Boolean,
    default: true
  },
  leftInfoWidth: {
    type: String,
    default: "272px"
  },
  hideConfirmBtn: {
    type: Boolean,
    default: false
  },
  businessPermission: {
    type: String,
    default: ""
  },
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  },
  deliveryFlag: {
    type: [String, Number],
    default: 0
  },
  // 是否能编辑条码号
  isEditBarCode: {
    type: [String, Number],
    default: ""
  },
  // 是否能编辑审核时间
  isEditAuditTime: {
    type: [String, Number],
    default: ""
  },
  // 核收列表默认日期范围
  defaultDateRange: {
    type: [String, Number],
    default: ""
  },
  // 是否为新增状态
  isAddStatus: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["rowClick", "selectionChange", "contextmenu-action", "filterChange"]);
const tableRef = ref();
const ybBaseInfoRef = ref(); // YbBaseInfo 组件引用
const sampleNoInputRef = ref();
const barcodeInputRef = ref();
const skipSampleNoBlurOnce = ref(false); // 回车后阻止紧随其后的重复失焦请求
const activeCollapse = ref([]);
const searchTitleRef = ref(null);
const showTodayInAdvanced = ref(false);
let searchTitleResizeObserver = null;

// 右键菜单相关
const contextMenuVisible = ref(false);
const contextMenuX = ref(0);
const contextMenuY = ref(0);
const contextMenuRow = ref(null); // 右键点击的行数据

// 列控制相关
const showColumnPanel = ref(false);
const columnControlsLocal = ref([]);

// 获取状态 tooltip 内容（HTML 格式）
const getStatusTooltip = (status) => {
  // 如果有 triggerLogVOs，显示触发的规则详情
  if (status?.triggerLogVOs && status.triggerLogVOs.length > 0) {
    const htmlContent = status.triggerLogVOs
      .map((item) => {
        return `<p style="margin: 2px 0;">${item.ruleConstant}${item.triggerDetail ? ": " + item.triggerDetail : ""}</p>`;
      })
      .join("");
    return htmlContent;
  }
  // 否则显示状态名称
  return status.name || "暂无状态";
};

// 状态映射函数
const getStatusLabel = (statusId) => {
  const statusMap = {
    0: "取", // 撤销核收
    1: "检", // 检验中
    2: "确", // 检验确认
    3: "初", // 初审
    4: "审", // 审核
    5: "复", // 复查
    6: "反", // 反审
    7: "删", // 删除
    8: "急", // 急诊
    9: "智", // 智审成功
    10: "败", // 智审失败
    11: "印", // 打印
    12: "存", // 基本信息存在
    13: "完", // 项目检验完成
    14: "传", // 回传报告失败
    15: "生" // 生成报告失败
  };
  return statusMap[statusId] || "";
};

const getStatusClass = (statusId) => {
  // CANCEL_ACCEPT("0", "撤销核收"),
  // IN_PROGRESS("1", "检验中"),
  // CONFIRM("2", "检验确认"),
  // FIRST_CHECK("3", "初审"),
  // AUDIT("4", "审核"),
  // RE_CHECK("5", "复查"),
  // RE_AUDIT("6", "反审"),
  // DELETED("7", "删除(作废)"),
  // EMERGENCY("8", "急诊"),
  // SMART_SUCCESS("9", "智审成功"),
  // SMART_FAIL("10", "智审失败"),
  // PRINT("11", "打印"),
  // BASIC_INFO_EXIST("12", "基本信息存在"),
  // PROJECT_COMPLETE("13", "项目检验完成"),

  const classMap = {
    0: "delete_statusStyle", // 撤销核收
    1: "jyz_statusStyle", // 检验中
    2: "jyqr_statusStyle", // 检验确认
    3: "chu_statusStyle", // 初审
    4: "shenhe_statusStyle", // 审核
    5: "fu_statusStyle", // 复查
    6: "fanshen_statusStyle", // 反审
    7: "delete_statusStyle", // 删除
    8: "jz_statusStyle", // 急诊
    9: "chu_statusStyle", // 智审成功
    10: "fu_statusStyle", // 智审失败
    11: "jyz_statusStyle", // 打印
    12: "jyz_statusStyle", // 基本信息存在
    13: "chu_statusStyle", // 项目检验完成
    14: "delete_statusStyle", // 回传报告失败
    15: "delete_statusStyle" // 生成报告失败
  };
  return classMap[statusId] || "jyz_statusStyle";
};

// 已审核样本行使用绿色背景区分
const getRowStyle = ({ row }) => {
  if (row.status == 4) {
    return { backgroundColor: "#D1FAE5" };
  }
  return {};
};

// 核收表单初值
const emptyReceiveForm = {
  autoIncrement: 0, // 0-未勾选，1-勾选
  sampleNo: "", // 样本号输入
  beginBarcode: 1, // 前缀选择（样本号1/条码2）
  barcode: "", // 条码输入
  downward: 1, // 0-未勾选，1-勾选（默认勾选）
  refresh: 1, // 0-未勾选，1-勾选（默认勾选刷新）
  sort: 1 // 排序类型（默认按样本号排序）
};

// 核收表单
const receiveForm = reactive({ ...emptyReceiveForm });

// 搜索表单初值
const emptySearchForm = {
  dateType: 1, // 日期类型（默认检验日期）
  dateRange: [], // 日期范围
  today: 1, // 时间范围选择，默认选中当日
  queryType: 1, // 样本类型（样本号1/姓名2/条码号3）
  keyword: "", // 关键词输入
  fuzzy: 0, // 0-未勾选，1-勾选
  status: [1, 2, 3, 4], // 状态多选（检验中、检验确认）
  sort: 1 // 排序类型（默认按样本号排序）
};

// 搜索表单
const searchForm = reactive({ ...emptySearchForm });

// 选中的样本数据
const tableClickRow = ref(null);
//选中的多行数据
const tableSelectedRows = ref([]);
// 样本总数
const sampleTotalNum = ref(0);
// 当前筛选列表中的已审核、未审核样本数
const auditedSampleNum = ref(0);
const unauditedSampleNum = ref(0);

// 显示的样本号（来自表格选中行）
// const displaySampleNo = computed(() => {
//   return tableClickRow.value?.sampleNo || "";
// });

/**
 * @property count 当次删除数量
 */
emitter.on("onRefreshLeftTable", async () => {
  if (!tableClickRow.value?.id) return;

  const id = tableClickRow.value.id;
  await tableRef.value?.getList();

  // 等待表格数据/DOM 更新，再恢复当前行引用，避免高亮与表单数据不同步
  await nextTick();

  const row = tableRef.value.tableData?.find((item) => item.id === id);
  if (row) {
    tableClickRow.value = row;
    receiveForm.sampleNo = row?.sampleNo;
    tableRef.value?.elTableRef?.setCurrentRow(row);
    // 刷新后重新向父级同步当前选中行，保证右侧 sampleData 引用更新
    emit("rowClick", row);
  }
});

onUnmounted(() => {
  emitter.off("onRefreshLeftTable");
});

// 底部信息（来自表格选中行）
const bottomInfo = computed(() => {
  const selectedRows = tableSelectedRows.value;
  const currentRow = tableClickRow.value;

  return {
    checkUserName: currentRow?.checkUserName || "",
    firstReviewUserName: currentRow?.firstReviewUserName || "",
    finalReviewUserName: currentRow?.finalReviewUserName || "",
    selectedCount: currentRow?.itemCount
  };
});

const selectedOptions = reactive({
  dateTypeOptions: [
    { label: "检验日期", value: 1 },
    { label: "核收日期", value: 2 },
    { label: "审核日期", value: 3 },
    { label: "分发日期", value: 4 }
  ],
  dateRangeOptions: [
    { label: "当日", value: 1 },
    { label: "两天内", value: 2 },
    { label: "三天内", value: 3 }
  ],
  queryTypeOptions: [
    { label: "样本号", value: 1 },
    { label: "姓名", value: 2 },
    { label: "条码号", value: 3 }
  ]
});

// 根据标题区宽度切换 today 的展示位置，避免窄宽度时挤压标题栏。
const updateSearchTitleLayout = () => {
  showTodayInAdvanced.value = !!searchTitleRef.value && searchTitleRef.value.offsetWidth < 556;
};
// 右键菜单配置
const contextMenuItems = computed(() => {
  const isDeliveryGroup = props.deliveryFlag == 1;
  return [
    { key: "refresh", label: "刷新", disabled: false },
    { key: "initialReview", label: "初审", isHidden: isDeliveryGroup, disabled: false },
    { key: "audit", label: "审核", isHidden: isDeliveryGroup, disabled: false },
    { key: "printReport", label: "打印报告", disabled: false },
    { key: "viewApplication", label: "查看申请单", disabled: false },
    { key: "cancelAudit", label: "取消审核", isHidden: isDeliveryGroup, disabled: false },
    { key: "convertToQC", label: "常规转质控", isHidden: isDeliveryGroup, disabled: false },
    { key: "reprintBarcode", label: "补打条码", disabled: false },
    { key: "revokeReceipt", label: "撤销核收", isHidden: isDeliveryGroup, disabled: false }
  ].filter((item) => !item.isHidden);
});

// 表格列控制配置（使用后端返回字段名，默认显示前面常用列）
const columnControls = ref([
  { prop: "urgentFlag", label: "急", minWidth: 45, visible: true },
  { prop: "sampleNo", label: "样本号", minWidth: 55, visible: true },
  { prop: "statusList", label: "状态", width: 160, showOverflowTooltip: false, visible: true },
  { prop: "visitTypeName", label: "就诊类型", minWidth: 70, visible: true },
  { prop: "patientName", label: "姓名", minWidth: 180, visible: true },
  { prop: "itemName", label: "检验项目", minWidth: 120, visible: true },
  { prop: "checkDate", label: "检验日期", minWidth: 130, visible: true },
  // { prop: "inspectionTime", label: "检验时间", minWidth: 110, visible: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100, visible: true },
  { prop: "barCode", label: "条码号", minWidth: 120, visible: true },

  { prop: "labApplyItems", label: "医嘱项目", minWidth: 120, visible: true },

  { prop: "receiveTime", label: "接收时间", minWidth: 120, visible: true },
  { prop: "signTime", label: "签收时间", minWidth: 120, visible: true },
  { prop: "genderName", label: "性别", minWidth: 60, visible: true },
  // 年龄列：字段为空时不显示，避免出现 null
  { prop: "age", label: "年龄", minWidth: 60, visible: true, format: (row) => `${row.age || ""}${row.ageUnitName || ""}` },
  { prop: "bedNo", label: "床号", minWidth: 60, visible: true },

  { prop: "patientId", label: "登记号", minWidth: 120, visible: true },
  { prop: "visitNo", label: "就诊号", minWidth: 120, visible: true },
  // { prop: "inHospitalNo", label: "住院号", minWidth: 120, visible: true },

  { prop: "inspectTime", label: "送检时间", minWidth: 120, visible: true },
  { prop: "sampleTime", label: "采样时间", minWidth: 120, visible: true },

  { prop: "applyTime", label: "申请时间", minWidth: 120, visible: true },
  { prop: "applyDeptName", label: "申请科室", minWidth: 120, visible: true },
  { prop: "wardName", label: "病区", minWidth: 120, visible: true },
  { prop: "medicalRecordNo", label: "病案号", minWidth: 120, visible: true },
  { prop: "applyUserName", label: "申请医师", minWidth: 120, visible: true },
  { prop: "applyCode", label: "申请单号", minWidth: 120, visible: true },
  { prop: "phone", label: "联系电话", minWidth: 120, visible: true },
  { prop: "diagName", label: "诊断", minWidth: 120, visible: true }
]);

// 复制列配置，避免直接改动默认列定义
const cloneColumnControl = (item) => {
  return {
    ...item
  };
};

// 规范化后端返回的显示顺序，统一按从 1 开始的数字处理
const normalizeShowOrderList = (showOrderList) => {
  if (!Array.isArray(showOrderList)) {
    return [];
  }

  return showOrderList.map((item) => Number(item)).filter((item) => item > 0);
};

// 根据后端返回顺序生成列配置，未返回的列隐藏
const buildColumnControlsByShowOrderList = (showOrderList) => {
  const orderList = normalizeShowOrderList(showOrderList);
  const columnMap = new Map(
    columnControls.value.map((item, index) => {
      return [index + 1, cloneColumnControl(item)];
    })
  );
  const orderedList = [];

  orderList.forEach((order) => {
    const currentColumn = columnMap.get(order);
    if (!currentColumn) {
      return;
    }

    orderedList.push({
      ...currentColumn,
      visible: true
    });
    columnMap.delete(order);
  });

  columnMap.forEach((item) => {
    orderedList.push({
      ...item,
      visible: false
    });
  });

  return orderedList;
};

// 通过列表首行 showOrderList 同步列顺序
const syncColumnControlsByShowOrderList = (showOrderList) => {
  if (!Array.isArray(showOrderList)) {
    return;
  }

  columnControlsLocal.value = buildColumnControlsByShowOrderList(showOrderList);
};

// 取列表首行统一回填列顺序
const getColumnControlsShowOrderList = () => {
  return columnControlsLocal.value.reduce((result, item) => {
    if (!item.visible) {
      return result;
    }

    const columnIndex = columnControls.value.findIndex((column) => column.prop == item.prop);
    if (columnIndex > -1) {
      result.push(columnIndex + 1);
    }
    return result;
  }, []);
};

// 保存列顺序和显示状态
const saveColumnControls = async () => {
  if (!props.groupId) {
    return;
  }

  await ybjy_left_updateCheckGroupOrder({
    groupId: Number(props.groupId),
    showOrderList: getColumnControlsShowOrderList()
  });
};

// 从当前用户检验组接口读取当前组的列顺序配置
const loadCurrentGroupColumnControls = async () => {
  if (!props.groupId) {
    initColumnControls();
    return;
  }

  const res = await getCurrentUserCheckGroup();
  if (res.code != 200 || !Array.isArray(res.data)) {
    return;
  }

  const currentGroup = res.data.find((item) => `${item.id}` == `${props.groupId}`);
  if (!currentGroup?.showOrderList) {
    initColumnControls();
    return;
  }

  syncColumnControlsByShowOrderList(currentGroup.showOrderList);
};

// 根据显示配置生成可见列，保留列格式化函数给表格渲染
const visibleColumns = computed(() => {
  return columnControlsLocal.value
    .filter((col) => col.visible)
    .map((col) => ({
      prop: col.prop,
      label: col.label,
      width: col.width,
      minWidth: col.minWidth,
      showOverflowTooltip: col.showOverflowTooltip !== false,
      format: col.format
    }));
});

// 真实数据 API
const getTableListApi = async (params) => {
  try {
    // 构建接口入参
    const requestData = {
      keyword: searchForm.keyword,
      queryType: searchForm.queryType, //查询类型 1:样本号 2:姓名 3:条码号
      fuzzy: searchForm.fuzzy, //是否模糊搜索 1 是 0 否
      sampleStatus: searchForm.status, // 样本状态(1检验中 2检验确认 3初审 4审核 5反审 6智审 7复查 8作废)
      timeType: searchForm.dateType, //时间类型 1:检验日期 2:核收日期 3:审核日期 4:分发日期
      startTime: searchForm.dateRange?.[0], //startTime
      endTime: searchForm.dateRange?.[1], //endTime
      groupId: props.groupId, //组id
      sort: searchForm.sort //排序类型 1:按样本号排序 2:按检验时间排序
    };

    const res = await ybjy_left_ybxxTableList(requestData);
    await getSampleTotalNum();
    if (res.code == 200 && res.data) {
      // 样本检验列表不分页，直接按当前筛选结果统计审核状态数量
      auditedSampleNum.value = res.data.filter((item) => item.status == 4).length;
      unauditedSampleNum.value = res.data.filter((item) => item.status != 4).length;
      return res;
    }

    auditedSampleNum.value = 0;
    unauditedSampleNum.value = 0;
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  } catch (error) {
    console.error("获取样本列表失败:", error);
    auditedSampleNum.value = 0;
    unauditedSampleNum.value = 0;
    return {
      code: 500,
      data: {
        records: [],
        total: 0
      }
    };
  }
};
//获取样本总数
const getSampleTotalNum = async () => {
  try {
    let res = await ybjy_left_totalNum({
      groupId: props.groupId,
      startTime: searchForm.dateRange?.[0],
      endTime: searchForm.dateRange?.[1],
      timeType: searchForm.dateType
    });
    sampleTotalNum.value = res.data;
  } catch (error) {
    console.error("获取样本总数失败:", error);
  }
};
const clearCurrentSelectionState = () => {
  tableClickRow.value = null;
  tableSelectedRows.value = [];
  tableRef.value?.elTableRef?.setCurrentRow();
  tableRef.value?.elTableRef?.clearSelection?.();
  // 清空行点击联动状态，避免右侧和父级继续使用上一次点击行数据
  emit("rowClick", null);
  emit("selectionChange", []);
};

// 搜索（防抖处理）
const executeSearch = () => {
  clearCurrentSelectionState();
  ybBaseInfoRef.value?.clearForm();
  clearFilters(["sampleNo", "barcode"]);
  emit("filterChange");
  tableRef.value?.getList(searchForm, true);
};

// 搜索（防抖处理）
const handleSearch = debounce(executeSearch, 500);

// 回车或立即触发搜索
const handleSearchImmediate = () => {
  handleSearch.cancel(); // 取消等待中的防抖
  executeSearch();
};

// 获取并回填自动新增样本号
const fetchAutoSampleNo = async (inputSampleNo) => {
  const res = await ybjy_left_getMaxGenerateSampleNo({
    groupId: props.groupId,
    inputSampleNo
  });
  if (res.code == 200) {
    receiveForm.sampleNo = res.data;
  }
};

// 手动输入样本号后，失焦/回车时获取并回填最新样本号
const syncManualSampleNo = async () => {
  if (receiveForm.autoIncrement == 0 || !receiveForm.sampleNo || !props.groupId) {
    return;
  }
  await fetchAutoSampleNo(receiveForm.sampleNo);
};

// 聚焦条码输入框，保证自动新增后可以直接扫码
const focusBarcodeInput = () => {
  nextTick(() => {
    barcodeInputRef.value?.focus();
  });
};

// 样本号输入框回车事件
const handleSampleNoEnter = async () => {
  skipSampleNoBlurOnce.value = true;
  await syncManualSampleNo();
  focusBarcodeInput();
};

// 样本号输入框失焦事件
const handleSampleNoBlur = async () => {
  if (skipSampleNoBlurOnce.value) {
    skipSampleNoBlurOnce.value = false;
    return;
  }
  await syncManualSampleNo();
};

// 自动新增状态变化处理
const handleAutoIncrementChange = async (value) => {
  // 勾选自动新增时，清空表格高亮和勾选状态，保证和表格选择互斥
  if (value == 1) {
    clearCurrentSelectionState();
    // 清空条码输入
    clearFilters(["barcode", "sampleNo"]);
    // 自动新增时生成样本号并回填
    await fetchAutoSampleNo();
    focusBarcodeInput();
  } else {
    // 取消勾选：清空样本号框，避免仍显示预生成的号码
    clearFilters(["sampleNo"]);
  }
};

// 核收操作
const handleReceive = async () => {
  //没有勾选的话就必须选中
  if (!tableClickRow.value?.id && receiveForm.autoIncrement == 0) {
    ElMessage.warning("请选择下面要核收的样本");
    return;
  }

  try {
    // 调用后端核收接口 - 这里使用检验确认接口
    const requestData = {
      reportId: tableClickRow.value?.id, //选中行的id
      sampleNo: receiveForm.sampleNo, //样本号
      barCode: receiveForm.barcode, //条码号
      testGroupId: props.groupId, //组id
      autoCreate: receiveForm.autoIncrement //
    };

    const res = await acceptSample(requestData);

    if (res.code === 200) {
      ElMessage.success(`核收成功: ${receiveForm.barcode}`);

      // 核收成功后处理
      // 1. 如果勾选了向下，先保存下一行的 id
      let nextRowId = null;
      let currentRowId = tableClickRow.value?.id;
      if (receiveForm.downward === 1 && tableRef.value) {
        const currentData = tableRef.value.tableData || [];
        const currentIndex = currentData.findIndex((item) => item.id === currentRowId);
        console.log("currentIndex", currentIndex);
        if (currentIndex !== -1 && currentIndex < currentData.length - 1) {
          nextRowId = currentData[currentIndex + 1]?.id;
        }
      }
      console.log("nextRowId", nextRowId);
      // 2. 如果勾选了刷新，刷新列表
      if (receiveForm.refresh === 1) {
        await refreshList();
      }

      // 3. 决定最终要高亮并选中的行 id (如果有下一行则移到下一行，否则停留在当前行)
      let targetRowId = nextRowId || currentRowId;

      // 4. 从新数据中找到目标行并选中、触发点击以同步刷新右侧明细
      if (targetRowId && tableRef.value) {
        const currentData = tableRef.value.tableData || [];
        const targetRow = currentData.find((item) => item.id === targetRowId);
        console.log("targetRow", targetRow);
        if (targetRow) {
          // 选中目标行：高亮与勾选同步
          tableRef.value?.elTableRef?.setCurrentRow(targetRow);
          tableRef.value?.elTableRef?.clearSelection?.();
          tableRef.value?.elTableRef?.toggleRowSelection?.(targetRow, true);
          handleRowClick(targetRow);
          console.log("执行了高亮并触发点击", targetRow);
        } else {
          clearCurrentSelectionState();
          ybBaseInfoRef.value?.clearForm();
        }
      } else {
        clearCurrentSelectionState();
        ybBaseInfoRef.value?.clearForm();
      }

      // 自动新增核收成功后，重新获取下一次可用样本号
      if (receiveForm.autoIncrement == 1) {
        await fetchAutoSampleNo(receiveForm.sampleNo);
      }

      // 3. 清空条码输入，保留当前样本选择
      clearFilters(["barcode"]);
    } else {
      // ElMessage.error(res.message || "核收失败");
    }
  } catch (error) {
    console.error("核收失败:", error);
    // ElMessage.error("核收失败: " + (error.message || "未知错误"));
  }
};

// 监听 groupId 变化：清空核收表单输入并重新获取数据
watch(
  () => props.groupId,
  async (newVal, oldVal) => {
    if (newVal && newVal !== oldVal) {
      await loadCurrentGroupColumnControls();
      clearFilters();
      refreshList();
      return;
    }

    if (!newVal) {
      initColumnControls();
    }
  }
);

// 获取预设日期范围（使用dayjs计算）
const getPresetDateRange = (type) => {
  const today = dayjs();
  const todayStr = today.format("YYYY-MM-DD");

  switch (type) {
    case 1: // 当日：今天-今天
      return [todayStr, todayStr];
    case 2: // 两天内：昨天-今天
      return [today.subtract(1, "day").format("YYYY-MM-DD"), todayStr];
    case 3: // 三天内：前天-今天
      return [today.subtract(2, "day").format("YYYY-MM-DD"), todayStr];
    default:
      return null;
  }
};

// 监听today选择变化，自动设置日期范围
watch(
  () => searchForm.today,
  (newVal) => {
    const dateRange = getPresetDateRange(newVal);
    if (dateRange) {
      searchForm.dateRange = dateRange;
    }
  },
  { immediate: true } // 立即执行，设置默认值
);

// 监听defaultDateRange变化，设置默认的today值
watch(
  () => props.defaultDateRange,
  (newVal) => {
    if (newVal !== null && newVal !== undefined && newVal !== "") {
      // 根据defaultDateRange值设置：
      // 0 -> 七天内（只设置日期范围，不选中单选）
      // 1 -> 三天内 (3)
      // 2 -> 当日 (1)
      switch (String(newVal)) {
        case "0":
          // 七天内：直接设置日期范围，不选中单选按钮
          const today = dayjs();
          const sevenDaysRange = [today.subtract(6, "day").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
          searchForm.dateRange = sevenDaysRange;
          searchForm.today = null; // 清空单选选中
          break;
        case "1":
          searchForm.today = 3; // 三天内
          break;
        case "2":
          searchForm.today = 1; // 当日
          break;
      }

      // 设置完日期后，触发搜索以刷新表格数据
      nextTick(() => {
        handleSearch();
      });
    }
  },
  { immediate: true } // 立即执行
);

// 监听日期范围变化，检查是否需要清空today选中
watch(
  () => searchForm.dateRange,
  (newRange) => {
    if (!newRange || newRange.length !== 2) {
      return;
    }

    const [start, end] = newRange;

    // 检查是否匹配预设范围
    let expectedToday = null;
    for (let i = 1; i <= 3; i++) {
      const presetRange = getPresetDateRange(i);
      if (presetRange && start === presetRange[0] && end === presetRange[1]) {
        expectedToday = i;
        break;
      }
    }

    // 只有当期望值与当前值不同时才更新，避免不必要的赋值
    if (searchForm.today !== expectedToday) {
      searchForm.today = expectedToday;
    }
  }
);

// 监听自动新增勾选状态，勾选时取消向下勾选
watch(
  () => receiveForm.autoIncrement,
  (newVal) => {
    if (newVal === 1) {
      // 勾选自动新增时，取消向下勾选
      receiveForm.downward = 0;
    }
  }
);

// 行点击
const handleRowClick = (row) => {
  console.log("handleRowClick-row", row);
  tableClickRow.value = row;
  receiveForm.autoIncrement = 0;
  receiveForm.sampleNo = row?.sampleNo;
  emit("rowClick", row);
};

// 多选
const handleSelectionChange = (rows) => {
  // 表格存在勾选时，取消自动新增，保证两者互斥
  if (rows.length) {
    receiveForm.autoIncrement = 0;
  }
  tableSelectedRows.value = rows;
  emit("selectionChange", rows);
};

// 刷新列表
const refreshList = (refreshTable = true) => {
  if (tableRef.value?.getList) {
    return tableRef.value.getList(searchForm, refreshTable);
  }
  return Promise.resolve();
};

/**
 * 获取当前左侧列表查询参数
 * 供父组件复用当前日期筛选条件
 */
const getCurrentSearchParams = () => {
  return {
    status: searchForm.status,
    timeType: searchForm.dateType,
    startTime: searchForm.dateRange?.[0],
    endTime: searchForm.dateRange?.[1],
    sort: searchForm.sort
  };
};

// 刷新列表并保持左侧原有选中状态
const refreshListAndKeepSelection = async (selectionState = {}) => {
  if (!tableRef.value?.getList) {
    return;
  }

  let rowId = "";
  let selectedIds = [];
  if (typeof selectionState === "object" && selectionState) {
    rowId = selectionState.rowId || "";
    selectedIds = selectionState.selectedIds || [];
  } else {
    rowId = selectionState || "";
    selectedIds = tableSelectedRows.value.map((row) => row.id);
  }

  if (!rowId && !selectedIds.length) {
    await refreshList();
    return;
  }

  // 刷新列表并等待完成
  await refreshList(false);

  // 等待 DOM 更新
  await nextTick();

  // 再等待一帧，确保表格完全渲染
  await new Promise((resolve) => requestAnimationFrame(resolve));

  const tableData = tableRef.value?.tableData || [];
  const existSelectedRows = selectedIds.length ? tableData.filter((row) => selectedIds.includes(row.id)) : [];

  tableSelectedRows.value = existSelectedRows;
  emit("selectionChange", existSelectedRows);

  tableRef.value?.elTableRef?.clearSelection?.();
  for (const row of existSelectedRows) {
    tableRef.value?.elTableRef?.toggleRowSelection(row, true);
  }

  if (!rowId) {
    tableClickRow.value = null;
    tableRef.value?.elTableRef?.setCurrentRow();
    emit("rowClick", null);
    ybBaseInfoRef.value?.clearForm();
    return;
  }

  const targetRow = tableData.find((row) => row.id === rowId);
  if (targetRow) {
    await tableRef.value?.elTableRef?.setCurrentRow(targetRow);
    if (!existSelectedRows.find((row) => row.id == targetRow.id)) {
      tableRef.value?.elTableRef?.toggleRowSelection(targetRow, true);
      tableSelectedRows.value = [...tableSelectedRows.value, targetRow];
      emit("selectionChange", tableSelectedRows.value);
    }
    await handleRowClick(targetRow);
    return;
  }

  // 当前高亮行不存在时，仅清空当前行，保留仍存在的多选勾选
  tableClickRow.value = null;
  tableRef.value?.elTableRef?.setCurrentRow();
  emit("rowClick", null);
  ybBaseInfoRef.value?.clearForm();
};

// 审核成功后自动定位到下一个未审核样本，提升连续审核效率
const refreshListAndSelectNextUnaudited = async (currentRowId) => {
  if (!tableRef.value?.getList) {
    return;
  }

  const currentData = tableRef.value?.tableData || [];
  const currentIndex = currentData.findIndex((row) => row.id == currentRowId);

  await refreshList(false);
  await nextTick();
  await new Promise((resolve) => requestAnimationFrame(resolve));

  const tableData = tableRef.value?.tableData || [];
  let targetRow = null;

  if (currentIndex !== -1) {
    for (let i = currentIndex + 1; i < tableData.length; i++) {
      if (tableData[i]?.status != 4) {
        targetRow = tableData[i];
        break;
      }
    }
  }

  if (!targetRow) {
    targetRow = tableData.find((row) => row?.status != 4);
  }

  if (!targetRow) {
    clearCurrentSelectionState();
    ybBaseInfoRef.value?.clearForm();
    return;
  }

  tableSelectedRows.value = [targetRow];
  emit("selectionChange", [targetRow]);
  tableRef.value?.elTableRef?.clearSelection?.();
  tableRef.value?.elTableRef?.setCurrentRow(targetRow);
  tableRef.value?.elTableRef?.toggleRowSelection?.(targetRow, true);
  await handleRowClick(targetRow);
};

const clearFilters = (arr = []) => {
  // 清空指定属性的值
  if (arr.length > 0) {
    for (const prop of arr) {
      receiveForm[prop] = emptyReceiveForm[prop] || "";
    }
    return;
  }

  for (let prop in emptyReceiveForm) {
    receiveForm[prop] = emptyReceiveForm[prop];
  }
};

// 取消自动新增勾选，并清空自动生成的样本号
const cancelAutoIncrement = () => {
  receiveForm.autoIncrement = 0;
  clearFilters(["sampleNo"]);
};

// 新增状态初始化样本基本信息表单
const initAddForm = async () => {
  // 直接调用右侧基础信息表单的新增初始化，保证样本号一次点击就回填
  await ybBaseInfoRef.value?.initAddForm?.();
};

// 清空样本基本信息表单
const clearBaseForm = () => {
  // 先清空选中的行
  tableClickRow.value = null;

  // 调用 YbBaseInfo 的 clearForm 方法
  if (ybBaseInfoRef.value?.clearForm) {
    ybBaseInfoRef.value.clearForm();
  }
};

// 获取样本基本信息表单数据
const getBaseFormData = async () => {
  if (!ybBaseInfoRef.value?.saveForm) {
    return { success: false, error: "表单组件未加载" };
  }

  // 调用 YbBaseInfo 的 saveForm 方法进行表单验证并获取数据
  return await ybBaseInfoRef.value.saveForm();
};

onMounted(async () => {
  // refreshList();
  // 初始化列控制数据
  await loadCurrentGroupColumnControls();
  nextTick(() => {
    updateSearchTitleLayout();
    if (!searchTitleRef.value) {
      return;
    }
    searchTitleResizeObserver = new ResizeObserver(() => {
      updateSearchTitleLayout();
    });
    searchTitleResizeObserver.observe(searchTitleRef.value);
  });
});

onUnmounted(() => {
  searchTitleResizeObserver?.disconnect();
  searchTitleResizeObserver = null;
});

// 表格行右键事件
const handleRowContextMenu = (row, column, event) => {
  event.preventDefault(); // 阻止默认右键菜单
  contextMenuRow.value = row;
  contextMenuX.value = event.clientX;
  contextMenuY.value = event.clientY;
  contextMenuVisible.value = true;
};

// 右键菜单选择
const handleContextMenuSelect = (key) => {
  if (!contextMenuRow.value) return;

  // 发射事件到父组件
  emit("contextmenu-action", {
    action: key,
    row: contextMenuRow.value
  });
};

// 列控制相关方法
// 初始化列控制数据
const initColumnControls = () => {
  columnControlsLocal.value = columnControls.value.map((item) => cloneColumnControl(item));
};

// 切换列控制面板
const toggleColumnPanel = () => {
  showColumnPanel.value = !showColumnPanel.value;
};

// 列可见性变化处理
const onColumnVisibilityChange = async () => {
  try {
    await saveColumnControls();
  } catch (error) {
    console.error("保存列表显示顺序失败:", error);
  }
};

// 列顺序变化处理
const handleColumnOrderChange = async (newOrderedList) => {
  columnControlsLocal.value = newOrderedList;
  try {
    await saveColumnControls();
  } catch (error) {
    console.error("保存列表显示顺序失败:", error);
  }
};

// 暴露方法供父组件调用
defineExpose({
  refreshList,
  refreshListAndKeepSelection,
  refreshListAndSelectNextUnaudited,
  getCurrentSearchParams,
  clearCurrentSelectionState,
  clearBaseForm,
  clearFilters,
  cancelAutoIncrement,
  initAddForm,
  getBaseFormData,
  tableRef
});
</script>

<style scoped lang="scss">
.left-comp {
  :deep(.el-dropdown) {
    //height: 100%;
    //padding-top: 8px;
  }

  :deep(.el-checkbox) {
    margin-right: 10px;
  }

  :deep(.el-collapse-item__header) {
    height: auto;
    line-height: normal;
    padding: 8px 8px 8px 0;
    border: none;
    background: transparent;
    align-items: start;
  }

  :deep(.el-collapse-item__content) {
    padding-bottom: 0;
  }

  :deep(.el-radio) {
    --el-radio-font-size: 13px;
    margin-right: 12px;
  }
}

.sample-info-panel {
  // 样本信息是辅助栏，固定为紧凑宽度，避免挤压左侧列表时仍保留表单可读性。
  //min-width: 272px;
}

.receive-sample-no {
  width: 100px;
}

.receive-barcode {
  width: 270px;
}

.search-date-type {
  width: 100px;
}

.search-date-range {
  width: 250px;
}

.search-query-type {
  width: 100px;
}

.search-keyword {
  width: 270px;
}

.table-status-icon {
  width: 17px;
  height: 17px;
  flex-shrink: 0;
}

// 低分辨率时收紧左侧筛选区，避免顶部内容被挤出视口
@media (max-width: 1680px) {
  .receive-bar {
    gap: 8px;
    padding-top: 6px;
    padding-bottom: 6px;
  }

  .receive-sample-no {
    width: 88px;
  }

  .receive-barcode {
    width: 220px;
  }

  .search-bar {
    padding-left: 10px;
    padding-right: 10px;
  }

  .search-title {
    align-items: flex-start;
    gap: 8px 12px;
    flex-wrap: wrap;
    //padding-top: 4px;
    //padding-bottom: 4px;
    //margin-bottom: 4px;
  }

  .search-date-type {
    width: 88px;
  }

  .search-date-range {
    width: 220px;
  }

  .search-query-type {
    width: 88px;
  }

  .search-keyword {
    width: 220px;
  }

  .search-status-bar {
    padding-top: 6px;
  }

  .search-status-list {
    gap: 8px;
  }

  .search-status-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 4px;
    min-width: 0;
  }

  :deep(.el-checkbox) {
    margin-right: 8px;
  }

  :deep(.el-radio) {
    margin-right: 8px;
  }
}

.downOtherIcons {
  display: flex;
  align-items: center;

  .divBox {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
  }

  .titleSpan {
    color: var(--text-icon-font-gy-190-primary, rgba(0, 0, 0, 0.9));

    /* Body/Medium */
    font-family: "PingFang SC";
    font-size: 14px;
    font-style: normal;
    font-weight: 400;
    line-height: 22px;
    /* 157.143% */
    margin-left: 8px;
  }

  .imgStyle {
    width: 24px;
    height: 24px;
  }

  //   检验中
  .jyz_statusStyle {
    color: #4497a6;
    background: #d6f1f6;
  }

  //检验确认
  .jyqr_statusStyle {
    color: #4497a6;
    background: #d6f1f6;
  }

  //   初
  .chu_statusStyle {
    color: #2ba471;
    background: #c6f3d7;
  }

  //审核
  .shenhe_statusStyle {
    color: #fff;
    background: #2ba471;
  }

  //复查
  .fu_statusStyle {
    color: #e37318;
    background: #ffd9c2;
  }

  //反审
  .fanshen_statusStyle {
    color: #d54941;
    background: #ffd8d2;
  }

  //删除
  .delete_statusStyle {
    //褐色字
    color: #d54941;
    background: #ffd8d2;
  }

  //急诊
  .jz_statusStyle {
    color: #d54941;
    background: #ffd8d2;
    border-radius: 4px;
  }

  //阴性
  .yin_statusStyle {
    color: #fff;
    background: #2ba471;
  }

  //阳性
  .yang_statusStyle {
    color: #fff;
    background: #e37318;
  }
}

.bottom-status-legend {
  flex-wrap: nowrap;
  overflow: hidden;
}

.bottom-status-item {
  min-width: 0;
  flex: 1;
  overflow: hidden;
}

.bottom-status-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
