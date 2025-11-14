<template>
        <div @click="(event)=>{event.stopPropagation();}">
            <su-popover
                 
                    @hide_menban_s="hideEdit"
                  
                    ref="spopovers"
            >
                    <div  @click="(event)=>{event.stopPropagation();}"   class="su-menbanout " :style="{width:width+'px',height:height+'px'}">
                        <slot></slot>
                    </div>
            </su-popover>
        </div>
</template>

<script>

    export default {
        name:'suTableMenban',
        
        data(){
            return {
                keys:1,
                edit:null,
               
            }
        },
        props:{
            offsetx:{
                default:0
            },
            offsety:{
                default:10
            },
            width:{
                default:600
            },
            height:{
                default:300
            }
        },
        created(){

        },
        mounted(){
         
         
        },
        beforeUnmount(){
    
        
            
            
        },
        methods: {
            showMenban(dom,edit){
                this.edit=edit;
                this.$nextTick(()=>{
                    this.$refs.spopovers.show_menban({currentTarget:dom}, { x: this.offsetx, y: this.offsety });
                  
                });
            },
            hideEdit(){
                this.edit&& this.edit.hideEdit();
            },
            hideMenban(hed=true){
                   
                    // this.edit&& this.edit.hideEdit();
                    this.$refs.spopovers&& this.$refs.spopovers.show_hide_menban && this.$refs.spopovers.hide_menban();
                 
            }   
                
            
        },

        created(){

        },

        watch: {

        },
        components: {}
    }
</script>
<style lang="scss">
    .table_change_moban > .issolota{

        /*表头浮动*/
        .el-table {
            overflow: auto;
            position: relative;
            height: 100%;
            display: flex;
            flex-direction: column;
        }

        .el-table__body-wrapper {
            box-sizing: border-box;
            padding-top: 0;
            height: 100%;
        }
        table{
            width: 100%;
        }

    }
    .su-menbanout{
        display: flex;
        flex-direction: column;
        overflow: hidden;
        .su-table-out-bodys{
            td>span{height: 26px;display: inline-block;}
        }
    }

</style>
<style lang="scss" scoped>

    .su-menbanout>div{
        width: 100%;
        height: 100%;
    }
</style>
