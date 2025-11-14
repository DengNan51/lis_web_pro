<template>
<div id="ddapp">
   <component 
   style="width:0;height:0;overflow:hidden;" 
   v-if="visibnode && print_node" 
  
   @isover="gethtml" 
   
   :printData="printData.pd" 
   
   :is="print_node">
   </component>
</div>

    
</template>
<script setup>
    import {printfn} from "./printjs.js"
    import {ref,defineAsyncComponent,reactive,shallowRef,onBeforeUnmount ,watch} from "vue"
    const modules=import.meta.glob('../../printPage/*.vue')
  
    let printjs=new printfn();
    let visibnode=ref(false)

    let htmldom= ref("")
    
    let printData= reactive({
        id:"",
        pd:{},
        type:"",
        css:"",
        cssUrl:[],
    })
    
    
   
    let print_node=shallowRef(null)
   
           
     
   const gethtml=(html)=>{
   
    htmldom.value=html.innerHTML
   }
   const setPrint=(data)=>{
   
    if(visibnode.value){return}
    
    visibnode.value=true
    printData.pd=data.data
    printData.type=data.type
    printData.css=data.css
    printData.cssUrl=data.cssUrl
    // let iim=import('../../printPage/style/'+data.id+'.js')
    // iim.then(data=>{
    //     console.log(data.default)
    // })
    
   
    
    // print_node.value= defineAsyncComponent({
    //         // 加载函数
    //         loader: () => import('../../printPage/'+data.id+'.vue'),
    //         delay: 10,
    //         })
            // print_node.value=  defineAsyncComponent(() =>
            //         import('../../printPage/'+data.id+'.vue')
            //     )
        print_node.value= defineAsyncComponent(
        // 加载函数
        modules['../../printPage/'+data.id+'.vue'],
        )
     
    // let sets= setTimeout(()=>{
    //     if(!htmldom){
    //         alert('操作太快!')
    //         return
    //     }
    //     printjs.print(htmldom,data.type)
    //     visibnode.value=false
    //     print_node.value=null
    //     printData.pd={}
    //     htmldom=""
    //     sets=null
    //  },500)
   }
   watch(()=>htmldom.value,(value)=>{
  
    if(value){
        printjs.print(htmldom.value,printData.type,printData.css,printData.cssUrl)
        visibnode.value=false
        print_node.value=null
        printData.pd={}
        htmldom.value=""
    }
   })
    defineExpose({
        print:setPrint
    })
    onBeforeUnmount(()=>{
        printjs=null
        htmldom=null
    })  
    
</script>
