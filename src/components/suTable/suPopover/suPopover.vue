<template>
    <teleport to="body">
    <div
      @click="(event)=>{event.stopPropagation();event.preventDefault();}"
      @scroll="(event)=>{event.stopPropagation();}"
     
      ref="table_change_moban"
      class="table_change_moban su-popover"
      v-show="show_hide_menban"
    
    >
    
      <div
        class="issolota ui-flex-column"
        ref="issolota"
        :style="{ width:domwidth ? domwidth + 'px' : '', height:domheight ? domheight + 'px' : '' }"
        style="z-index: 998; position: relative"
      >
        <slot></slot>
      </div>
    </div>
    </teleport>
  </template>
  
  <script>
  export default {
    name: "suPopover",
    emits:['hide_menban_s'],
    data() {
      return {
        el_table: false,
        loading: false,
        selectIndex_s: -1,
        show_hide_menban: false,
        dom: "",
        tabledom: "",
        domheight: "",
        domwidth: "",
        innerText: "",
        wdith:"",
        height:"",
        setOffxy:{
            x:0,
            y:0
        },
        dom:"",
      };
    },
    props: {
      offsetX: { default: 0 },
      offsetY: { default: 0 },
      outwidth: {
        default: "",
      },
      outheight: {
        default: "",
      },
    },
    mounted() {
      var tha = this;
    
      window.addEventListener("click", this.click_hide, false);

    },
    beforeUnmount(){
    
      window.removeEventListener("click", this.click_hide, false);
    },
    methods: {
        stopeve(){
            event.stopPropagation()
        },
      show_edit() {
        if (this.$parent.hasOwnProperty("edit") && this.$parent.edit.show_comp) {
          this.$parent.edit.show_comp("click_d");
        }
      },
      click_hide() {
        if (this.show_hide_menban) {
          this.hide_menban();
        }
      },
      get_parent(cla, dom) {
        var doms = "";
        var getdom = (dom) => {
          if (dom && dom.parentNode.className.indexOf(cla) != -1) {
            doms = dom.parentNode;
          } else {
            if (dom && dom.parentNode) {
              getdom(dom.parentNode);
            }
          }
        };
        getdom(dom);
        return doms;
      },
      hide_menban() {
     //   document.getElementById("app").removeEventListener("click", this.click_hide, false);
        if (!this.show_hide_menban) {
          return;
        }
       
        
        this.show_hide_menban = false;
  
        if (this.dom) {
          this.dom.className = this.dom.className.replace(
            /(b-white)*(c-black)*/g,
            ""
          );
        }
        // var els=this.$refs.table_change_moban.querySelector('.el-table__body-wrapper');
        // if(els){
        //     els.scrollTop=0;
        //     els.scrollLeft=0;
        // }
        this.$emit("hide_menban_s");
      },
      getOffset(dom) {
        var left = 0,
          top = 0;
        var asd = (dom) => {
          if (dom && dom.className == "table-change-moban_out") {
          } else {
            if (dom) {
              if (dom.tagName.toLowerCase() != "tr") {
                left += dom.offsetLeft;
                top += dom.offsetTop;
              }
              asd(dom.parentNode);
            }
          }
        };
        asd(dom.parentNode);
        return { top: top, left: left };
      },
      get_el_table() {
        // const eltb = this.$children.find((data) => {
        //   return data.$options._componentTag == "el-table";
        // });
        // this.el_table = eltb || false;
  
        return false;
      },
      updatePopper(){
        var dom = this.dom;
        var tha = this;
        tha.width=""
        tha.height=""
        tha.domwidth=""
        tha.domheight=""
        
        tha.$nextTick(()=>{
          this.renderPorper(dom)
        });
      },
      renderPorper(dom){
        let tha=this;
        if(!tha.width){
                tha.width=tha.$refs.table_change_moban.clientWidth;
            }
            if(!tha.height){
                tha.height=tha.$refs.table_change_moban.clientHeight;
                
            }
                        //this.$emit('menbanShowEnd');
                        var zuobiao = dom.getBoundingClientRect();
                        var domheight = dom.offsetHeight + this.setOffxy.y;
                        //蒙板宽度
                        var domwidth = dom.offsetWidth ;
                     
                        var set_height = 0;
                        if (tha.width) {
                            tha.domwidth = tha.width
                        }
                        if (tha.height) {
                            tha.domheight = tha.height
                        }
                        this.dom = dom;

                        dom.className = dom.className ? dom.className + ' ' + 'b-white c-black' : 'b-white c-black';
                        var set_width = 0;

                        if (((window.innerHeight - (zuobiao.y + domheight)) < zuobiao.y)) {
                            set_height = (zuobiao.y - tha.domheight);
                            if (zuobiao.y < tha.domheight) {
                                tha.domheight = zuobiao.y - 10;
                                set_height = 10;
                            }
                        } else {
                            set_height = (zuobiao.y + domheight);
                            if ((window.innerHeight - (zuobiao.y + domheight)) < tha.domheight) {
                                tha.domheight = (window.innerHeight - (zuobiao.y + domheight) - 10);
                            }
                        }
                   
                        if ((window.innerWidth - zuobiao.x-zuobiao.width) < zuobiao.x) {
                           //console.log('左边')
                            set_width = (zuobiao.x-tha.domwidth+zuobiao.width)-(this.setOffxy.x);
                         
                            if(set_width<0){
                                set_width=0;
                                //tha.domwidth = zuobiao.x - 10 + domwidth-this.offsetX;
                            }
                           
                        } else {
                            //console.log('右边')
                            set_width = (zuobiao.x)+this.setOffxy.x;
                           
                            if ((window.innerWidth) < tha.domwidth+set_width) {
                                set_width = window.innerWidth - tha.domwidth ;
                        
                            }
                        }
                        tha.$refs.table_change_moban.style.left = set_width + 'px';
                        tha.$refs.table_change_moban.style.top = set_height + 'px';
      },
      show_menban(ev, offxy) {
       // this.get_el_table();
        this.selectIndex_s = -1;
  
      //  if (this.el_table) {
       //   this.el_table.setCurrentRow();
        //}
  
        this.setOffxy = {
          x: this.offsetX,
          y: this.offsetY,
          ...offxy,
        };
       
        var tha = this;
        this.show_hide_menban = true;
        var dom = ev.currentTarget;
        this.dom=dom
        tha.$nextTick( ()=>{
          this.renderPorper(dom)
        });
      },
      xiala(event) {
        var tha = this;
        this.get_el_table();
        if (
          tha.loading ||
          !this.el_table ||
          !this.el_table ||
          !this.el_table.data ||
          this.el_table.data.length == 0
        ) {
          return;
        }
        if (this.show_hide_menban) {
          var client_height = this.el_table.$el.querySelectorAll(
            ".el-table__body-wrapper"
          )[0].clientHeight;
          var scroll_dom = this.el_table.$el.querySelectorAll(
            ".el-table__body-wrapper"
          )[0];
          var rowh =
            this.el_table.$el.querySelectorAll(".el-table__row")[0].clientHeight;
          if (event.keyCode == 40) {
            this.selectIndex_s = this.selectIndex_s + 1;
            this.selectIndex_s >= this.el_table.data.length
              ? (this.selectIndex_s = 0)
              : this.selectIndex_s;
            var duo = client_height - (tha.selectIndex_s + 1) * rowh;
            if (this.selectIndex_s == 0) {
              scroll_dom.scrollTop = 0;
            }
            if (
              scroll_dom.scrollTop + client_height <
              (tha.selectIndex_s + 1) * rowh
            ) {
              scroll_dom.scrollTop = Math.abs(duo);
            }
          }
          if (event.keyCode == 38) {
            this.selectIndex_s = this.selectIndex_s - 1;
            this.selectIndex_s < 0
              ? (tha.selectIndex_s = this.el_table.data.length - 1)
              : this.selectIndex_s;
            var gai = scroll_dom.scrollTop - tha.selectIndex_s * rowh;
            gai > 0 ? (scroll_dom.scrollTop -= gai) : "";
            if (tha.selectIndex_s == this.el_table.data.length - 1) {
              scroll_dom.scrollTop =
                this.el_table.$el.querySelectorAll(".el-table__body")[0]
                  .offsetHeight - client_height;
            }
          }
  
          this.el_table.setCurrentRow(this.el_table.data[tha.selectIndex_s]);
        }
      },
    },
    created() {
      this.$parent.menbanref = this;
      this.width=this.outwidth;
      this.height=this.outheight;
    },
  
    watch: {},
    components: {},
  };
  </script>

  <style lang="scss" scoped>
  .issolota {
    overflow: auto;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  }
  .table_change_moban {
    position: fixed;
    left: 0;
    top: 0;
    background: white;
    z-index: 99991;
  }
  </style>
  