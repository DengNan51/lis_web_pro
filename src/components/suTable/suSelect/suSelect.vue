
<template>
    <div @click="(event)=>{event.stopPropagation();event.preventDefault();}" class="su-select-out" style=" position: relative;display: inline-block;color: #5a5e66"  ref="suselectref" >
       
        <su-popover 
               
                @hide_menban_s="hideMenban"
                ref="spopovers"
        >

            <div   class="suSelectMenban" ref="suSelectMenban_ref" :style="{minWidth:minWidth+'px'}">
                <slot></slot>
                <div v-show="$slots.default()[0].children.length==0" class="suOptionOut">暂无数据</div>
            </div>
        </su-popover>
        <div  ref="selectOut"   style="position: relative;display: flex;" class="suSelectOut_out" >
                <input :readonly=" searchType=='search' && !multiple ? false : 'readonly'" @click="(event)=>{event.stopPropagation();event.preventDefault();}" @focus="show_menban"  ref="reference" @keydown="stopstab" @keyup="keydownHide" 
                style="height: 28px;line-height:28px;border: 0" :style="{width:searchType=='search' && multiple ? '70%' : '100%'}" v-model="activeName" class="suSelectOut" >
                <input v-if="searchType=='search' && multiple" style="height: 28px;line-height:28px;border: 0;width:30%;" v-model="searchName" class="suSelectOut" @focus="show_menban" ref="referencems"  @keydown="stopstab" @keyup="keydownHide" />
                <!--<span class="biaoshi" style="display: inline-block" :class="{rotate180 : su_select_menban_show}">v</span>-->
                <div @click="clear_value" class="iconxx" style="display: none; position: absolute;right: 0px;top: 6px;font-size: 12px;height: 16px;line-height:16px;width: 16px;background: #eef1f7;text-align: center;cursor: pointer;border-radius: 16px;">x</div>
        </div>
     <!--   <div class="suSelectMenban" :style="{left:lefts+'px',top:tops+'px'}" v-show="su_select_menban_show" ref="suselectmenbanref">-->

        <!--</div>-->
    </div>
</template>
<script>
    import thottles from '../thottles'

