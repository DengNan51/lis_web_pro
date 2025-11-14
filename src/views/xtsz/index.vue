<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 220px; padding: 12px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree
        ref="treeRef"
        :tree-data="treeData"
        node-key="key"
        @onClickNode="onTreeClick"
      />
    </div>

    <div class="flex-1 h-full overflow-hidden" style="background: #fff">
      <keep-alive>
        <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
      </keep-alive>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent } from 'vue'
import Tree from '@/views/xtsz/components/tree.vue'

const treeRef = ref()

// 左侧功能树（可后续替换为接口返回）
const treeData = ref([
  {
    key: 'group1',
    label: '检验基础数据设置',
    children: [
      { key: 'cygwh', label: '采样管维护' },
      { key: 'other1', label: '采样目的维护' },
      { key: 'other2', label: '专业组维护' },
      { key: 'other3', label: '标本设置' },
    ],
  },
  {
    key: 'group2',
    label: '检验物品基础设置',
    children: [
      { key: 'other4', label: '采样套装维护' },
      { key: 'other5', label: '开单组合维护' },
    ],
  },
])

const activeKey = ref('')
const compMap = {
  cygwh: defineAsyncComponent(() => import('@/views/xtsz/jyjcsjsz/cygwh/index.vue')),
}
const activeComp = shallowRef(null)
const activeProps = reactive({})

const switchComp = (key) => {
  if (!key) return
  const comp = compMap[key]
  if (comp) {
    activeKey.value = key
    activeComp.value = comp
    // 将当前叶子节点 key 作为 typeId 传递
    activeProps.typeId = key
  }
}

const onTreeClick = ({ data } = {}) => {
  // 只允许点击叶子节点切换组件
  if (data && (!data.children || data.children.length === 0)) {
    switchComp(data.key)
  }
}

onMounted(async () => {
  await nextTick()
  // 默认选中第一个叶子并加载
  const firstGroup = treeData.value?.[0]
  const firstLeaf = firstGroup?.children?.[0]
  if (firstLeaf) {
    treeRef.value?.setCurrent(firstLeaf.key)
    switchComp(firstLeaf.key)
  }
})
</script>

<style scoped>
</style>
