<!-- 首页 -->
<template>
  <div class="hisDom_home_out" v-if="false">
    <div class="flex flex-row">
      <el-radio-group v-model="radio" @change="handleRadioChange">
        <el-radio-button label="今日" value="1" />
        <el-radio-button label="本周" value="2" />
        <el-radio-button label="本月" value="3" />
      </el-radio-group>
    </div>

    <div class="flex flex-row mt-2 gap-4">
      <div class="sqtx justify-center items-center">
        <div class="flex flex-row gap-5 sqtx-font">
          <div class="flex mb-5">
            事前提醒(个)：
            <span class="font-bold">{{ auditInfoObj.before.totalNum }}</span>
          </div>
          <div class="flex">
            事前提醒金额(元)：
            <span class="font-bold">{{ auditInfoObj.before.totalAmt }}</span>
          </div>
        </div>
        <div class="flex flex-row text-[14px]">
          <div class="flex flex-col">
            <div>
              <img src="@/assets/image/dianzan.png" alt="图标" class="icon" />
              遵从提醒(个)
            </div>
            <div class="flex justify-center">{{ auditInfoObj.before.complianceNum }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>遵从率</div>
            <div class="flex justify-center">{{ auditInfoObj.before.complianceRate }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>遵从金额(元)</div>
            <div class="flex justify-center">{{ auditInfoObj.before.complianceAmt }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>遵从金额占比</div>
            <div class="flex justify-center">{{ auditInfoObj.before.complianceAmtProp }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>
              <img src="@/assets/image/jishi.png" alt="图标" class="icon" />
              处理中
            </div>
            <div class="flex justify-center">{{ auditInfoObj.before.processingNum }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>备注疑点</div>
            <div class="flex justify-center">{{ auditInfoObj.before.remarkNum }}</div>
          </div>
        </div>
      </div>

      <div class="sztx justify-center items-center">
        <div class="flex flex-row gap-5 sztx-font">
          <div class="flex mb-5">
            事中提醒(个)：
            <span class="font-bold">{{ auditInfoObj.middle.totalNum }}</span>
          </div>
          <div>
            事中提醒金额(元)：
            <span class="font-bold">{{ auditInfoObj.middle.totalAmt }}</span>
          </div>
        </div>
        <div class="flex flex-row text-[14px]">
          <div class="flex flex-col">
            <div>
              <img src="@/assets/image/dianzan.png" alt="图标" class="icon" />
              遵从提醒(个)
            </div>
            <div class="flex justify-center">{{ auditInfoObj.middle.complianceNum }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>遵从率</div>
            <div class="flex justify-center">{{ auditInfoObj.middle.complianceRate }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>遵从金额(元)</div>
            <div class="flex justify-center">{{ auditInfoObj.middle.complianceAmt }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>遵从金额占比</div>
            <div class="flex justify-center">{{ auditInfoObj.middle.complianceAmtProp }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>
              <img src="@/assets/image/jishi.png" alt="图标" class="icon" />
              处理中
            </div>
            <div class="flex justify-center">{{ auditInfoObj.middle.processingNum }}</div>
          </div>
          <div class="line m-[0px_20px]"></div>
          <div class="flex flex-col">
            <div>备注疑点</div>
            <div class="flex justif-ycenter">{{ auditInfoObj.middle.remarkNum }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="flex flex-row mt-4">
      <div class="flex flex-col">
        <div class="gzzl flex flex-col">
          <div class="title-font">规则总览</div>
          <div class="flex flex-row justify-between mt-3" style="align-content: space-between">
            <div class="flex flex-col">
              <span class="flex justify-center font-bold">{{ ruleObj.totalRuleCount }}</span>
              <span class="small-font">全部规则</span>
            </div>
            <div class="flex flex-col">
              <span class="flex justify-center font-bold">{{ ruleObj.builtInRuleCount }}</span>
              <span class="small-font">内置规则</span>
            </div>
            <div class="flex flex-col">
              <span class="flex justify-center font-bold">{{ ruleObj.customizeRuleCount }}</span>
              <span class="small-font">自定义规则</span>
            </div>
          </div>
        </div>
        <div class="kjrk flex flex-col box-border">
          <div class="title-font">快捷入口</div>
          <div class="flex flex-row flex-wrap gap-3 mt-3 w-full">
            <el-button @click="goToPreReminder" style="background: linear-gradient(180deg, #ffd480 0%, #f9b21a 100%)">
              <img src="@/assets/image/sqtx.png" alt="图片" class="image" />
              事前提醒
            </el-button>
            <el-button @click="goToInProgressReminder" style="background: linear-gradient(180deg, #fe96c6 0%, #f05aa0 100%)">
              <img src="@/assets/image/sztx.png" alt="图片" class="image" />
              事中提醒
            </el-button>
            <el-button style="background: linear-gradient(177.3deg, #77bfff -1.6%, #33a5ff 98.54%)">
              <img src="@/assets/image/shsh.png" alt="图片" class="image" />
              事后审核
            </el-button>
            <el-button @click="goToRuleManagement" style="background: linear-gradient(180deg, #96a3fa 0%, #6c7eff 100%)">
              <img src="@/assets/image/gzgl.png" alt="图片" class="image" />
              规则管理
            </el-button>
          </div>
        </div>
      </div>

      <div class="txqs">
        <div class="flex flex-col">
          <div class="title-font">提醒趋势</div>
          <div class="txqs-left flex flex-col justify-between">
            <div style="font-weight: 600; font-size: 14px; line-height: 24px">事前提醒金额(元)</div>
            <div style="font-family: Alibaba PuHuiTi 3; font-weight: 700; font-size: 24px; line-height: 24px; letter-spacing: -2px; color: #333333; margin: 8px 0px">
              {{ trendObj?.total?.beforeTotalAmt }}
            </div>
            <!-- <div class="flex flex-row items-center">
              <div style="font-weight: 400; font-size: 12px; line-height: 20px; color: #666666; margin-right: 12px">同比去年</div>
              <div style="">
                {{ 6105 }}
              </div>
              <img src="@/assets/image/decline.png" alt="图片" class="arrow" />
            </div> -->
            <div style="font-weight: 600; font-size: 14px; line-height: 24px; margin-top: 50px">事中提醒金额(元)</div>
            <div style="font-family: Alibaba PuHuiTi 3; font-weight: 700; font-size: 24px; line-height: 24px; letter-spacing: -2px; color: #333333; margin: 8px 0px">
              {{ trendObj?.total?.middleTotalAmt }}
            </div>
            <!-- <div class="flex flex-row items-center">
              <div style="font-weight: 400; font-size: 12px; line-height: 20px; color: #666666; margin-right: 12px">同比去年</div>
              <div style="">
                {{ 6105 }}
              </div>
              <img src="@/assets/image/rise.png" alt="图片" class="arrow" />
            </div> -->
          </div>
        </div>

        <!-- <div class="txqs-right" style="width: 600px; height: 400px"> -->
        <div class="flex flex-1">
          <div id="txqsEcharts"></div>
        </div>
      </div>
    </div>
    <div class="flex flex-1 flex-row mt-4" style="background: #ffffff; border-radius: 8px; padding: 0px 24px 14px 24px; box-shadow: 0px 2px 6px 0px #00000014">
      <div class="ksqk pt-5">
        <div class="title-font">科室情况</div>
        <div class="ksqk-left">
          <div style="font-weight: 600; font-size: 14px; line-height: 24px">事前提醒总数</div>
          <div style="font-family: Alibaba PuHuiTi 3; font-weight: 700; font-size: 24px; line-height: 24px; letter-spacing: -2px; color: #333333; margin: 8px 0px">
            {{ deptObj?.data?.total?.currentTotalNum }}
          </div>
          <div class="flex flex-row items-center" v-if="(deptObj?.data?.total?.numTrend == '1' || deptObj?.data?.total?.numTrend == '2') && radio2 != '4'">
            <div style="font-weight: 400; font-size: 12px; line-height: 20px; color: #666666; margin-right: 12px">{{ timeRangeText }}</div>
            <div :class="deptObj?.data?.total?.numTrend == '1' ? 'text-[#529B2E]' : deptObj?.data?.total?.numTrend == '2' ? 'text-[#C45656]' : ''">{{ deptObj?.data?.total?.numRate }}%</div>
            <img src="@/assets/image/rise.png" alt="图片" class="arrow" v-if="deptObj?.data?.total?.numTrend == '1'" />
            <img src="@/assets/image/decline.png" alt="图片" class="arrow" v-if="deptObj?.data?.total?.numTrend == '2'" />
          </div>
          <div style="font-weight: 600; font-size: 14px; line-height: 24px; margin-top: 20%">事前提醒金额(元)</div>
          <div style="font-family: Alibaba PuHuiTi 3; font-weight: 700; font-size: 24px; line-height: 24px; letter-spacing: -2px; color: #333333; margin: 8px 0px">
            {{ deptObj?.data?.total?.currentTotalAmt }}
          </div>
          <div class="flex flex-row items-center" v-if="(deptObj?.data?.total?.amtTrend == '1' || deptObj?.data?.total?.amtTrend == '2') && radio2 != '4'">
            <div style="font-weight: 400; font-size: 12px; line-height: 20px; color: #666666; margin-right: 12px">{{ timeRangeText }}</div>
            <div :class="deptObj?.data?.total?.amtTrend == '1' ? 'text-[#529B2E]' : deptObj?.data?.total?.amtTrend == '2' ? 'text-[#C45656]' : ''">{{ deptObj?.data?.total?.amtRate }}%</div>
            <img src="@/assets/image/rise.png" alt="图片" class="arrow" v-if="deptObj?.data?.total?.amtTrend == '1'" />
            <img src="@/assets/image/decline.png" alt="图片" class="arrow" v-if="deptObj?.data?.total?.amtTrend == '2'" />
          </div>
        </div>
      </div>
      <div class="w-[100%]" id="bottomEchartsContainer">
        <div id="bottomEcharts"></div>
        <!--        <div class="button-group" :style="{ right: isDatepickerVisible ? '40%' : '20%' }">-->
        <div class="button-group" :class="getElementSize('right-[15%]', 'right-[30%]')">
          <!--          <el-button class="btn" @click="changeTimeRange('today')">今日</el-button>-->
          <!--          <el-button class="btn" @click="changeTimeRange('week')">本周</el-button>-->
          <!--          <el-button class="btn" @click="changeTimeRange('month')">本月</el-button>-->
          <!--          <el-button class="btn" @click="toggleDatepicker">自定义</el-button>-->
          <el-radio-group v-model="radio2" @change="handleRadioChange2" :size="getElementSize('default', 'small')">
            <el-radio-button label="今日" value="1" />
            <el-radio-button label="本周" value="2" />
            <el-radio-button label="本月" value="3" />
            <el-radio-button label="自定义" value="4" />
          </el-radio-group>
          <el-date-picker
            :size="getElementSize('default', 'small')"
            v-if="radio2 === '4'"
            class="w-[250px] ml-[12px]"
            v-model="dateRange"
            unlink-panels
            type="daterange"
            range-separator="~"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            @change="getData3()"
          ></el-date-picker>
        </div>
      </div>
    </div>
  </div>
  <div v-else>
    <!-- 首页
    <el-button @click="refToken">刷新token</el-button> -->
  </div>
</template>
<script setup>
import { refreshToken } from "@/api/api";
const refToken = () => {
  refreshToken();
};
</script>
<!-- <script setup>
import { ref, onMounted, onUnmounted, watch, computed } from "vue";
import * as echarts from "echarts";
import { useRouter } from "vue-router";
import { nextTick } from "vue";
import { cloneDeep } from "lodash";
import { ElMessage, ElLoading } from "element-plus";
// import Big from "big.js";
import { queryAuditInfo, queryAuditTrend, queryAuditDeptInfo, queryRule } from "@/api/home/index.js";
import { useSso } from "@/stores/sso.js";

const ssoStore = useSso();
let loadingInstance = null; // 保存 loading 实例
// 显示全屏 loading
const showLoading = (message = "加载中...") => {
  if (!loadingInstance) {
    loadingInstance = ElLoading.service({
      lock: true,
      text: message,
      background: "rgba(0, 0, 0, 0.7)"
    });
  }
};
// 隐藏全屏 loading
const hideLoading = () => {
  if (loadingInstance) {
    loadingInstance.close();
    loadingInstance = null;
  }
};

// 页面跳转
const router = useRouter();

const goToPreReminder = () => {
  router.push({ name: "shgl_sqtx" }); // 跳转到事前提醒页面
};

const goToInProgressReminder = () => {
  router.push({ name: "shgl_sztx" }); // 跳转到事中提醒页面
};

const goToRuleManagement = () => {
  router.push({ name: "gzgl_gzgl" }); // 跳转到规则管理页面
};
// 日期选择器
const dateRange = ref([]);
const isDatepickerVisible = ref(false);

const toggleDatepicker = () => {
  isDatepickerVisible.value = !isDatepickerVisible.value;
  if (isDatepickerVisible.value) {
    radio2.value = "4";
  }
};
const radio = ref("1");
const handleRadioChange = (e) => {
  getData1();
};
// 添加时间范围变量
const radio2 = ref("1");
const handleRadioChange2 = (e) => {
  if (e != "4") {
    dateRange.value = [];
    getData3();
  } else {
    if (dateRange.value.length > 0) {
      getData3();
    } else {
      ElMessage.warning("请选择自定义时间范围");
    }
  }
};

// 计算属性，返回对应的文本
const timeRangeText = computed(() => {
  switch (radio2.value) {
    case "1":
      return "比上日";
    case "2":
      return "比上周";
    case "3":
      return "比上月";
    default:
      return "";
  }
});

// 图表
let myChart = null;
let myChart2 = null;

const labelOption = {};
const txqsOption = {
  grid: {
    show: false, //是否显示直角坐标系网格
    top: "12%",
    right: "0.5%",
    bottom: "8%",
    left: "5%"
  },
  tooltip: {
    trigger: "item",
    axisPointer: {
      type: "shadow"
    }
  },
  legend: {
    data: ["事前提醒金额", "事中提醒金额", "事后审核金额"],
    orient: "horizontal", // 横向排列
    right: "7%",
    itemWidth: 12, // 设置宽度
    itemHeight: 12, // 设置高度
    itemGap: 12, // 设置两个legend之间的间距
    textStyle: {
      // 新增垂直对齐配置
      verticalAlign: "middle" // 文字垂直居中对齐
    },
    style: {
      fill: "#333333", // 文字颜色
      fontSize: 12,
      fontFamily: "PingFang SC"
    }
  },
  graphic: [
    {
      type: "text",
      left: true,
      top: "1%",
      style: {
        text: "单位：元",
        fill: "#333333",
        fontSize: 14,
        fontFamily: "PingFang SC"
      }
    }
  ],
  xAxis: [
    {
      type: "category",
      axisTick: { show: false },
      data: ["2012年1月", "2013年1月", "2014年1月", "2015年1月"]
    }
  ],
  yAxis: [
    {
      type: "value",
      axisLabel: {
        show: true,
        color: "#333333"
      },
      splitLine: {
        lineStyle: {
          type: "dashed", //网格线为虚线
          color: "#ccc"
        }
      }
    }
  ],
  series: [
    {
      name: "事前提醒金额",
      type: "bar",
      barWidth: 16,
      label: labelOption,
      emphasis: {
        focus: "series"
      },
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#A9E3FC" },
          { offset: 1, color: "#3562EC" }
        ])
      },
      data: [320, 332]
    },
    {
      name: "事中提醒金额",
      type: "bar",
      barWidth: 16,
      label: labelOption,
      emphasis: {
        focus: "series"
      },
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#9EEBEB" },
          { offset: 1, color: "#33CFCF" }
        ])
      },
      data: [320, 332]
    },
    {
      name: "事后审核金额",
      type: "bar",
      barWidth: 16,
      label: labelOption,
      emphasis: {
        focus: "series"
      },
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#FFE6AF" },
          { offset: 1, color: "#FDBC43" }
        ])
      },
      data: [320, 332]
    }
  ]
};

const botEchartsOption = {
  tooltip: {
    trigger: "item",
    axisPointer: {
      type: "shadow"
    },
    show: true,
    color: "red" // 若需要 tooltip 背景色为红色
  },
  grid: {
    show: false,
    top: "20%",
    right: 40,
    bottom: "7%",
    left: "2%"
  },
  legend: {
    top: "4.5%",
    data: ["提醒总数", "遵从总数", "遵从率"],
    orient: "horizontal", // 设置横向排列
    right: "5%",
    itemWidth: 12, // 设置宽度
    itemHeight: 12, // 设置高度
    itemGap: 12, // 设置两个legend之间的间距
    textStyle: {
      // 新增垂直对齐配置
      verticalAlign: "middle", // 文字垂直居中对齐
      lineHeight: 12, // 关键：行高与图标高度一致
      fontSize: 12, // 字号与图标高度匹配
      fontFamily: "PingFang SC",
      color: "#333333" // 文字颜色
    }
  },
  graphic: [
    {
      type: "text",
      right: true,
      top: "5.5%",
      style: {
        right: "6%",
        text: "单位：元",
        fill: "#333333",
        fontSize: 14,
        fontFamily: "PingFang SC"
      }
    }
  ],
  xAxis: [
    {
      type: "category",
      data: ["A类", "B类", "C类", "D类", "E类", "F类", "G类", "H类"],
      axisLabel: {
        show: true,
        color: "#333333"
      },
      axisTick: {
        show: false //隐藏刻度线
      }
    }
  ],
  yAxis: [
    {
      type: "value",
      // interval: 50, // y轴 两刻度之间的差值
      // barWidth: '35%',
      axisLabel: {
        color: "#333333"
        // formatter: '{value} 个'
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: ["#ccc"],
          type: "dashed"
        }
      }
    },
    {
      type: "value",
      position: "right",
      axisLabel: {
        formatter: "{value}%", // 添加百分比符号
        color: "#333333"
      },
      min: 0, // 强制最小值为0%
      max: 100, // 强制最大值为100%
      splitLine: {
        show: false
      }
    }
  ],
  series: [
    {
      name: "提醒总数",
      type: "bar",
      barWidth: "16",
      label: labelOption,
      emphasis: {
        focus: "series"
      },
      data: [40, 50, 60, 65, 54, 65, 60, 50],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#A9E3FC" },
          { offset: 1, color: "#3562EC" }
        ])
      }
    },
    {
      name: "遵从总数",
      type: "bar",
      barWidth: "16",
      label: labelOption,
      emphasis: {
        focus: "series"
      },
      data: [40, 50, 60, 65, 54, 65, 60, 50],
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#9EEBEB" },
          { offset: 1, color: "#33CFCF" }
        ])
      }
    },
    {
      name: "遵从率",
      type: "line",
      yAxisIndex: 1, // 绑定到右侧轴
      barWidth: "16",
      label: labelOption,
      symbol: "circle",
      symbolSize: 10,
      smooth: true,
      emphasis: {
        focus: "series"
      },
      data: [35, 62, 84, 52, 44, 96, 78, 66],
      itemStyle: {
        color: "#E6A23C"
      }
    }
  ]
};

