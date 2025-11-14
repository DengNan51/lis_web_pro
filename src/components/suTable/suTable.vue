<template>
  <div
    class="su-table-out su-table-out-edit-class"
    ref="tableout"
    style="
      display: flex;
      flex-direction: column;
      position: relative;
      height: 100%;
      width: 100%;
    "
  >
    <div style="display: none"><slot></slot></div>
    <div
      class="su-table-xx"
      :style="{ left: xx_data.left + 'px' }"
      v-show="xx_data.show"
    ></div>
    <!--header-->
    <template v-if="showbody">
      <!-- @scroll="setscroll" -->
      <div
        class="su-table-out-bodys"
        @scroll="setscroll"
        @mousewheel="
          event => {
            event.stopPropagation();
          }
        "
        ref="bodyoutref"
        style="flex: 1; overflow: auto"
      >
        <su-table-body
          :rowHeight="rowHeight"
          :tableData="tableData"
          :headerData_mo="headerData_mo"
          :isGdHeight="isGdHeight"
          ref="tablebody_ref"
          :style="{ width: bodyWidth + 'px' }"
        ></su-table-body>
        <div
          :style="{ width: bodyWidth + 'px' }"
          style="
            display: flex;
            flex: 1;
            align-items: center;
            justify-content: center;
          "
          v-if="!tableData || tableData.length === 0"
        >
          <span style="color: #909399">暂无数据</span>
        </div>
      </div>
    </template>
  </div>
