<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 17:53:23
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-03 16:54:30
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\yqsz\components\Dialog_config_yq.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" :title="title" width="720px" :close-on-click-modal="false" @close="emit('save')">
    <div class="mb-2 text-[#666]">仪器端口参数</div>
    <el-tabs v-model="activeTab">
      <el-tab-pane v-for="item in fixedDicts.InstrumentPortTypeEnum" :key="item.value" :label="item.name" :name="item.value"></el-tab-pane>
    </el-tabs>
    <el-form :model="formData" label-width="90px" class="w-[520px]" v-if="activeTab == '1'">
      <el-form-item label="端口">
        <el-select v-model="formData.comPort">
          <el-option v-for="item in fixedDicts.InstrumentComEnum" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="波特率">
        <el-select v-model="formData.comBaudRate">
          <el-option v-for="item in fixedDicts.InstrumentComBaudRateEnum" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="数据位">
        <el-select v-model="formData.comDataBit">
          <el-option v-for="item in fixedDicts.instrumentComDataBitsEnum" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="停止位">
        <el-select v-model="formData.comStopBit">
          <el-option v-for="item in fixedDicts.instrumentComStopBitsEnum" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="校验位">
        <el-select v-model="formData.comCheckBit">
          <el-option v-for="item in fixedDicts.instrumentComParityEnum" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
    </el-form>
    <el-form :model="formData" label-width="110px" class="w-[520px]" v-if="activeTab == '2'">
      <el-form-item label="通讯端">
        <el-select v-model="formData.tcpTerminal">
          <el-option v-for="item in fixedDicts.InstrumentTcpEndpointEnum" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="仪器地址">
        <el-input v-model="formData.tcpInstrumentAddress" />
      </el-form-item>
      <el-form-item label="仪器端口">
        <el-input v-model="formData.tcpInstrumentPort" />
      </el-form-item>
      <el-form-item label="本机通讯地址">
        <el-input v-model="formData.tcpLocalAdress" />
      </el-form-item>
      <el-form-item label="监听端口">
        <el-input v-model="formData.tcpLocalPort" />
      </el-form-item>
    </el-form>
    <el-form :model="formData" label-width="100px" class="w-[560px]" v-if="activeTab == '3'">
      <el-form-item label="order路径">
        <el-input v-model="formData.fileOrderPath" />
      </el-form-item>
      <el-form-item label="result路径">
        <el-input v-model="formData.fileResultPath" />
      </el-form-item>
    </el-form>
    <div class="text-[#888] p-3" v-if="activeTab == '4'">暂无内容</div>
    <el-form :model="formData" label-width="100px" class="w-[560px]" v-if="activeTab == '5'">
      <el-form-item label="主波长">
        <el-input v-model="formData.enzyMasterWaveLength" placeholder="多个参数用;隔开" />
      </el-form-item>
      <el-form-item label="次波长">
        <el-input v-model="formData.enzySecondWaveLength" placeholder="多个参数用;隔开" />
      </el-form-item>
      <el-form-item label="进班方式">
        <el-input v-model="formData.enzyEnterWay" placeholder="多个参数用;隔开" />
      </el-form-item>
      <el-form-item label="震板频率">
        <el-input v-model="formData.enzyVibrationFreq" placeholder="多个参数用;隔开" />
      </el-form-item>
      <el-form-item label="震板时间">
        <el-input v-model="formData.enzyPlateTime" placeholder="多个参数用;隔开" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="savePort">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { yqsz_yqcfg_save, yqsz_yqcfg_getById, getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useFixedDicts, useDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "InstrumentPortTypeEnum", //参数类型
  "InstrumentComEnum", //端口
  "InstrumentComBaudRateEnum", //波特率
  "InstrumentComDataBitsEnum", //数据位
  "InstrumentComStopBitsEnum", //停止位
  "InstrumentComParityEnum", //校验位
  "InstrumentTcpEndpointEnum" //通讯端
]);
const { dicts } = useDicts([]);
const props = defineProps({
  selectedId: {
    type: Number,
    default: null
  }
});
const emit = defineEmits(["save"]);
const visible = ref(false);
const title = ref("仪器端口参数");

const activeTab = ref("0");

