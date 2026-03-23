
import { shallowRef, onMounted, onBeforeUnmount, watch, reactive} from 'vue'
import { ElLoading } from "element-plus";
import {loadingStore} from "@/stores/loadingStore.js"
export default function useEcharts({text,background}) {
   
    const open=()=>{
        if(loadingStore.open<0){
            loadingStore.open=0
        }
        loadingStore.open+=1
        console.log( loadingStore.open,'打开')
        loadingStore.loadingDom=ElLoading.service({
            text: text,
            background: background,
          })
    }
    const close=()=>{
        loadingStore.open-=1
        console.log( loadingStore.open)
        if(loadingStore.open<=0){
            loadingStore.open=0
        }
        if(loadingStore.open<=0 &&  loadingStore.loadingDom){
            loadingStore.open=0
            loadingStore.loadingDom.close()
          
        }
    }
    const isOpen=()=>{
        return loadingStore.open>0
    }
    return {open,close,isOpen}
}