</template>
<script>
import suTableBody from "./suTableBody.jsx";
import thottles from "./thottles";
import ob from "./observer.js";
export default {
  name: "suTable",
  //   provide() {
  //     return {
  //       setHeader: this.setHeader_fn
  //     };
  //   },
  inject: {
    stbob: {
      default: false
    }
  },
  provide() {
    return !this.stbob
      ? {
          stbob: this.stbobs,
          setHeader: this.setHeader_fn
        }
      : { setHeader: this.setHeader_fn };
  },
  data() {
    return {
      stbobs: ob,
      headpdwidth: 0,
      initIsFirst: true,
      thottles_scroll: new thottles(),
      thottles_valueChange: new thottles(),
      thottles_checked_init: new thottles(),
      thottles_checked_change: new thottles(),
      thottles_init: new thottles(),
      thottles_init2: new thottles(),
      thottles_pre_next: new thottles(),
      myDefData: ["suChecked", "suActive", "$copyIndex"],
      initCheckedisld: true, //拦截
      isIndeterminate: false,
      checkedArr: [],
      suChecked: false,
      haveCheckbox: false,

      isEditRef: {
        $copyIndex: null,
        $el: null
      },
      sync: false,
      xx_data: {
        left: 0,
        show: false
      }, //控制虚线
      showbody: false,
      activeindex: "",
      mousmoveindex: null,
      suHeaderHeight: 0,
      bodyHeight: 0,
      bodyleft: 0,
      bodytop: 0,
      headerData_mo: [], //所有的column
      headerData: [], //用于渲染header节点 body节点
      columnList: [],
      scrollWidth: 0,

      durg_from: "",
      thTarget: null,
      durg_down: false, //拖拽中
      startdurgx: 0, //拖拽起点
      startdurgx_s: 0, //鼠标按下的位置
      isresize_move: false
    };
  },
  props: {
    isGdHeight: {
      default: true,
      type: Boolean
    },
    rowHeight: {
      type: [String, Number],
      default: 33
    },
    hoverItem: {
      type: [String, Number],
      default: -1
    },
    colClass: {
      type: [Function, String],
      default: ""
    },
    rowClass: {
      type: [Function, String],
      default: ""
    },
    tableData: {
      default: () => [],
      type: Array
    }
  },
  created() {},
  beforeUnmount() {
    if (!this.$parent.isSuTableSync) {
      this.stbobs.remove("setSuTable");
      this.stbobs.remove("removeSuTable");
    }
    // this.thottles_scroll=''
    // this.thottles_checked_init=''
    // this.thottles_checked_change=''
    // this.thottles_init=''
    // this.thottles_init2=''
    // this.thottles_pre_next=''
    // this.thottles_valueChange = ''

    //  console.log(this.$emit)
    this.$emit("update:tableData", []);
    // for(var sd in this.data){

    // }
  },
  methods: {
    setHeader_fn(colum) {
      this.headerData_mo.push(colum);
    },
    set_headerdata(data) {
      // this.columnList.push(data);
      this.headerData = data;
    },
    set_val_all(vals) {
      this.initCheckedisld = false;
      if (this.$parent.isSuTableSync) {
        this.$parent.tableData.forEach((val, index) => {
          if (this.$parent.tableData[index].suChecked_disabled) {
            return;
          }
          if (vals) {
            this.$parent.tableData[index].suChecked = true;
          }
          if (!vals) {
            this.$parent.tableData[index].suChecked = false;
          }
        });
      }
      this.tableData.forEach((arr, ind) => {
        if (this.tableData[ind].suChecked_disabled) {
          return;
        }
        if (vals) {
          this.tableData[ind].suChecked = true;
        }
        if (!vals) {
          this.tableData[ind].suChecked = false;
        }
      });
      this.isIndeterminate = false;
      this.$nextTick(() => {
        this.initCheckedisld = true;
        this.initChecked();
      });

      this.checkedChange();
    },
    set_checked(index, val) {
      let rowdata = {};
      //  console.log(this.$parent,index,val)

      if (this.$parent.isSuTableSync) {
        rowdata = this.$parent.tableData[this.$parent.datas[index].$copyIndex];
        this.$parent.tableData[this.$parent.datas[index].$copyIndex].suChecked =
          val;
      } else {
        rowdata = this.tableData[index];
        this.tableData[index].suChecked = val;
      }

      this.initChecked();

      this.$emit("checkedClick", rowdata);

      this.checkedChange();
    },

    checkedChange() {
      this.$nextTick(() => {
        // this.checkedArr=this.get_checked();
        this.$emit("checkedChange", this.get_checked());
      });
    },
    get_checked() {
      let arrs = [];

      this.$parent.tableData.forEach(val => {
        if (val.suChecked) {
          arrs.push(val);
        }
      });

      return arrs;
    },
    //初始化表头checked
    initChecked() {
      this.thottles_checked_init.timeEnd(() => {
        let have_select = false;
        let have_noselect = false;
        if (!this.$parent.tableData) {
          return;
        }
        this.$parent.tableData.forEach(val => {
          if (val.suChecked) {
            have_select = true;
          }
          if (!val.suChecked) {
            have_noselect = true;
          }
        });

        if (this.tableData.length == 0) {
          this.isIndeterminate = false;
          this.suChecked = false;
        }

        if (have_select && have_noselect) {
          this.isIndeterminate = true;
          return;
        }
        if (have_select && !have_noselect) {
          this.isIndeterminate = false;
          this.suChecked = true;
          return;
        }
        if (!have_select && have_noselect) {
          this.isIndeterminate = false;
          this.suChecked = false;
          return;
        }
      }, 100);
    },

    setEdit(edit) {
      this.isEditRef = edit;
    },

    getRowEdit(row) {
      let editfixed = [];
      let edit = [];
      edit = this.$refs.tablebody_ref.get_row_edit(row);

      return { editArr: edit };
      /* console.log(edit);
                console.log(editfixed);*/
    },
    set_scroll_left(edit) {
      if (this.headerData[0].fixed) {
        let hidex =
          this.leftFixedWidth +
          this.$refs.tableout.getBoundingClientRect().left -
          edit.getBoundingClientRect().left;
        if (hidex > 0) {
          this.$refs.bodyoutref.scrollLeft =
            this.$refs.bodyoutref.scrollLeft - hidex;
        }
      }
    },
    getNextEdit(row, col, types) {
      //console.log(row);
      let maxCol = this.headerData.length - 1;
      let cols = col == maxCol ? 0 : parseFloat(col + 1);
      let rows = col == maxCol ? parseFloat(row + 1) : row;
      if (types == "to_pre") {
        cols = col == 0 ? maxCol : parseFloat(col - 1);
        rows = col == 0 ? parseFloat(row - 1) : row;
      }

      let editfixed = null;
      let edit = null;
      edit = this.$refs.tablebody_ref.get_edit(rows, cols, types);

      if (edit) {
        return edit;
      } else {
        if (rows > this.tableData.length - 1) {
          // console.log('终止查找 已到最后一个');
          return false;
        }
        if (rows < 0 || cols < 0) {
          return false;
        }
        return this.getNextEdit(rows, cols, types);
      }
    },
    set_durgData(val) {
      this[val.key] = val["value"];
    },
    set_durg_from(val) {
      this.durg_from = val;
    },
    border_upclick() {
      this.$refs.headerOut.border_upclick();
    },

    bodymousemove() {
      //  this.$refs.headerOut.headerMouseMove()
      //如果在拖拽中
      if (this.durg_down) {
        this.$refs.headerOut.headerMouseMove();
        return;
      }
    },

    set_xx_type(data) {
      this.xx_data = { ...this.xx_data, ...data };
      //  console.log(this.xx_data.left)
    },

    //滚轮 js控制表格滚动
    get_editArrs() {},

    fixed_set_body_scroll() {
      if (event.wheelDelta < 0) {
        this.$refs.bodyoutref.scrollTop += 10;
      } else {
        this.$refs.bodyoutref.scrollTop -= 10;
      }
    },
    set_mousmoveindex(index) {
      this.mousmoveindex = index;
    },
    change_activeindex(type = "next") {
      this.thottles_pre_next.timeIn(() => {
        let aind = typeof this.activeIndex == "number" ? this.activeIndex : -1;
        let ins = type == "next" ? parseFloat(aind + 1) : parseFloat(aind - 1);

        if (type == "next" && ins == this.tableData.length) {
          ins = 0;
        }
        if (type == "pre" && ins < 0) {
          ins = this.tableData.length - 1;
        }
        this.$refs.bodyoutref
          ? (this.$refs.bodyoutref.scrollTop = ins * 33)
          : "";

        this.set_activeindex(ins);
      }, 160);
    },
    setdefdata(data) {
      let datas = { ...data };
      // this.myDefData.forEach((arr,index)=>{
      //      delete datas[arr]
      // });
      return datas;
    },
    get_active_row() {
      return (this.activeIndex || parseFloat(this.activeIndex) >= 0) &&
        this.tableData.length > 0
        ? this.setdefdata(this.tableData[this.activeIndex])
        : "";
    },
    clear_activeindex() {
      this.activeIndex = "";
      if (this.$parent.$options.name !== "suTableSync") {
        this.tableData.forEach((arr, ind) => {
          if (arr.suActive) {
            this.tableData.splice(ind, 1, {
              ...this.tableData[ind],
              ...{ suActive: false }
            });
          }
        });
      }

      if (this.$parent.$options.name == "suTableSync") {
        this.$parent.tableData.forEach((arr, ind) => {
          if (arr.suActive) {
            this.$parent.setData(ind, { suActive: false });
          }
        });
        //this.$parent.setTableData()
      }
    },
    set_activeindex(index) {
      this.activeIndex = index;
      if (
        this.$parent.$options.name !== "suTableSync" &&
        this.tableData[index]
      ) {
        this.tableData.forEach((arr, ind) => {
          if (ind != index && arr.suActive) {
            this.tableData.splice(ind, 1, {
              ...this.tableData[ind],
              ...{ suActive: false }
            });
          }
        });
        this.tableData.splice(index, 1, {
          ...this.tableData[index],
          ...{ suActive: true }
        });
      }

      if (
        this.$parent.$options.name == "suTableSync" &&
        this.$parent.tableData[index]
      ) {
        this.$parent.tableData.forEach((arr, ind) => {
          if (ind != index && arr.suActive) {
            this.$parent.setData(ind, { suActive: false });
          }
        });
        this.$parent.setData(index, { suActive: true });
        //this.$parent.setTableData()
      }
    },
    set_checkboxindex(index, type = true) {
      this.checkedChange();
    },
    setleftsc() {
      this.bodyleft = this.$refs.bodyoutref.scrollLeft;
    },
    //body滚动触发
    setscroll() {
      event && event.stopPropagation();
      if (!this.$refs.bodyoutref) {
        return;
      }

      this.thottles_scroll.timeEnd(() => {
        if (
          this.$refs.bodyoutref.clientHeight +
          Math.ceil(this.$refs.bodyoutref.scrollTop) >=
          this.$refs.tablebody_ref.$el.offsetHeight
        ) {
          this.$emit("tableBottom");
        }
      }, 200);

      this.$nextTick(() => {
        this.bodytop = this.$refs.bodyoutref.scrollTop;
        this.bodyleft = this.$refs.bodyoutref.scrollLeft;
        this.headpdwidth =
          this.$refs.bodyoutref.offsetWidth - this.$refs.bodyoutref.clientWidth;
      });
    },

    set_init() {
      return;
      //   console.log(this.$refs.bodyoutref.offsetHeight,888)
      this.bodyHeight = this.$refs.bodyoutref.offsetHeight;
      // this.suHeaderHeight=this.$refs.suHeaderFef.offsetHeight;
      this.scrollWidth =
        this.$refs.bodyoutref.offsetWidth - this.$refs.bodyoutref.clientWidth;
      this.headpdwidth =
        this.$refs.bodyoutref.offsetWidth - this.$refs.bodyoutref.clientWidth;
    },
    set_row_class(rowdata) {
      if (this.rowClass) {
        if (typeof this.rowClass == "function") {
          return this.rowClass(rowdata);
        } else {
          return this.rowClass;
        }
      } else {
        return "";
      }
    },
    set_col_class(coldata, rowData) {
      if (this.colClass) {
        if (typeof this.colClass == "function") {
          return this.colClass(coldata, rowData);
        } else {
          return this.colClass;
        }
      } else {
        return "";
      }
    }
  },
  mounted() {
    this.sync = true;
    this.showbody = true;

    this.$nextTick(() => {
      if (this.$parent.isSuTableSync) {
        this.stbob.emit("mountedSutable", {
          sutable: this.$refs.tableout,
          initChecked: this.initChecked,
          checkedChange: this.checkedChange,
          isEditRef: this.isEditRef,
          getNextEdit: this.getNextEdit
        });
      }

      //this.set_init();
      this.initChecked();
    });
  },
  computed: {
    // headerData_cd(){
    //     return this.headerData
    // },
    //设置浮动表格宽度
    leftFixedWidth() {
      let leftFixedWidth = 0;
      if (this.headerData[0].fixed) {
        for (let sdgf = 0; sdgf < this.headerData.length; sdgf++) {
          if (this.headerData[sdgf].fixed) {
            leftFixedWidth += parseFloat(this.headerData[sdgf].width) || 160;
          } else {
            break;
          }
        }
      }
      return leftFixedWidth;
    },
    bodyWidth() {
      let allwidth = 0;
      this.headerData.forEach(arr => {
        allwidth += parseFloat(arr.width);
      });
      return allwidth;
    } //表格body宽度
  },
  watch: {
    "tableData.length"() {
      if (!this.$parent.$options.name == "suTableSync") {
        this.$nextTick(() => {
          this.initChecked();
        });
      }
    }
  },
  components: {
    suTableBody
  }
};
</script>