const formData = ref({
  id: null,
  instrumentId: null,
  type: null,
  typeName: null,
  comPort: null,
  comPortName: null,
  comBaudRate: null,
  comBaudRateName: null,
  comDataBit: null,
  comDataBitName: null,
  comStopBit: null,
  comStopBitName: null,
  comCheckBit: null,
  comCheckBitName: null,
  tcpTerminal: null,
  tcpTerminalName: null,
  tcpInstrumentAddress: null,
  tcpInstrumentPort: null,
  tcpLocalAdress: null,
  tcpLocalPort: null,
  fileOrderPath: null,
  fileResultPath: null,
  enzyMasterWaveLength: null,
  enzySecondWaveLength: null,
  enzyEnterWay: null,
  enzyVibrationFreq: null,
  enzyPlateTime: null,
  isDelete: null,
  createByName: null,
  createById: null,
  updateByName: null,
  updateById: null
});

const open = async () => {
  visible.value = true;
  // await getDictData();
  if (props.selectedId) {
    const res = await yqsz_yqcfg_getById(props.selectedId);
    formData.value = { ...res.data };
    activeTab.value = res.data?.type || 1;
  }
};
// const selectOptions = reactive({
//   instrumentPortTypeEnum: [], //仪器-仪器端口-参数类型
//   instrumentComEnum: [], //仪器-仪器端口-COM口-端口
//   instrumentComBaudRateEnum: [], //仪器-仪器端口-COM口-波特率
//   instrumentComDataBitsEnum: [], //仪器-仪器端口-COM口-数据位
//   instrumentComStopBitsEnum: [], //仪器-仪器端口-COM口-停止位
//   instrumentComParityEnum: [], //仪器-仪器端口-COM口-校验位
//   instrumentTcpEndpointEnum: [] //仪器-仪器端口-TCP/IP-通讯端
// });
// const getDictData = async () => {
//   //   仪器-仪器端口-参数类型 InstrumentPortTypeEnum
//   // 仪器-仪器端口-COM口-端口 InstrumentComEnum
//   // 仪器-仪器端口-COM口-波特率 InstrumentComBaudRateEnum
//   // 仪器-仪器端口-COM口-数据位 InstrumentComDataBitsEnum
//   // 仪器-仪器端口-COM口-停止位 InstrumentComStopBitsEnum
//   // 仪器-仪器端口-COM口-校验位 InstrumentComParityEnum
//   // 仪器-仪器端口-TCP/IP-通讯端 InstrumentTcpEndpointEnum
//   const res = await getFixedDictData(["InstrumentPortTypeEnum", "InstrumentComEnum", "InstrumentComBaudRateEnum", "InstrumentComDataBitsEnum", "InstrumentComStopBitsEnum", "InstrumentComParityEnum", "InstrumentTcpEndpointEnum"]);
//   // 仪器-仪器端口-参数类型
//   selectOptions.instrumentPortTypeEnum = res.data["InstrumentPortTypeEnum"] || [];
//   // 仪器-仪器端口-COM口-端口
//   selectOptions.instrumentComEnum = res.data["InstrumentComEnum"] || [];
//   // 仪器-仪器端口-COM口-波特率
//   selectOptions.instrumentComBaudRateEnum = res.data["InstrumentComBaudRateEnum"] || [];
//   // 仪器-仪器端口-COM口-数据位
//   selectOptions.instrumentComDataBitsEnum = res.data["InstrumentComDataBitsEnum"] || [];
//   // 仪器-仪器端口-COM口-停止位
//   selectOptions.instrumentComStopBitsEnum = res.data["InstrumentComStopBitsEnum"] || [];
//   // 仪器-仪器端口-COM口-校验位
//   selectOptions.instrumentComParityEnum = res.data["InstrumentComParityEnum"] || [];
//   // 仪器-仪器端口-TCP/IP-通讯端
//   selectOptions.instrumentTcpEndpointEnum = res.data["InstrumentTcpEndpointEnum"] || [];
// };
const savePort = async () => {
  await yqsz_yqcfg_save({ ...formData.value, type: activeTab.value, instrumentId: props.selectedId });

  ElMessage.success("保存成功");
  visible.value = false;
  emit("save");
};

defineExpose({ open });
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
:deep(.el-dialog__body) {
  overflow: hidden;
}
</style>