// 添加自适应
const resizeHandler = () => {
  myChart?.resize();
  myChart2?.resize();
};

const initCharts1 = (option = null) => {
  const chartDom = document.getElementById("txqsEcharts");
  myChart = echarts.init(chartDom);
  myChart.setOption(option || txqsOption);
};
const initCharts2 = (option = null) => {
  const chartDom2 = document.getElementById("bottomEcharts");
  myChart2 = echarts.init(chartDom2);
  myChart2.setOption(option || botEchartsOption);
};
const auditInfoObj = ref({
  before: {},
  middle: {}
});
const ruleObj = ref({});
const deptObj = ref({});
const trendObj = ref({});
const getData1 = () => {
  const params = {
    medinsId: ssoStore.ssoData.data?.medinsId,
    timeType: radio.value
  };
  showLoading();
  queryAuditInfo(params)
    .then((res) => {
      auditInfoObj.value = cloneDeep(res.data.data);
    })
    .finally(() => {
      hideLoading();
    });
};
const getData2 = () => {
  const params = {
    medinsId: ssoStore.ssoData.data?.medinsId,
    timeType: radio.value
  };
  queryAuditTrend(params).then((res) => {
    trendObj.value = cloneDeep(res.data.data);
    const option = {
      grid: {
        show: false, //是否显示直角坐标系网格
        top: "12%",
        right: "0.5%",
        bottom: "8%",
        left: "5%"
      },
      tooltip: {
        trigger: "item",
        axisPointer: {
          type: "shadow"
        }
      },
      legend: {
        data: res.data.data.legend,
        orient: "horizontal", // 横向排列
        right: "7%",
        itemWidth: 12, // 设置宽度
        itemHeight: 12, // 设置高度
        itemGap: 12, // 设置两个legend之间的间距
        textStyle: {
          // 新增垂直对齐配置
          verticalAlign: "middle" // 文字垂直居中对齐
        },
        style: {
          fill: "#333333", // 文字颜色
          fontSize: 12,
          fontFamily: "PingFang SC"
        }
      },
      graphic: [
        {
          type: "text",
          left: true,
          top: "1%",
          style: {
            text: "单位：元",
            fill: "#333333",
            fontSize: 14,
            fontFamily: "PingFang SC"
          }
        }
      ],
      xAxis: [
        {
          type: "category",
          axisTick: { show: false },
          data: res.data.data.xAxis
        }
      ],
      yAxis: [
        {
          type: "value",
          axisLabel: {
            show: true,
            color: "#333333"
          },
          splitLine: {
            lineStyle: {
              type: "dashed", //网格线为虚线
              color: "#ccc"
            }
          }
        }
      ],
      series: [
        {
          name: "事前提醒金额",
          type: "bar",
          barWidth: 16,
          label: labelOption,
          emphasis: {
            focus: "series"
          },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "#A9E3FC" },
              { offset: 1, color: "#3562EC" }
            ])
          },
          // data: res.data.data.series.map((el) => el.beforeAmt).filter(Boolean)
          data: res.data.data.series.map((el) => el.beforeAmt)
        },
        {
          name: "事中提醒金额",
          type: "bar",
          barWidth: 16,
          label: labelOption,
          emphasis: {
            focus: "series"
          },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "#9EEBEB" },
              { offset: 1, color: "#33CFCF" }
            ])
          },
          // data: res.data.data.series.map((el) => el.middleAmt).filter(Boolean)
          data: res.data.data.series.map((el) => el.middleAmt)
        },
        {
          name: "事后审核金额",
          type: "bar",
          barWidth: 16,
          label: labelOption,
          emphasis: {
            focus: "series"
          },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "#FFE6AF" },
              { offset: 1, color: "#FDBC43" }
            ])
          },
          // data: res.data.data.series.map((el) => el.afterAmt).filter(Boolean)
          data: res.data.data.series.map((el) => el.afterAmt)
        }
      ]
    };
    initCharts1(option);
  });
};
const getData3 = () => {
  const params = {
    medinsId: ssoStore.ssoData.data?.medinsId,
    // medinsId:'1',
    timeType: radio2.value,
    startTime: radio2.value == 4 ? dateRange.value && dateRange.value.length && dateRange.value[0] + " 00:00:00" : null,
    endTime: radio2.value == 4 ? dateRange.value && dateRange.value.length && dateRange.value[1] + " 23:59:59" : null
    // auditLink:'1'
  };
  showLoading();
  queryAuditDeptInfo(params)
    .then((res) => {
      const option = {
        tooltip: {
          trigger: "item",
          axisPointer: {
            type: "shadow"
          },
          show: true,
          color: "red" // 若需要 tooltip 背景色为红色
        },
        grid: {
          show: false,
          top: "20%",
          right: 40,
          bottom: "7%",
          left: "2%"
        },
        legend: {
          top: "4.5%",
          data: res.data.data.legend,
          orient: "horizontal", // 设置横向排列
          right: "5%",
          itemWidth: 12, // 设置宽度
          itemHeight: 12, // 设置高度
          itemGap: 12, // 设置两个legend之间的间距
          textStyle: {
            // 新增垂直对齐配置
            verticalAlign: "middle", // 文字垂直居中对齐
            lineHeight: 12, // 关键：行高与图标高度一致
            fontSize: 12, // 字号与图标高度匹配
            fontFamily: "PingFang SC",
            color: "#333333" // 文字颜色
          }
        },
        graphic: [
          {
            type: "text",
            left: true,
            top: "5.5%",
            style: {
              right: "6%",
              text: res.data.data.yAxisName,
              fill: "#333333",
              fontSize: 14,
              fontFamily: "PingFang SC"
            }
          }
        ],
        xAxis: [
          {
            type: "category",
            data: res.data.data.xAxis,
            axisLabel: {
              show: true,
              color: "#333333"
            },
            axisTick: {
              show: false //隐藏刻度线
            }
          }
        ],
        yAxis: [
          {
            type: "value",
            // interval: 50, // y轴 两刻度之间的差值
            // barWidth: '35%',
            axisLabel: {
              color: "#333333"
              // formatter: '{value} 个'
            },
            splitLine: {
              show: true,
              lineStyle: {
                color: ["#ccc"],
                type: "dashed"
              }
            }
          },
          {
            type: "value",
            position: "right",
            axisLabel: {
              formatter: "{value}%", // 添加百分比符号
              color: "#333333"
            },
            min: 0, // 强制最小值为0%
            max: 100, // 强制最大值为100%
            splitLine: {
              show: false
            }
          }
        ],
        series: [
          {
            name: "提醒总数",
            type: "bar",
            barWidth: "16",
            label: labelOption,
            emphasis: {
              focus: "series"
            },
            // data: res.data.data.series.map((el) => el.totalNum).filter(Boolean),
            data: res.data.data.series.map((el) => el.totalNum),
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#A9E3FC" },
                { offset: 1, color: "#3562EC" }
              ])
            }
          },
          {
            name: "遵从总数",
            type: "bar",
            barWidth: "16",
            label: labelOption,
            emphasis: {
              focus: "series"
            },
            // data: res.data.data.series.map((el) => el.complianceNum).filter(Boolean),
            data: res.data.data.series.map((el) => el.complianceNum),
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "#9EEBEB" },
                { offset: 1, color: "#33CFCF" }
              ])
            }
          },
          {
            name: "遵从率",
            type: "line",
            yAxisIndex: 1, // 绑定到右侧轴
            barWidth: "16",
            label: labelOption,
            symbol: "circle",
            symbolSize: 10,
            smooth: true,
            emphasis: {
              focus: "series"
            },
            data: res.data.data.series.map((el) => Number(el.complianceRate) * 100 + "%").filter(Boolean),
            itemStyle: {
              color: "#E6A23C"
            }
          }
        ]
      };
      initCharts2(option);
      deptObj.value = cloneDeep(res.data);
      if (deptObj.value?.data?.total?.numRate) {
        deptObj.value.data.total.numRate = Big(deptObj.value.data.total.numRate).times(100);
      }
      if (deptObj.value?.data?.total?.amtRate) {
        deptObj.value.data.total.amtRate = Big(deptObj.value.data.total.amtRate).times(100);
      }
    })
    .finally(() => {
      hideLoading();
    });
};
const getData4 = () => {
  const params = {
    medinsId: ssoStore.ssoData.data?.medinsId,
    timeType: radio.value
  };
  queryRule(params).then((res) => {
    console.log("res", res);
    ruleObj.value = cloneDeep(res.data);
  });
};
// 获取屏幕宽度以调整分页器size
const getElementSize = (defaultData = "", smallData = "") => {
  // 获取屏幕分辨率
  const { width } = window.screen;
  if (width >= 1920) {
    return defaultData;
  } else {
    return smallData;
  }
};
onMounted(() => {
  Promise.all([getData1(), getData2(), getData3(), getData4()]);
  // initCharts2()
  window.addEventListener("resize", resizeHandler);
});

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener("resize", resizeHandler);
  myChart?.dispose();
  myChart2?.dispose();
});
</script>

