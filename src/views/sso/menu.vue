<!--
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-20 16:28:31
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-01 10:20:42
 * @FilePath: \hisDom\src\views\sso\menu.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup>
import { ref, reactive, onMounted, nextTick, watch } from "vue";
import router from "@/router";
import { useRoute } from "vue-router";
import { useSso } from "@/stores/sso.js";
const ssoStore = useSso();
const route = useRoute();
let outref = ref(null);
/** 原始静态路由 */
let state = reactive({
  menuData: [
    {
      path: "/sskb",
      name: "sskb",
      redirect: "/sskb/mrzl",
      sort: 1,
      meta: { title: "手术看板" },
      children: [
        { path: "/sskb/mrzl", name: "sskb_mrzl", meta: { title: "每日总览" } },
        { path: "/sskb/sjkb", name: "sskb_sjkb", meta: { title: "数据看板" } }
      ]
    },
    {
      path: "/ssgl",
      name: "ssgl",
      redirect: "/ssgl/hzgl",
      sort: 2,
      meta: { title: "手术管理" },
      children: [
        { path: "/ssgl/hzgl", name: "ssgl_hzgl", meta: { title: "患者管理" } },
        { path: "/ssgl/sspc", name: "ssgl_sspc", meta: { title: "手术排程" } },
        { path: "/ssgl/pblb", name: "ssgl_pblb", meta: { title: "排班列表" } },
        { path: "/ssgl/ssjl", name: "ssgl_ssjl", meta: { title: "手术记录" } },
        { path: "/ssgl/ssjlb", name: "ssgl_ssjlb", meta: { title: "手术间列表" } }
      ]
    },
    { path: "/smtz", name: "smtz", redirect: "/smtz/szjczl", sort: 3, meta: { title: "生命体征" }, children: [{ path: "/smtz/szjczl", name: "smtz_szjczl", meta: { title: "术中监测总览" } }] },
    {
      path: "/ys",
      name: "ys",
      redirect: "/ys/mzdjl",
      sort: 4,
      meta: { title: "医生" },
      children: [
        { path: "/ys/mzdjl", name: "ys_mzdjl", meta: { title: "麻醉记录单", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/mzhfsjl", name: "ys_mzhfsjl", meta: { title: "麻醉术后访视记录", hospital_code: ["H65402100018", "H65402100014"] } },
        { path: "/ys/mzzqtys", name: "ys_mzzqtys", meta: { title: "麻醉知情同意书", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/mzqfsjl", name: "ys_mzqfsjl", meta: { title: "麻醉术前访视记录", hospital_code: ["H65402100018", "H65402100014"] } },
        { path: "/ys/mzjh", name: "ys_mzjh", meta: { title: "麻醉计划", hospital_code: ["H65402100018", "H65402100014"] } },
        { path: "/ys/zxjmcczghxldlxjczqtys", name: "ys_zxjmcczghxldlxjczqtys", meta: { title: "中心静脉穿刺置管和血流动力学监测知情同意书", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/sjmcczgszqtys", name: "ys_sjmcczgszqtys", meta: { title: "深静脉穿刺置管术知情同意书", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/bgmzfsdjb", name: "ys_bgmzfsdjb", meta: { title: "变更麻醉方式登记表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/mzjzd", name: "ys_mzjzd", meta: { title: "麻醉记账单", hospital_code: ["H65402100019", "H65402100018", "H65402100014"], type: "doctor" } },
        { path: "/ys/mzblsjbgb", name: "ys_mzblsjbgb", meta: { title: "麻醉不良事件报告表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/mzxj", name: "ys_mzxj", meta: { title: "麻醉小结", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/ssfxpgb", name: "ys_ssfxpgb", meta: { title: "手术风险评估表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/ssaqhcb", name: "ys_ssaqhcb", meta: { title: "手术安全核查表", hospital_code: ["H65402100018", "H65402100014"] } },
        { path: "/ys/mzxgpdb", name: "ys_mzxgpdb", meta: { title: "麻醉效果评定表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/zfxmzqtys", name: "ys_zfxmzqtys", meta: { title: "自费项目知情同意书", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/shztjld", name: "ys_shztjld", meta: { title: "术后镇痛记录单", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/fmztjld", name: "ys_fmztjld", meta: { title: "分娩镇痛记录单", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/sshzlmzfsjjld", name: "ys_sshzlmzfsjjld", meta: { title: "舒适化诊疗麻醉访视及记录单", hospital_code: ["H65402100018", "H65402100014"] } },
        { path: "/ys/fmztymzzqtys", name: "ys_fmztymzzqtys", meta: { title: "分娩阵痛与麻醉知情同意书", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/mzypzqtys_rmyy", name: "ys_mzypzqtys_rmyy", meta: { title: "麻醉药品、第一类精神药品使用知情同意书", hospital_code: ["H65402100014"] } },
        { path: "/ys/ssxyzpzlzqtys", name: "ys_ssxyzpzlzqtys", meta: { title: "输血,血液制品治疗知情同意书", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/ys/", name: "wtjczqtys", meta: { title: "无痛检查（中深度）知情同意书", hospital_code: ["H65402100014"] } }
      ]
    },
    {
      path: "/hs",
      name: "hs",
      redirect: "/ys/sstzd",
      sort: 5,
      meta: { title: "护士" },
      children: [
        { path: "/hs/sshljld_xz", name: "hs_sshljld_xz", meta: { title: "手术护理记录单", hospital_code: ["H65402100014"] } },
        { path: "/hs/ssjzd_ws", name: "hs_ssjzd_ws", meta: { title: "手术记账单（文书）", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/hs/mzjld", name: "hs_mzjld", meta: { title: "麻醉记账单", hospital_code: ["H65402100014"] } },
        { path: "/hs/cornfxpgb", name: "hs_cornfxpgb", meta: { title: "CORN术中获取性压力性损伤风险评估量表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/hs/fssjld", name: "hs_fssjld", meta: { title: "复苏室记录单" } },
        { path: "/hs/ssjzd", name: "hs_ssjzd", meta: { title: "手术记账", type: "nurse", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/hs/sssqfsjld", name: "hs_sssqfsjld", meta: { title: "手术室术前访视记录单", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/hs/sshcjfd_rmys", name: "sshcjfd_rmys", meta: { title: "手术耗材计费单", hospital_code: ["H65402100014"] } },
        { path: "/hs/ssbwbjzxlcjb", name: "hs_ssbwbjzxlcjb", meta: { title: "手术部位标记执行率查检表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/hs/hlaqblsjbgb", name: "hs_hlaqblsjbgb", meta: { title: "护理（安全）不良事件报告表", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } },
        { path: "/hs/sstzd", name: "hs_sstzd", meta: { title: "手术通知单", hospital_code: ["H65402100019", "H65402100018", "H65402100014"] } }
      ]
    },
    {
      path: "/rj",
      name: "rj",
      redirect: "/ys/rjssmzzqtys",
      sort: 5,
      meta: { title: "日间" },
      children: [
        { path: "/ys/rjssmzzqtys", name: "ys_rjssmzzqtys", meta: { title: "日间手术麻醉知情同意书" } },
        { path: "/ys/rjssrsxsrcyjlmb", name: "ys_rjssrsxsrcyjlmb", meta: { title: "日间手术24小时入出院记录模板" } },
        { path: "/ys/rjssrypgdmb", name: "ys_rjssrypgdmb", meta: { title: "日间手术入院评估单模板" } },
        { path: "/ys/rjsscypgdmbcr", name: "ys_rjsscypgdmbcr", meta: { title: "日间手术出院评估单模板(成人)" } },
        { path: "/ys/rjsscypgdmbet", name: "ys_rjsscypgdmbet", meta: { title: "日间手术出院评估单模板(儿童)" } },
        { path: "/ys/rjssmzmzfxpgbgdmb", name: "ys_rjssmzmzfxpgbgdmb", meta: { title: "日间手术麻醉门诊风险评估报告单模板" } },
        { path: "/ys/sqtlmbrjss", name: "ys_sqtlmbrjss", meta: { title: "术前讨论模板(日间手术)" } },
        { path: "/ys/ssjshscbcjlmbrjss", name: "ys_ssjshscbcjlmbrjss", meta: { title: "手术及术后首次病程记录模板(日间手术)" } },
        { path: "/ys/rjsshljldmb", name: "ys_rjsshljldmb", meta: { title: "日间手术护理记录单模板" } }
      ]
    },
    {
      path: "/bagl",
      name: "bagl",
      redirect: "/bagl/bagl",
      sort: 6,
      meta: { title: "病案管理" },
      children: [
        { path: "/bagl/bagl", name: "bagl_bagl", meta: { title: "病案管理" } },
        { path: "/bagl/bajs", name: "bagl_bajs", meta: { title: "病案检索" } },
        { path: "/bagl/bafx", name: "bagl_bafx", meta: { title: "病案分析" } }
      ]
    },
    {
      path: "/tj",
      name: "tj",
      redirect: "/tj/mzgzltj/mztj",
      sort: 6,
      meta: { title: "统计" },
      children: [
        {
          path: "/tj/mzgzltj",
          name: "tj_mzgzltj",
          redirect: "/tj/mzgzltj/mztj",
          meta: { title: "麻醉工作量统计" },
          children: [
            { path: "/tj/mzgzltj/mztj", name: "tj_mzgzltj_mztj", meta: { title: "麻醉统计" } },
            { path: "/tj/mzgzltj/hsgzl", name: "tj_mzgzltj_hsgzl", meta: { title: "护士工作量" } },
            { path: "/tj/mzgzltj/mzysgzl", name: "tj_mzgzltj_mzysgzl", meta: { title: "麻醉医生工作量" } },
            { path: "/tj/mzgzltj/kstj", name: "tj_mzgzltj_kstj", meta: { title: "科室统计" } },
            { path: "/tj/mzgzltj/fsstj", name: "tj_mzgzltj_fsstj", meta: { title: "复苏室统计" } },
            { path: "/tj/mzgzltj/fssbrqxtj", name: "tj_mzgzltj_fssbrqxtj", meta: { title: "复苏室病人去向统计" } },
            { path: "/tj/mzgzltj/sssbrqxtj", name: "tj_mzgzltj_sssbrqxtj", meta: { title: "手术室病人去向统计" } },
            { path: "/tj/mzgzltj/blsjtj", name: "tj_mzgzltj_blsjtj", meta: { title: "不良事件统计" } },
            { path: "/tj/mzgzltj/mzfsggtj", name: "tj_mzgzltj_mzfsggtj", meta: { title: "麻醉方式更改统计" } }
          ]
        },
        {
          path: "/tj/fxjctj",
          name: "tj_fxjctj",
          redirect: "/tj/fxjctj/ssjsyjgtj",
          meta: { title: "分析决策统计" },
          children: [
            { path: "/tj/fxjctj/ssjsyjgtj", name: "tj_fxjctj_ssjsyjgtj", meta: { title: "手术间使用间隔统计" } },
            { path: "/tj/fxjctj/hzzhtj", name: "tj_fxjctj_hzzhtj", meta: { title: "患者综合统计" } },
            { path: "/tj/fxjctj/asafjtj", name: "tj_fxjctj_asafjtj", meta: { title: "ASA分级统计" } },
            { path: "/tj/fxjctj/sslxtj", name: "tj_fxjctj_sslxtj", meta: { title: "手术类型统计" } },
            { path: "/tj/fxjctj/hztwjctj", name: "tj_fxjctj_hztwjctj", meta: { title: "患者体温监测统计" } },
            { path: "/tj/fxjctj/ssxxtj", name: "tj_fxjctj_ssxxtj", meta: { title: "手术信息统计" } },
            { path: "/tj/fxjctj/yytj", name: "tj_fxjctj_yytj", meta: { title: "用药统计" } },
            { path: "/tj/fxjctj/yxtj", name: "tj_fxjctj_yxtj", meta: { title: "用血统计" } },
            { path: "/tj/fxjctj/mjcf", name: "tj_fxjctj_mjcf", meta: { title: "麻精处方" } }
          ]
        },
        {
          path: "/tj/hstj",
          name: "tj_hstj",
          redirect: "/tj/hstj/gksssl",
          meta: { title: "护士统计" },
          children: [
            { path: "/tj/hstj/gksssl", name: "tj_hstj_gksssl", meta: { title: "各科室手术量" } },
            { path: "/tj/hstj/ssldb", name: "tj_hstj_ssldb", meta: { title: "手术量对比" } },
            { path: "/tj/hstj/zqjzrjssldb", name: "tj_hstj_zqjzrjssldb", meta: { title: "择期、急诊、日间手术量对比" } },
            { path: "/tj/hstj/gjssfjdb", name: "tj_hstj_gjssfjdb", meta: { title: "各级手术分级对比" } },
            { path: "/tj/hstj/gkswcssldb", name: "tj_hstj_gkswcssldb", meta: { title: "各科室微创手术量对比" } },
            { path: "/tj/hstj/gksrqk", name: "tj_hstj_gksrqk", meta: { title: "各科收入情况" } },
            { path: "/tj/hstj/gksssldb", name: "tj_hstj_gksssldb", meta: { title: "各科室手术量对比" } },
            { path: "/tj/hstj/gkszzdb", name: "tj_hstj_gkszzdb", meta: { title: "各科室增长对比" } },
            { path: "/tj/hstj/sstc", name: "tj_hstj_sstc", meta: { title: "手术台次" } },
            { path: "/tj/hstj/sssjfx", name: "tj_hstj_sssjfx", meta: { title: "手术数据分析" } }
          ]
        }
      ]
    },
    {
      path: "/pm",
      name: "pm",
      redirect: "/pm/jsdd",
      sort: 7,
      meta: { title: "屏幕" },
      children: [
        { path: "/pm/jsdd", name: "pm_jsdd", meta: { title: "家属等待" } },
        { path: "/pm/pbgg", name: "pm_pbgg", meta: { title: "排班公告" } }
      ]
    },
    { path: "/zk", name: "zk", sort: 9, meta: { title: "质控" } },
    {
      path: "/xtgl",
      name: "xtgl",
      redirect: "/xtgl/szyygl",
      sort: 10,
      meta: { title: "系统管理" },
      children: [
        { path: "/xtgl/szyygl", name: "xtgl_szyygl", meta: { title: "术中用药管理" } },
        { path: "/xtgl/qxyhc", name: "xtgl_qxyhc", meta: { title: "器械与耗材" } },
        { path: "/xtgl/sjwh", name: "xtgl_sjwh", meta: { title: "事件维护" } },
        { path: "/xtgl/wsgl", name: "xtgl_wsgl", meta: { title: "文书管理" } },
        { path: "/xtgl/yjpz", name: "xtgl_yjpz", meta: { title: "预警配置" } }
      ]
    }
  ],
  ismounted: false,
  routes: [],
  activeIndex: ""
});

// const gettreeList=(arr)=>{
//   let lists=[]
//   const treefn=(arr)=>{
//     arr.map(item=>{
//       lists.push({
//         ...item,
//         children:[]
//       });
//       if(item.children && item.children.length>0){
//         treefn(item.children)
//       }
//     })
//   }
//   treefn(arr)
//   return lists
// }

const handleSelect = (key, keyPath) => {
  console.log(key);
};
const toPath = (path,item) => {
  router.push({ path: path });
};
onMounted(() => {
  state.ismounted = true;

  // console.log(outref.value.offsetWidth);
});
watch(
  () => {
    return route.path;
  },
  (val) => {
    // if (!state.activeIndex) {
    //   console.log("val", val);
    //   console.log('state',state);
    //   state.activeIndex = val;
    // }
    state.activeIndex = val;
  }
);
</script>
<template>
  <div class="ui-h100 headerMenuOut" style="width: 100%">
    <el-menu style="width: 100%" class="ui-h100" :default-active="state.activeIndex" mode="horizontal" ellipsis @select="handleSelect" v-if="ssoStore.menuRoters.length > 0">
      <template v-for="(item, index) in ssoStore.menuRoters">
        <el-menu-item :key="item.path + 'd' + index" @click="toPath(item.path,item)" v-if="!item.children || item.children.length == 0" :index="item.path" :class="!item.cchildren ? 'one_active' : null" :style="{ color: !item.cchildren ? '' : '#000' }">
          {{ item.meta.title }}
        </el-menu-item>
        <el-sub-menu v-if="item.children && item.children.length >= 0" :key="item.path + 'v' + index" :index="item.path">
          <template #title>
            {{ item.meta.title }}
          </template>
          <div class="two_cen">
            <template v-for="(items, indexs) in item.children">
              <el-menu-item :key="items.path + 'q' + indexs" @click="toPath(items.path,items)" v-if="!items.children || items.children.length == 0" :index="items.path" style="font-size: 14px" :style="{ color: ['doctor', 'nurse'].includes(items.meta.type) ? 'red' : '' }">
                {{ items.meta.title }}
              </el-menu-item>
              <el-sub-menu :key="items.path + 'w' + indexs" v-if="items.children && items.children.length >= 0" :index="items.path">
                <template #title>
                  <span style="font-size: 14px">{{ items.meta.title }}</span>
                </template>
                <div class="three_cen">
                  <template v-for="(itemss, indexss) in items.children" :key="itemss.path">
                    <el-menu-item :keys="itemss.path + 'uu' + indexss" @click="toPath(itemss.path,itemss)" :index="itemss.path" style="font-size: 14px">
                      {{ itemss.meta.title }}
                    </el-menu-item>
                  </template>
                </div>
              </el-sub-menu>
            </template>
          </div>
        </el-sub-menu>
      </template>
    </el-menu>
  </div>
</template>

<style lang="scss" scoped>
/* menu */
// 整体菜单背景透明
::v-deep.el-menu {
  background: transparent;
  padding-bottom: 1px;
  color: red;
}
::v-deep.el-menu--horizontal .el-menu-item:not(.is-disabled):focus {
  background-color: transparent;
}

/* 若有子集菜单 */
// 文本白色
::v-deep.el-menu--horizontal > .el-sub-menu .el-sub-menu__title {
  color: #fff;
}
// hover效果
::v-deep.el-menu--horizontal > .el-sub-menu .el-sub-menu__title:hover {
  background-color: transparent;
  color: #fff;
}
// 选中效果
::v-deep.el-menu--horizontal > .el-sub-menu.is-active .el-sub-menu__title {
  color: #fff;
  background-color: var(--el-color-primary);
  border-bottom: 2px solid #fff;
}

/* 若菜单只有一级菜单 */
// 文本白色
::v-deep.el-menu--horizontal > .el-menu-item {
  color: #fff;
}
// 取消hover效果
::v-deep.el-menu .one_active:hover {
  background-color: transparent !important;
  color: #fff !important;
}
// 选中效果
::v-deep.el-menu--horizontal > .el-menu-item.is-active {
  color: #fff !important;
  background-color: var(--el-color-primary);
  border-bottom: 2px solid #fff;
}

.two_cen {
  max-height: 40vh;
  overflow-y: auto;
}
.three_cen {
  max-height: 30vh;
  overflow-y: auto;
}
</style>
