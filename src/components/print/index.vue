<script setup>
import {reactive,nextTick,onMounted} from 'vue'
    const state=reactive({
        isprint:false,
        ismounted:false
    })
    const print=()=>{
       
        state.isprint=true
        document.querySelector('#hisDom').style.display="none"
        document.querySelector('body').classList.add('printClass')
        document.querySelector('html').classList.add('printClass')
        document.querySelector('#hisDom').classList.add('printClass')

        nextTick(()=>{
            window.print({
                backgroundGraphics: true //勾选 背景图形
            });
            state.sto=setTimeout(()=>{
                state.isprint=false
                document.querySelector('#hisDom').style.display="flex"
                state.sto=null;
                    document.querySelector('body').classList.remove('printClass')
                    document.querySelector('html').classList.remove('printClass')
                    document.querySelector('#hisDom').classList.remove('printClass')
            },500)
        })

       
    }
    onMounted(()=>{
        state.sto=setTimeout(()=>{
            state.ismounted=true;
            state.sto=null;
        },300)
       
    })
    defineExpose({
        print
    })
</script>
<template>
    <div >
        <div id="printRefId_asdasd">

        </div>
        <template v-if="state.ismounted">
            <teleport  :to="state.isprint ? 'body' : '#printRefId_asdasd'">
             
                    <slot />
              
               
            </teleport>
        </template>
        
        
    </div>
</template>
<style></style>