export default {
    name:'suSelect',
    data(){
        return {
            thottles_valueSrarch:new thottles(),
          
            lefts:0,
            tops:0,
            noVnode:false,
            activeName:'',
            searchName:'',
            hover_index_val:'',
            hover_index:-1,
            su_select_menban_show:false,
            options:[],
            multipleData:[]
        }
    },
    created(){
       // window.addEventListener('click',this.hideMenban)
    },
    
    computed:{

    },
    mounted(){
        let defot=this.$slots.default()
        if(!this.$slots.default ||   defot.length<=0){
            this.noVnode=true
        }
        if(this.modelValue && this.$parent.dflabel){
            
                this.activeName= this.multiple ? this.$parent.dflabel.join(',') :  this.$parent.dflabel;
            
            
        }
        if(this.multiple  && this.searchType=="search" || !this.modelValue){
            this.$emit('valueSearch','')
        }
        if(this.multiple){
            this.multipleData=this.modelValue.map((item,index)=>{
                return {value:item,label:this.dflabel[index]}
            })
        }
    },
    props:{
        minWidth:0,
        searchType:{
            default:'input',
            type:String
        },
        modelValue:{
            default:null,
            type:[String,Number,Array]
        },
        multiple:{
            default:false,
            type:Boolean
        },
        dflabel:""
    },
    methods: {
        hide_menban() {
        
          //  window.removeEventListener('click',this.hideMenban);
            this.$refs.spopovers&& this.$refs.spopovers.hide_menban();
         
        },
        show_menban(){
           
            this.$refs.spopovers.show_menban({currentTarget:this.$refs.selectOut}, { x: 2, y: 10 });
        },
        clear_value(){
            event.stopPropagation();
            event.preventDefault();
            this.set_active('','')
        },
        setOption(val){
            this.options.push(val);
        },
        set_hover_index_val(val){
            let defot=this.$slots.default()
            
            var indes=defot[0].children.findIndex((arr)=>{
                 return arr.props.value==val
            });
            this.hover_index=indes;
            this.hover_index_val=val
           
        },
        stopstab(){
            if(event.keyCode==9 || event.keyCode==40 || event.keyCode==38){
                event.preventDefault();
                event.stopPropagation();
            }
            if(event.keyCode==9){
                this.$emit('tab');
            }
                let   slots=this.$slots.default()[0].children || null
            
            
            if(event.keyCode==40 && slots){ //下
               
                if(this.hover_index>=(slots.length-1)){this.hover_index=-1}
                this.hover_index+=1;
                this.hover_index_val=slots[this.hover_index].props.value;

             
            }
            if(event.keyCode==38 && slots){ //上

                if(this.hover_index==0 || this.hover_index==-1){ this.hover_index=slots.length }
                this.hover_index-=1;
                this.hover_index_val=slots[this.hover_index].props.value;
            }

            if(event.keyCode==13){ //enter
                if(this.hover_index_val && this.$slots.default && slots[this.hover_index]){
                    this.set_active(this.hover_index_val,slots[this.hover_index].props.label);
                }else {
                    this.$emit('empty_enter');
                }
            }
            if(event.keyCode==38 || event.keyCode==40){
                this.$refs.suSelectMenban_ref.scrollTop=parseInt(24*(this.hover_index-1))
            }
        },
        keydownHide(){
            if(event.keyCode==9 || event.keyCode==40 || event.keyCode==38){
                event.preventDefault();
                event.stopPropagation();
            }
        },
        set_active_hover(val){

        },
        set_active(val,label,cftype=''){
            
            if(this.multiple){
                let havindex=this.multipleData.findIndex(item=>item.value==val)
               if(havindex>=0){
                    this.multipleData.splice(havindex,1)
               }else{
                    this.multipleData.push({value:val,label:label})
                
               }
              // this.$emit('update:modelValue',this.multipleData.map(item=>item.value));
             //  this.$parent.$emit('update:dflabel',this.multipleData.map(item=>item.label))
             this.activeName=this.multipleData.map(item=>item.label).join(',')
             if(cftype==="click"){
                if(this.multiple && this.searchType=="search" ){
                    this.$refs.referencems.focus();
                }else{
                    this.$refs.reference.focus();
                }
             }
             
            }
            //confirm 拦截
            // if(this.$parent.confirm({value:val,label:label})){
            //     return
            // }
          //  this.hide_menban();
        
            this.$emit('onActive',this.multiple?{value:this.multipleData.map(item=>item.value),label:this.multipleData.map(item=>item.label)}:{value:val,label:label});
            this.$emit('update:modelValue',this.multiple? this.multipleData.map(item=>item.value) : val);
          
            
               
            
        },
        set_text(text){
          //  this.activeName=this.multiple ? this.multipleData.map(item=>item.label).join(',') : text;

        },
        //隐藏menban
        hideMenban(){
           // this.hide_menban();
            this.$parent.hideEdit();
          
          
            
        },
        showMenban(){
            if(this.multiple && this.searchType=="search"){
                this.$refs.referencems.focus();
            }else{
                this.$refs.reference.focus();
            }
           
        //    this.su_select_menban_show=true;
        }
    },
    watch: {
        '$parent.selectData'(){
            //注意更新popper弹窗
            this.$nextTick(()=>{
                this.$refs.spopovers.updatePopper()
            })
        },
        searchName(val){
            if(this.$refs.spopovers){
                        this.thottles_valueSrarch.timeEnd(()=>{
                            this.$emit('valueSearch',val)
                        },100)
                    }
        },
        activeName(val,old){

            if(this.searchType=='search' && !this.multiple){

                    if(this.$refs.spopovers){
                        this.thottles_valueSrarch.timeEnd(()=>{
                            this.$emit('valueSearch',val)
                        },100)
                    }
            }
        },
        su_select_menban_show(val){
            if(val){
                this.lefts=this.$refs.suselectref.offsetLeft;
                this.tops=this.$refs.suselectref.offsetTop;

                this.$emit('open');
            }else {
                this.$emit('close');
            }
        },



    },
    components: {

    }
}
</script>
<style lang="scss" >

</style>