<style lang="scss">
.su-popover {
  ::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }
  ::-webkit-scrollbar-track-piece {
    background-color: #eaeaea;
    -webkit-border-radius: 0;
  }
  ::-webkit-scrollbar-thumb {
    background-color: #cccccc;
    height: 50px;
    outline-offset: -2px;
    outline: 2px solid #fff;
    -webkit-border-radius: 5px;
    border: 0px solid #fff;
  }
}
.suSelectOut_out:hover {
  .iconxx {
    display: block !important;
  }
}
.suSelectOut {
  outline: none;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  // border: 1px solid #dee9eb;
  //  border-radius: 4px;
  box-sizing: border-box;
  line-height: 28px;
  height: 28px;
  font-size: 14px;

  .rotate180 {
    transform: rotate(180deg);
  }
}
.suSelectMenban {
  .active_hovers {
    position: relative;
    background: #dee9eb;
  }
  .active_hovers:after {
    position: absolute;
    top: 0;
    left: -2px;
    border-left: 2px black solid;
    height: 100%;
    content: " ";
  }
  .suOptionOut_active {
    background: #3562EC  !important;
    color: white !important;
    //  color:#00c081
  }
  .suOptionOut {
    cursor: pointer;
    padding: 2px 12px;
    height: 24px;
    box-sizing: border-box;
    text-align: center;
    line-height: 22px;
    font-size: 14px;
    white-space: nowrap;
  }
  padding: 6px;
  box-sizing: border-box;
  background: white;
  z-index: 998;
  display: inline-block;
  max-height: 480px;
  overflow-y: auto;
}

