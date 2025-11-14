import { reactive , ref } from "vue";

const EXECUTEDATA = () => {
  return {
    dataSource: null,//选中数据
    taskName: null,//任务名称
    taskMemo: null,//任务说明
    jsonData: [],//json id
    dataSourceName:null,//json 任务名称
    jsonId:null,//json 任务ID
    excelIds: [],//excel id
    mdtrtIds: [],//mdtrt id
    ruleIds:[],//规则标识
  }
}
export const executeData = reactive(EXECUTEDATA())

export const isEdit = ref(false)

export const resetData = () => {
  Object.assign(executeData, EXECUTEDATA())
}