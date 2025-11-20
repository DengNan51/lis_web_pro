<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 17:53:23
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-20 10:19:37
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\yqsz\components\Dialog_config_yq.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" :title="title" width="720px" :close-on-click-modal="false">
    <div class="mb-2 text-[#666]">仪器端口参数</div>
    <el-tabs v-model="activeTab">
      <el-tab-pane label="COM口" name="com">
        <el-form :model="comForm" label-width="90px" class="w-[520px]">
          <el-form-item label="端口">
            <el-select v-model="comForm.port">
              <el-option v-for="p in comPorts" :key="p" :label="p" :value="p" />
            </el-select>
          </el-form-item>
          <el-form-item label="波特率">
            <el-select v-model="comForm.baud">
              <el-option v-for="b in baudRates" :key="b" :label="b" :value="b" />
            </el-select>
          </el-form-item>
          <el-form-item label="数据位">
            <el-select v-model="comForm.dataBits">
              <el-option v-for="b in [5,6,7,8]" :key="b" :label="b" :value="b" />
            </el-select>
          </el-form-item>
          <el-form-item label="停止位">
            <el-select v-model="comForm.stopBits">
              <el-option v-for="b in [1,2]" :key="b" :label="b" :value="b" />
            </el-select>
          </el-form-item>
          <el-form-item label="校验位">
            <el-select v-model="comForm.parity">
              <el-option label="N (无)" value="N" />
              <el-option label="E (偶)" value="E" />
              <el-option label="O (奇)" value="O" />
            </el-select>
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="TCP/IP" name="tcp">
        <el-form :model="tcpForm" label-width="110px" class="w-[520px]">
          <el-form-item label="通讯端">
            <el-select v-model="tcpForm.role">
              <el-option label="服务端" value="server" />
              <el-option label="客户端" value="client" />
            </el-select>
          </el-form-item>
          <el-form-item label="仪器地址">
            <el-input v-model="tcpForm.instIp" />
          </el-form-item>
          <el-form-item label="仪器端口">
            <el-input v-model="tcpForm.instPort" />
          </el-form-item>
          <el-form-item label="本机通讯地址">
            <el-input v-model="tcpForm.localIp" />
          </el-form-item>
          <el-form-item label="监听端口">
            <el-input v-model="tcpForm.listenPort" />
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="共享文本" name="share">
        <el-form :model="shareForm" label-width="100px" class="w-[560px]">
          <el-form-item label="order路径">
            <el-input v-model="shareForm.orderPath" />
          </el-form-item>
          <el-form-item label="result路径">
            <el-input v-model="shareForm.resultPath" />
          </el-form-item>
        </el-form>
      </el-tab-pane>

      <el-tab-pane label="USB" name="usb">
        <div class="text-[#888] p-3">暂无内容</div>
      </el-tab-pane>

      <el-tab-pane label="酶标" name="mb">
        <el-form :model="mbForm" label-width="100px" class="w-[560px]">
          <el-form-item label="主波长">
            <el-input v-model="mbForm.mainWave" placeholder="多个参数用;隔开" />
          </el-form-item>
          <el-form-item label="次波长">
            <el-input v-model="mbForm.subWave" placeholder="多个参数用;隔开" />
          </el-form-item>
          <el-form-item label="进班方式">
            <el-input v-model="mbForm.shiftMode" placeholder="多个参数用;隔开" />
          </el-form-item>
          <el-form-item label="震板频率">
            <el-input v-model="mbForm.vibrateFreq" placeholder="多个参数用;隔开" />
          </el-form-item>
          <el-form-item label="震板时间">
            <el-input v-model="mbForm.vibrateTime" placeholder="多个参数用;隔开" />
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="savePort">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

const visible = ref(false)
const title = ref('仪器端口参数')

const activeTab = ref('com')
const comPorts = ['COM1','COM2','COM3','COM4']
const baudRates = ['9600','19200','38400','57600','115200']
const comForm = reactive({ port: 'COM1', baud: '115200', dataBits: 8, stopBits: 1, parity: 'N' })

const tcpForm = reactive({ role: 'server', instIp: '', instPort: '', localIp: '', listenPort: '' })
const shareForm = reactive({ orderPath: '', resultPath: '' })
const mbForm = reactive({ mainWave: '', subWave: '', shiftMode: '', vibrateFreq: '', vibrateTime: '' })

const open = () => { visible.value = true }
const savePort = () => { ElMessage.success('保存成功'); visible.value = false }

defineExpose({ open })
</script>

<style scoped>
:deep(.el-input__wrapper){ background:#fff; }
:deep(.el-dialog__body){ overflow: hidden; }
</style>