.su-table-sync-out {
  ::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }
  ::-webkit-scrollbar-track-piece {
    background-color: #eaeaea;
    -webkit-border-radius: 0;
  }
  ::-webkit-scrollbar-thumb {
    background-color: #cccccc;
    height: 50px;
    outline-offset: -2px;
    outline: 2px solid #fff;
    -webkit-border-radius: 5px;
    border: 0px solid #fff;
  }
  flex: 1;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
}
.su-table-out-edit-class {
  ::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }
  ::-webkit-scrollbar-track-piece {
    background-color: #eaeaea;
    -webkit-border-radius: 0;
  }
  ::-webkit-scrollbar-thumb {
    background-color: #cccccc;
    height: 50px;
    outline-offset: -2px;
    outline: 2px solid #fff;
    -webkit-border-radius: 5px;
    border: 0px solid #fff;
  }

  table {
    border-collapse: separate;
    td {
      padding: 2px;

      box-sizing: border-box;
      > div {
        // display:flex;
        // align-items: center;
        line-height: 28px;
        min-height: 28px;
        width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        > div {
          width: 100%;
        }
      }
    }
  }
}
.su-table-out {
  box-sizing: border-box;
  flex: 1;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border: 1px solid #dee9eb;
  font-size: 14px;
  position: relative;

  .su-table-xx {
    width: 0;
    height: 100%;
    position: absolute;
    border-left: 1px dashed darkgrey;
    left: 100px;
    top: 0;
    z-index: 9989;
  }
  .su_hover_tr:hover {
    background: #e1f6ec;
    .sutable_isfixed{
      background: #e1f6ec;
    }
    // opacity: 0.5;
  }
  .su_active_tr {
    background: #3562EC  !important;
    color: white;
  }
  .su-table-out-header {
    -webkit-overflow-scrolling: touch;
    overflow: hidden;
    flex-shrink: 0;
  }
  .su-table-out-header td,
  th,
  .su-table-out-header-fixed-right td,
  th {
    background: #f5f7fa;
    font-weight: normal;
    color: #909399;
    border-top: 1px solid #ebeef5;
  }
  .su-table-out-header-fixed-right {
    position: absolute;
    top: 0;
    left: 0;
  }
  tbody {
    background: white;
  }
  thead {
    th {
      position: sticky;
      z-index: 11;
    }
  }
  table {
    -webkit-overflow-scrolling: touch;
    td,
    th {
      box-sizing: border-box;
      border-bottom: 1px solid #ebeef5;
      border-right: 1px solid #ebeef5;
    }

    font-size: 14px;
    table-layout: fixed;
    /* width:100%*/
  }
  .su-table-out-header th {
    border-bottom: 0;
  }
  .su-table-out-header tr:last-child {
    border-bottom: 1px solid #a6adb5;
  }
  .su-table-out-header-fixed-right th {
    border-bottom: 0;
  }
  .su-table-out-bodys {
    background: white;
    display: flex;
    flex-direction: column;
    -webkit-overflow-scrolling: touch;
  }
  .su-table-out-bodys-flexd-right {
    background: white;
    position: absolute;
    top: 0;
    left: 0;
    overflow: hidden;
  }
  .bodysleft0 {
    box-shadow: 10px 1px 10px -10px #888888;
  }
  // .bodysleft1{
  //     box-shadow:  2px 10px 10px  #888888;
  // }
  .su_lastleftfixed:before {
    box-shadow: inset 10px 0 10px -10px rgba(0, 0, 0, 0.4);
    content: "";
    position: absolute;
    right: -10px;
    top: 0px;
    width: 10px;
    bottom: -1px;
    overflow-x: hidden;
    overflow-y: hidden;
    touch-action: none;
    pointer-events: none;
  }
  .su_lastrightfixed:before {
    box-shadow: inset -10px 0 10px -10px rgba(0, 0, 0, 0.4);
    content: "";
    position: absolute;
    left: -10px;
    top: 0px;
    width: 10px;
    bottom: -1px;
    overflow-x: hidden;
    overflow-y: hidden;
    touch-action: none;
    pointer-events: none;
  }
  td.sutable_isfixed {
    background: white;
  }
  th.sutable_isfixed {
    background: #f5f7fa;
  }
  .su_active_tr {
    .sutable_isfixed {
      background: #3562EC   !important   ;
    }
  }
  .sutable_isfixed {
    position: sticky;
    // background: white;
    z-index: 9;
  }
  td,
  .su-table-edit {
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .su-checkbox {
    box-sizing: initial;
    background: white;
    border: 1px solid darkgrey;
    border-radius: 3px;
    width: 14px;
    height: 14px;
    display: inline-block;
    position: relative;
    white-space: nowrap;
    color: #5a5e66;
    font-size: 14px;
    cursor: pointer;
    user-select: none;
  }
  .su-checkbox-is-checkbox.su-checkbox,
  .su-checkbox-indeterminate.su-checkbox {
    background: #3562EC ;
    border-color: #3562EC ;
  }

  .su-checkbox-indeterminate:before {
    position: absolute;
    left: 2px;
    top: 5px;
    content: "";
    width: 10px;
    height: 1px;
    border-bottom: 2px solid white;
  }
  .su-checkbox-is-checkbox:after {
    transform: rotate(-45deg);
    position: absolute;
    left: 1px;
    top: 3px;
    content: "";
    width: 10px;
    height: 4px;
    border-left: 2px solid white;
    border-bottom: 2px solid white;
  }

  .su-table-checkbox {
    min-height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    .su_ck_disabled {
      background-color: #edf2fc;
      border-color: #dcdfe6;
      cursor: not-allowed;
    }
    .su-checkbox-is-checkbox.su_ck_disabled:after {
      border-color: #c0c4cc;
    }
  }

  table th {
    padding: 5px 2px;
  }
  .su_align_right {
    text-align: right;
  }
  .su_align_center {
    text-align: center;
  }
  .su_align_left {
    text-align: left;
  }

  /*suTableEdit*/
  .focusClass {
    border: 1px solid #a6c7ff;
    border-radius: 4px;
  }
  .su_active_tr .focusClass {
    border: 1px solid white;
  }
  .inEdit_class {
    border: 0 !important;
    border-radius: 0 !important;
    color: black;
  }
  .su-select-out {
    outline: none;
  }
  .su-table-edit {
    .el-input__suffix {
      right: 0;
    }
    > input,
    > div {
      box-sizing: border-box;
    }
    .el-input__inner {
      height: 28px !important;
    }

    .el-icon-circle-close:before {
      content: "X";
      height: 100%;
      line-height: 2;
      width: 20px;
      display: inline-block;
      vertical-align: middle;
      color: darkgray;
      font-size: 14px;
      font-weight: bold;
    }
    .el-icon-circle-close:hover {
      cursor: pointer;
    }

    .el-date-editor {
      .el-input__icon {
        line-height: 27px;
      }
      .el-input__inner {
        height: 100%;
      }
    }

    input {
      border: 0;
      border-radius: 4px;
      outline: none;
      box-shadow: 0px 0px 1px blue inset;
      padding: 0 3px;
      font-size: 14px;
    }
    box-sizing: border-box;
    max-height: 28px;
    line-height: 28px;
    overflow: hidden;
    height: 28px;
    /* height: 100%;*/
    min-height: 28px;
    width: 100%;
  }
  /*.disabled_class{
           color: #8c939d;
            border-color: #dee9eb;

        }*/
  /*suTableEdit*/
}
</style>
