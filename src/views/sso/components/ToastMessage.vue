<template>
    <teleport to="body">
        <transition-group name="toast" tag="div" class="toast-container">
            <div v-for="message in messages" :key="message.id" class="toast-message" :class="[`toast-${message.type}`]"
                :style="{ bottom: message.bottom + 'px' }">
                <div class="toast-content">
                    <div class="toast-header">
                        <div class="toast-icon">
                            <el-icon v-if="message.type === 'success'">
                                <SuccessFilled />
                            </el-icon>
                            <el-icon v-else-if="message.type === 'warning'">
                                <WarningFilled />
                            </el-icon>
                            <el-icon v-else-if="message.type === 'error'">
                                <CircleCloseFilled />
                            </el-icon>
                            <el-icon v-else>
                                <InfoFilled />
                            </el-icon>
                        </div>
                        <div class="toast-title">{{ message.title }}</div>
                        <el-icon class="toast-close" @click="closeMessage(message.id)">
                            <Close />
                        </el-icon>
                    </div>
                    <div class="toast-body">
                        <div class="toast-message-content">
                            <!-- 危急值消息 -->
                            <div v-if="message.msgType === 'wjz'" class="message-detail">
                                <!-- 第一行：姓名、性别、年龄 -->
                                <div class="detail-row-group">
                                    <div class="detail-row-inline">
                                        <span class="detail-label">姓名：</span>
                                        <span class="detail-value">{{ message.content.name }}</span>
                                    </div>
                                    <div class="detail-row-inline">
                                        <span class="detail-label">性别：</span>
                                        <span class="detail-value">男</span>
                                    </div>
                                    <div class="detail-row-inline">
                                        <span class="detail-label">年龄：</span>
                                        <span class="detail-value">{{ message.content.age }}</span>
                                    </div>
                                </div>
                                <!-- 其他信息 -->
                                <div class="detail-row">
                                    <span class="detail-label">申请科室：</span>
                                    <span class="detail-value">{{ message.content.sqks }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">检验项目：</span>
                                    <span class="detail-value">{{ message.content.jyxm }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">详细信息：</span>
                                    <span class="detail-value">{{ message.content.xxxx }}，参考范围：{{ message.content.ckfw }}</span>
                                </div>
                            </div>
                            <!-- 质控消息 -->
                            <div v-else-if="message.msgType === 'zk'" class="message-detail">
                                <div class="detail-row">
                                    <span class="detail-label">仪器：</span>
                                    <span class="detail-value">{{ message.content.yq }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">质控物：</span>
                                    <span class="detail-value">{{ message.content.zkw }}</span>
                                </div>
                                <div class="detail-row">
                                    <span class="detail-label">详细信息：</span>
                                    <span class="detail-value">{{ message.content.xxxx }}，靶值：{{ message.content.bz }}</span>
                                </div>
                            </div>
                            <!-- 其他类型消息 -->
                            <div v-else class="message-detail">
                                <div class="detail-text">{{ message.content }}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </transition-group>
    </teleport>
</template>

<script setup>
import { ref } from 'vue'
import { SuccessFilled, WarningFilled, CircleCloseFilled, InfoFilled, Close } from '@element-plus/icons-vue'

const messages = ref([])
const baseBottom = 20 // 距离底部的基础距离

let messageId = 0
let addTimestamps = [] // 记录每条消息的添加时间

// 添加消息
const addMessage = (options) => {
    const id = messageId++
    const addTime = Date.now()

    const message = {
        id,
        type: options.type || 'info',
        title: options.title || '',
        msgType: options.msgType || '', // 消息类型：wjz-危急值，zk-质控
        content: options.content || '',
        bottom: baseBottom, // 所有消息都在同一位置（重叠）
        addTime
    }

    messages.value.push(message)
    addTimestamps.push(addTime)

    // 计算关闭时间：让所有消息在同一时刻开始依次关闭
    // 最后添加的消息最先关闭
    const duration = options.duration || 10000

    setTimeout(() => {
        closeMessage(id)
    }, duration)

    return id
}

// 关闭消息 - 从最后添加的开始关闭
const closeMessage = (id) => {
    // 找到最后一条消息（最上层）
    if (messages.value.length > 0) {
        const lastMessage = messages.value[messages.value.length - 1]
        const index = messages.value.findIndex(msg => msg.id === lastMessage.id)
        if (index !== -1) {
            messages.value.splice(index, 1)
        }
    }
}

// 清空所有消息
const clearAll = () => {
    messages.value = []
    addTimestamps = []
}

defineExpose({
    addMessage,
    closeMessage,
    clearAll
})
</script>

<style scoped>
.toast-container {
    position: fixed;
    right: 20px;
    z-index: 9999;
    pointer-events: none;
}

.toast-message {
    position: fixed;
    right: 20px;
    width: 320px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    pointer-events: auto;
    transition: all 0.3s ease;
}

.toast-content {
    display: flex;
    flex-direction: column;
    padding: 16px;
}

.toast-header {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-bottom: 8px;
    margin-bottom: 8px;
    border-bottom: 1px solid #e4e7ed;
}

.toast-icon {
    font-size: 20px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    line-height: 1;
}

.toast-success .toast-icon {
    color: #67c23a;
}

.toast-warning .toast-icon {
    color: #f56c6c;
}

.toast-error .toast-icon {
    color: #f56c6c;
}

.toast-info .toast-icon {
    color: #409eff;
}

.toast-text {
    flex: 1;
    min-width: 0;
}

.toast-title {
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    flex: 1;
    line-height: 20px;
}

.toast-message-text {
    font-size: 14px;
    color: #606266;
    word-wrap: break-word;
}

.toast-message-content {
    font-size: 13px;
    color: #606266;
}

.message-detail {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.detail-row-group {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
}

.detail-row-inline {
    display: flex;
    line-height: 1.6;
}

.detail-row {
    display: flex;
    line-height: 1.6;
}

.detail-label {
    color: #909399;
    flex-shrink: 0;
    font-size: 12px;
}

.detail-value {
    color: #303133;
    word-break: break-all;
    font-size: 12px;
}

.detail-text {
    line-height: 1.6;
    color: #606266;
}

.toast-close {
    font-size: 16px;
    color: #909399;
    cursor: pointer;
    flex-shrink: 0;
    transition: color 0.2s;
}

.toast-close:hover {
    color: #606266;
}

/* 动画效果 */
.toast-enter-active,
.toast-leave-active {
    transition: all 0.3s ease;
}

.toast-enter-from {
    opacity: 0;
    transform: translateX(100%);
}

.toast-leave-to {
    opacity: 0;
    transform: translateX(100%);
}

.toast-move {
    transition: all 0.3s ease;
}
</style>