<style scoped lang="scss">
:deep(.el-space__item) {
  span {
    display: block;
    height: 200px;
  }
}

.hisDom_home_out {
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 8px 16px;

  .el-button {
    margin: 0;
  }

  .icon {
    width: 13px;
    height: 12px;
    margin-right: 4px;
  }

  .image {
    width: 34px;
    height: 34px;
    margin-right: 12px;
  }

  .arrow {
    width: 12px;
    height: 12px;
    margin-top: 4px;
    margin-left: 5px;
  }
  .sqtx,
  .sztx {
    display: flex;
    flex-direction: column;
    flex: 1;
    height: 136px;
    border-radius: 8px;
    /* border-width: 1px; */

    background: linear-gradient(2.78deg, #fcfdff 2.11%, #9fbfff 122.48%, #9fbfff 124.31%);
    border: 1px solid;
    box-shadow: 0px 4px 4px 0px rgba(53, 98, 236, 0.1);

    &.sqtx {
      .line {
        width: 1px;
        height: 44px;
        border-right-width: 1px;
        background: linear-gradient(180deg, rgba(121, 154, 255, 0) 0%, #94aefc 51%, rgba(121, 154, 255, 0) 100%);
      }

      border-image-source: linear-gradient(
        91.7deg,
        rgba(182, 200, 255, 0.2) 1.44%,
        rgba(85, 127, 254, 0.2) 4.14%,
        rgba(189, 205, 251, 0.2) 51.97%,
        rgba(182, 200, 255, 0.2) 83.68%,
        rgba(85, 127, 254, 0.2) 100.52%
      );

      .sqtx-font {
        font-size: 16px;
        color: #3562ec;
        text-align: center;
      }
    }

    &.sztx {
      .line {
        width: 1px;
        height: 44px;
        border-right-width: 1px;
        background: linear-gradient(180deg, rgba(169, 227, 252, 0) 0%, #33cfcf 51%, rgba(169, 227, 252, 0) 100%);
      }

      .sztx-font {
        font-size: 16px;
        color: #06cccc;
        line-height: 20px;
        text-align: center;
      }

      background: linear-gradient(2.78deg, #fcfdff 2.11%, #c1fbfb 122.48%, #c1fbfb 124.31%);
      border-image-source: linear-gradient(
        91.7deg,
        rgba(193, 251, 251, 0.3) 1.44%,
        rgba(51, 207, 207, 0.3) 4.14%,
        rgba(193, 251, 251, 0.3) 51.97%,
        rgba(193, 251, 251, 0.3) 83.68%,
        rgba(51, 207, 207, 0.3) 100.52%
      );
      box-shadow: 0px 4px 4px 0px #45e5e51a;
    }
  }

  .title-font {
    height: 20px;
    font-weight: 600;
    font-size: 18px;
    line-height: 20px;
  }

  .small-font {
    //width: 56px;
    height: 22px;
    font-weight: 400;
    font-size: 14px;
    line-height: 22px;
    text-align: center;
    color: #666666;
  }

  .gzzl {
    width: 440px;
    height: 134px;
    padding: 24px;
    justify-content: space-between;
    border-radius: 12px;
    border-width: 1px;
    align-content: space-between;
    background: linear-gradient(180deg, #edf4ff 0%, #ffffff 20.06%);
    border: 1px solid #ffffff;
    box-shadow: 0px 2px 6px 0px #00000014;
  }

  .kjrk {
    width: 440px;
    height: 217px;
    margin-top: 16px;
    border-radius: 12px;
    border-width: 1px;
    padding: 24px;
    background: linear-gradient(180deg, #edf4ff 0%, #ffffff 20.06%);
    border: 1px solid #ffffff;
    box-shadow: 0px 2px 6px 0px #00000014;

    .el-button {
      min-width: calc(50% - 6px);
      height: 62.5px;
      gap: 12px;
      border-radius: 8px;
      font-weight: 500;
      font-size: 14px;
      line-height: 100%;
      color: #ffffff;
    }
  }

  .txqs {
    display: flex;
    flex-direction: row;
    flex: 1;
    height: 367px;
    margin-left: 16px;
    border-radius: 8px;
    padding: 20px 24px 8px 24px;
    box-shadow: 0px 2px 6px 0px #00000014;

    .txqs-left {
      width: 186px;
      height: 288px;
      border-radius: 8px;
      padding: 20px 20px 21.5px 20px;
      margin-top: 17.5px;
      background: #f7f8fa;
    }

    #txqsEcharts {
      display: flex;
      flex-direction: row;
      flex: 1;
      height: 335px;
      margin: 0px 0px 8px 14px;
    }
  }

  .ksqk {
    display: flex;
    flex-direction: column;
    height: 100%;

    .ksqk-left {
      width: 171px;
      height: 100%;
      border-radius: 8px;
      padding: 30px 20px 20px;
      margin-top: 18px;
      background: #f7f8fa;
    }
  }
  #bottomEchartsContainer {
    position: relative;
    display: flex;
    flex-direction: row;
    margin: 0px 0px 4px 20px;
    height: 100%;
    min-height: 300px;
  }

  #bottomEcharts {
    display: flex;
    flex-direction: row;
    flex: 1;
    margin: 0px 0px 8px 20px;
    height: 100%;
  }
  .button-group {
    display: flex;
    flex-direction: row;
    position: absolute;
    //right: 30%;
    top: 3.5%;
    z-index: 10;
    transition: right 0.3s ease; /* 添加平滑过渡效果 */
  }
  .datepicker-container {
    position: absolute;
    right: 20%;
    background: white;
    top: 0;
    z-index: 11;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
  }
}
</style> -->
