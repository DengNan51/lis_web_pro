



export default {
    name:'suCheckbox',
    data() {
        return {
            
            unWatch:'',
            nowChecked:false,
            over:false,

        }
    },
    props:{
        disabled:{
            type: Boolean,
            default: false
        },
        types:'',
        row:null,
        //是否为不确定状态
        indeterminate: {
            type: Boolean,
            default: false
        },
        //勾选状态
        modelValue: {
            type: Boolean,
            default: false
        }
    },
    created(){
        

        this.nowChecked=this.modelValue;
        this.over=true;
    },
    /**/
    render(h,context){
        return  (
            <div  class={{"su-table-checkbox":true}}>
                <label onClick={this.label_click} role="checkbox"  class={{'su_ck_disabled':this.disabled, 'su-checkbox':true,'su-checkbox-is-checkbox':this.nowChecked && !this.indeterminate,'su-checkbox-indeterminate':this.indeterminate}}>
                    <input onClick={this.clickssss} type="checkbox" style="display:none;" v-model={this.nowChecked}  />
                </label>
            </div>
        )
    },
    mounted(){

      this.unWatch=this.$watch("nowChecked",(val)=>{
            
            this.$emit('update:modelValue',val);
            this.$emit('valueChange',val);
            
            
            this.$parent.$parent.initChecked()
        });
    },
    beforeUnmount(){
        this.unWatch();
        
    },
    methods: {
        label_click(){
            event.stopPropagation();
            if(this.disabled){
                event.preventDefault();
            }
        },
        clickssss(val){
           setTimeout(()=>{
            if(this.types=='header'){
               
               
                this.$parent.$parent.set_val_all ? this.$parent.$parent.set_val_all(this.nowChecked) : ''
            }
            if(this.types=='column' || !this.types){
                if(this.disabled){

                    return
                }
              
                this.$parent.$parent.set_checked ? this.$parent.$parent.set_checked(this.row,this.nowChecked): ''
            }
           },100)
           

        }
    },
    watch: {
        'modelValue'(val,old){
            this.nowChecked=val;
        }
    },
    components: {

    }
}
