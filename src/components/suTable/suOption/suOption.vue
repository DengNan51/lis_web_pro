
<template>
    <div @click="set_active"  class="suOptionOut" @mouseenter="set_hover_index_val" 
    :class="activeClass">
        <slot></slot> <span v-if="!$slots.default()[0].children.length>0">{{label}}</span>
    </div>
</template>
<script>
export default {
    name:'suOption',
    data(){
        return {
         
        }
    },
    created(){

    },
    computed:{

    },
    mounted(){
        console.log(this.$slots.default(),88888)
    },
    props:{
        label:null,
        value:null
    },
    methods: {
        set_hover_index_val(){
            this.$parent.$parent.set_hover_index_val(this.value)
        },
        set_active(){
            event.stopPropagation();
            event.preventDefault();
            
            this.$parent.$parent.set_active(this.value,this.label,'click')
        },
    },
    computed:{
        activeClass(){
            let mul=this.$parent.$parent.multiple,
            mdv=this.$parent.$parent.modelValue
            return {
            suOptionOut_active :(mul && mdv && mdv.findIndex(item=>{return item==this.value})>=0) ||   (!mul && mdv==this.value),
            active_hovers: this.$parent.$parent.hover_index_val==this.value
            }
        },

    },
    watch: {
   
    },
   
    components: {

    }
}
</script>
<style lang="scss" >


</style>