<template>
  <div
    class="su-table-edit"
    ref="su_table_edit_out_div"
    :class="{
      focusClass: focusClass,
      inEdit_class: inEdit,
      disabled_class: disabled
    }"
    :title="showText()"
    :data-row="row"
    :data-col="col"
  >
    <template v-if="!inEdit">
      {{ showText() }}
    </template>
    <template v-else>
      <template v-if="layer == 'input'">
        <input
          style="height: 27px; line-height: 27px; width: 100%"
          @input="setmaxlength('inputValue')"
          :type="type"
          :step="step"
          @keydown="input_keydown"
          ref="editInput"
          @blur="editInputBlur"
          v-model="inputValue"
        />
      </template>
      <template v-if="layer == 'auto'">
        <input
          style="height: 27px; line-height: 27px; width: 100%"
          @click.stop=""
          @input="setmaxlength('inputAutoValue')"
          :type="type"
          :format="format"
          @keydown="auto_keydown"
          ref="editAuto"
          @blur="editAutoBlur"
          v-model="inputAutoValue"
        />
      </template>
      <template v-if="layer == 'select' || layer == 'selectSearch'">
        <su-select
          :minWidth="$refs.su_table_edit_out_div.clientWidth"
          style="height: 100%; width: 100%"
          ref="suselectref"
          @keydown="select_keydown"
          @empty_enter="tabFn"
          @tab="tabFn"
          @onActive="set_select"
          @close="hideEdit"
          :multiple="multiple"
          :dflabel="dflabel"
          v-model="selectValue"
          @valueSearch="selectSearch_valueSearch"
          :searchType="layer == 'selectSearch' ? 'search' : 'input'"
        >
          <su-option
            v-for="(item, index) in selectData"
            :key="index"
            :label="item[select_label]"
            :value="item[select_value]"
          >
            <slot :row="item"></slot>
          </su-option>
        </su-select>
      </template>
      <!-- <template v-if="layer=='selectSearch'">
                <su-select :minWidth='$refs.su_table_edit_out_div.clientWidth' @valueSearch="selectSearch_valueSearch" searchType="search" style="height: 100%;width: 100%" ref="suselectref"   @keydown="select_keydown"   @empty_enter="tabFn" @tab="tabFn"   @onActive="set_select" @close="hideEdit" v-model="selectValue">
                    <su-option v-for="item,index in  selectData"  :key="item[select_value]+'d'+index" :label="item[select_label]" :value="item[select_value]">
                        <slot :row="item"></slot>
                    </su-option>
                </su-select>
            </template> -->
    </template>
  </div>
</template>
<script>
import thottles from "./thottles";
export default {
  name: "suTableEdit",
  inject: ["stbob"],
  data() {
    return {
      eventKeyCode: "",
      thottles_inputValue: new thottles(),
      thottles_autoKeyCode: new thottles(),
      thottles_showEdit: new thottles(),
      focusClass: false,
      $copyIndex: null,
      $copyRow: null,
      rangindex: "",
      inEdit: false,
      inputAutoValue: "",
      dateValue: "",
      autoSelectValue: "", //建议input 选择了数据
      inputValue: "",
      selectValue: "",
      suElSelectLabel: "",
      suElSelectSearch_data: {},
      upwatch_inputAutoValue: () => {},
      upwatch_inputValue: () => {}
    };
  },
  created() {},
  mounted() {
    this.stbob.emit("setSuTable", {
      getAllData: this.getAllData,
      showFocusClass: this.showFocusClass,
      hideFocusClass: this.hideFocusClass,
      showNextEdit: this.showNextEdit,
      showEdit: this.showEdit
    });
  },
  props: {
    placement: {
      default: "center"
    },
    offset: {
      default: 0
    },
    clearable: { default: true },
    maxlength: {
      default: -1
    },
    apiPath: "",
    arrName: "",
    sendData: {},
    hoverItem: {
      default: -1,
      type: Number
    },
    format: {
      default: "yyyy-MM-dd HH:mm:ss",
      type: String
    },
    //自定义弹层内的table
    tableRef: {
      default: () => {
        return null;
      }
    },
    //自定义弹层
    autoRef: null,
    disabled: {
      default: false
    },
    skip: {
      default: false
    },
    selectData: {
      default: () => {
        return [];
      },
      type: Array
    }, //单选下拉数据
    select_label: "", //
    select_value: "", //
    dflabel: "",
    type: "",
    step: "",
    //当前列
    col: null,
    //当前行
    row: null,
    layer: {
      default: "input",
      type: String
    },
    fixed: {
      default: false,
      type: Boolean
    },
    modelValue: {
      default: "",
      type: [String, Number, Array]
    },
    multiple: {
      default: false,
      type: Boolean
    }
  },
  beforeUnmount() {
    this.unbindfn();

    this.stbob.emit("removeSuTable", {
      row: this.row,
      col: this.col
    });

    this.thottles_autoKeyCode = "";
    this.thottles_showEdit = "";
    // this.focusClass=''
    // this.$copyIndex=''
    // this.$copyRow=''
    // this.rangindex=''
    // this.inEdit=''
    // this.inputAutoValue=''
    // this.dateValue=''
    // this.autoSelectValue=''
    // this.inputValue=''
    // this.selectValue=''
    this.suElSelectLabel = "";
    this.suElSelectSearch_data = "";
    // this.upwatch_inputAutoValue=''
    // this.upwatch_inputValue=''
  },
  methods: {
    getAllData() {
      return {
        skip: this.skip,
        row: this.row,
        col: this.col,
        disabled: this.disabled
      };
    },
    unbindfn() {
      //  window.removeEventListener('click',this.hideEdit)

      this.upwatch_inputAutoValue();
      this.upwatch_inputValue();
    },
    autoSelect(val) {
      this.autoSelectValue = val;
      this.$nextTick(() => {
        this.suElAutocompleteSelect_keydown();
      });
    },
    //搜索建议返回
    querySearchAsync(queryString, cb) {
      this.thottles_inputValue.timeEnd(() => {
        this.$emit("querySearchAsync", queryString, cb);
      }, 500);
    },
    setmaxlength(type = "inputValue") {
      if (this.maxlength >= 0 && this[type].length > this.maxlength) {
        this[type] = this[[type]].slice(0, this.maxlength);
      }
    },
    set_suElSelectSearch_data(val, data) {
      if (data) {
        this.suElSelectSearch_data = { ...data };
      } else {
        this.suElSelectSearch_data = {};
      }
    },

    //可搜索下拉
    selectSearch_valueSearch(val, update) {
      this.$emit("selectSearch", val, update);
    },
    select_keydown() {
      if (event.keyCode == 9) {
        event.preventDefault();
      }

      this.eventKeyCode = event.keyCode;
      if (event.keyCode === 37 && event.ctrlKey) {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit("to_pre");
      }
    },
    date_keyup() {
      event.stopPropagation();
      event.preventDefault();
    },
    date_keydown() {
      if (event.keyCode === 9) {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit();
      }
      if (event.keyCode === 37 && event.ctrlKey) {
        event.stopPropagation();
        event.preventDefault();

        this.$refs.editSuDatePicker.hidePicker();
        this.showNextEdit("to_pre");
      }
    },
    suElAutocompleteSelect_keydown() {
      if (
        this.autoSelectValue ||
        !event.keyCode ||
        event.keyCode === 13 ||
        event.keyCode === 9
      ) {
        event.preventDefault();
        event.stopPropagation();
        if (this.confirm()) {
          return;
        } else {
          //直接赋值

          this.$parent.$parent.$parent.setDataByRow &&
            this.$parent.$parent.$parent.setDataByRow(
              this.$parent.$parent.tableData[this.row].$copyIndex,
              this.$parent.$parent.tableData[this.row]
            );
        }
      }
      if (
        event.keyCode === 13 ||
        this.autoSelectValue ||
        event.keyCode === 9 ||
        !event.keyCode
      ) {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit();
        return;
      }
      if (
        event.keyCode === 37 &&
        event.target.selectionEnd != null &&
        event.target.selectionEnd.toString() == "0"
      ) {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit("to_pre");
      }
    },
    //input 赋值
    input_keydown() {
      if (event.keyCode == 13 || event.keyCode == 9) {
        if (this.confirm()) {
          return;
        }
        let inputValue = this.inputValue;
        if (this.layer == "input" && this.type == "datetime-local") {
          inputValue = inputValue.replace(/[A-Z]/gi, " ");
        }

        this.$emit("update:modelValue", inputValue);

        this.$parent.$parent.$parent.setDataByRow &&
          this.$parent.$parent.$parent.setDataByRow(
            this.$parent.$parent.tableData[this.row].$copyIndex,
            this.$parent.$parent.tableData[this.row]
          );
      }
      // if(event.keyCode==9){
      //     if(this.$attrs.hasOwnProperty('onConfirm')){

      //     }else{
      //         this.$emit('update:modelValue',inputValue);

      //         this.$parent.$parent.$parent.setDataByRow(this.$parent.$parent.tableData[this.row].$copyIndex,this.$parent.$parent.tableData[this.row]);

      //     }

      // }
      if (event.keyCode === 9 || event.keyCode === 13) {
        event.stopPropagation();
        event.preventDefault();

        this.showNextEdit();
      }
      // if(event.keyCode===37 && event.target.selectionEnd!=null && event.target.selectionEnd.toString()=='0' ){
      //     event.stopPropagation();
      //     event.preventDefault();
      //     this.showNextEdit('to_pre')
      // }
      if (event.keyCode === 37 && event.ctrlKey) {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit("to_pre");
      }
    },
    auto_keydown() {
      if (this.tableRef && this.autoRef) {
        if (event.keyCode === 40) {
          this.tableRef.change_activeindex("next");
          return;
        }
        if (event.keyCode === 38) {
          this.tableRef.change_activeindex("pre");
          return;
        }
      }
      if (event.keyCode === 37 && event.target.selectionEnd.toString() == "0") {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit("to_pre");
        return;
      }
      if (event.keyCode === 9) {
        event.stopPropagation();
        event.preventDefault();
        this.showNextEdit();
        return;
      }
      if (this.inEdit) {
        let codess = event.keyCode,
          ctrlKey = event.ctrlKey;
        if (codess == "114") {
          event.stopPropagation();
          event.preventDefault();
        }
        if (this.$attrs.onAutoKeyup != undefined) {
          this.thottles_autoKeyCode.timeEnd(() => {
            this.$emit(
              "autoKeyup",
              {
                activeData: this.tableRef ? this.tableRef.get_active_row() : "",
                value: this.inputAutoValue,
                row: this.$parent.$parent.tableData[this.row]["$copyIndex"],
                keyCode: codess,
                ctrlKey: ctrlKey
              },
              this.showNextEdit
            );
          }, 300);
        }
      }
    },
    tabFn() {
      event.stopPropagation();
      event.preventDefault();
      if (
        (event.keyCode == 13 && this.layer == "select") ||
        (event.keyCode == 13 && this.layer == "selectSearch")
      ) {
        this.showNextEdit();
      }
      if (event.keyCode == 9) {
        this.showNextEdit();
      }
    },
    showNextEdit(types = "") {
      if (this.layer == "auto") {
        this.autoRef.hideMenban(false);
      }
      this.hideEdit().then(() => {
        let edit = this.$parent.$parent.getNextEdit(this.row, this.col, types);

        if (edit) {
          if (edit.getAllData().skip) {
            edit.showNextEdit(types);
          } else {
            edit.showEdit();
          }
        } else {
          //数据模式到底跳转下一行
          this.$parent.$parent.$parent.add_scroll(
            this.row,
            (type = true) => {
              if (!type) {
                if (!types) {
                  this.$parent.$parent.$emit(
                    "lastEntry",
                    this.$parent.$parent.tableData[this.row]["$copyIndex"]
                  );
                }
              } else {
                let nextedt = this.$parent.$parent.getNextEdit(
                  types == "to_pre" ? this.row : this.row - 1,
                  types == "to_pre" ? this.$parent.headerData.length : this.col,
                  types
                );

                if (nextedt) {
                  nextedt.showEdit();
                }
              }
            },
            types
          );
        }
      });
    },

    showText() {
      return this.layer == "input" || this.layer == "auto"
        ? this.modelValue
        : this.layer == "select" || this.layer == "selectSearch"
          ? this.multiple && this.dflabel
            ? this.dflabel.join(",")
            : this.dflabel
          : "";
    },
    editInputBlur() {
      let inputValue = this.inputValue;
      if (this.layer == "input" && this.type == "datetime-local") {
        inputValue = inputValue.replace(/[A-Z]/gi, " ");
      }
      this.$emit("update:modelValue", inputValue);
      this.$parent.$parent.$parent.setDataByRow &&
        this.$parent.$parent.$parent.setDataByRow(
          this.$parent.$parent.tableData[this.row].$copyIndex,
          this.$parent.$parent.tableData[this.row]
        );

      this.hideEdit();
    },
    editAutoBlur() {},
    hideEdit() {
      this.unbindfn();

      return new Promise((success, err) => {
        if (!this.inEdit) {
          return success(true);
        }

        this.inEdit = false;
        this.set_focus_class(false);
        if (this.layer == "auto") {
          if (this.tableRef && this.autoRef) {
            this.tableRef.clear_activeindex();
          }
        }

        this.$nextTick(() => {
          success(true);
          if (this.$attrs.onHideEdit != undefined) {
            this.$emit("hideEdit", this.get_this_data());
          }
        });
      });
    },
    showEdit(types = "", next = "") {
      if (this.disabled || this.inEdit) {
        return;
      }
      this.eventKeyCode = "";
      this.thottles_showEdit.timeEnd(() => {
        this.inEdit = true;
        this.autoSelectValue = ""; //还原 建议input 有被选择标识
        this.$copyIndex = this.$parent.$parent.tableData[this.row].$copyIndex;
        //回到当前编辑框位置
        this.$nextTick(() => {
          if (!this.$parent.headerData[this.col].fixed) {
            this.$parent.$parent.set_scroll_left(
              this.$refs.su_table_edit_out_div
            );
          }
        });
        //设置当前编辑对象常用数据到table组件
        this.$parent.$parent.setEdit(this);
        if (this.layer == "input") {
          this.inputValue = this.modelValue || "";
          this.upwatch_inputValue = this.$watch("inputValue", (val, oldVal) => {
            if (this.inEdit) {
              this.thottles_inputValue.timeEnd(() => {
                if (this.$attrs.onEditValueChange != undefined) {
                  this.$emit("editValueChange", this.get_this_data());
                }
              }, 200);
            }
          });
          this.$nextTick(() => {
            this.$refs.editInput.focus();
            this.$refs.editInput.select();
          });
        }

        if (this.layer == "select" || this.layer == "selectSearch") {
          this.selectValue = this.modelValue || "";
          this.$nextTick(() => {
            this.$refs.suselectref.showMenban();
          });
        }

        if (this.layer == "auto") {
          this.tableRef ? this.tableRef.setscroll() : "";
          this.inputAutoValue = this.modelValue || "";
          this.upwatch_inputAutoValue = this.$watch(
            "inputAutoValue",
            (val, oldVal) => {
              if (this.inEdit) {
                this.thottles_inputValue.timeEnd(() => {
                  if (this.$attrs.onEditValueChange != undefined) {
                    this.$emit("editValueChange", {
                      value: val,
                      col: this.col,
                      row: this.$parent.$parent.tableData[this.row][
                        "$copyIndex"
                      ]
                    });
                  }
                }, 200);
              }
            }
          );

          this.$nextTick(() => {
            this.$refs.editAuto.focus();
            this.$refs.editAuto.select();
            this.autoRef.showMenban(this.$refs.editAuto, {
              inEdit: this.inEdit,
              hideEdit: this.hideEdit
            });
          });
        }
        //触发开启编辑钩子

        if (this.$attrs.onOpenEdit != undefined) {
          this.$nextTick(() => {
            this.$emit("openEdit", this.get_this_data());
          });
        }
        this.stbob.emit("inEditData", {
          layer: this.layer,
          autoRef: this.autoRef,
          inEdit: this.inEdit,
          unbindfn: this.unbindfn,
          hideEdit: this.hideEdit
        });
        this.set_focus_class(true);
      }, 100);
    },
    set_focus_class(types = false) {
      //设置当前行的可编辑td高亮
      let rowDatas = this.$parent.$parent.getRowEdit(this.row);
      rowDatas.editArr.forEach(ars => {
        if (types) {
          ars.getAllData().disabled ? "" : ars.showFocusClass();
        } else {
          ars.hideFocusClass();
        }
      });
    },
    showFocusClass() {
      this.focusClass = true;
    },
    hideFocusClass() {
      this.focusClass = false;
    },
    get_this_data() {
      let data = {
        el: this.$refs.su_table_edit_out_div,
        row: this.$parent.$parent.tableData[this.row]["$copyIndex"],
        col: this.col,
        label:
          this.layer == "select" || this.layer == "selectSearch"
            ? this.dflabel
            : this.layer == "suElSelect" || this.layer == "suElSelectSearch"
              ? this.suElSelectLabel
              : "",
        value:
          this.layer == "select" ||
          this.layer == "selectSearch" ||
          this.layer == "suElSelect" ||
          this.layer == "suElSelectSearch"
            ? this.selectValue
            : this.layer == "date"
              ? this.dateValue
              : this.layer == "input" || this.layer == "suElAutocomplete"
                ? this.inputValue
                : this.layer == "auto"
                  ? this.inputAutoValue
                  : ""
      };
      return data;
    },
    //select 外部赋值 反写label
    //date 选择值的时候触发 赋值
    set_date(date) {
      event.preventDefault();
      event.stopPropagation();
      if (this.confirm()) {
      } else {
        this.$emit("update:modelValue", this.dateValue);
        //纯数据渲染模式需要映射到最外层

        this.$parent.$parent.$parent.setDataByRow(
          this.$parent.$parent.tableData[this.row].$copyIndex,
          this.$parent.$parent.tableData[this.row]
        );

        this.showNextEdit();
      }
    },
    //select 单选/多选下拉赋值
    set_select(data) {
      this.$emit("update:dflabel", data.label);
      this.$emit("update:modelValue", data.value);
      this.$emit("editValueChange", {
        label: data.label,
        value: data.value,
        col: this.col,
        row: this.$parent.$parent.tableData[this.row]["$copyIndex"]
      });
      //纯数据渲染模式需要映射到最外层

      this.$parent.$parent.$parent.setDataByRow &&
        this.$parent.$parent.$parent.setDataByRow(
          this.$parent.$parent.tableData[this.row].$copyIndex,
          this.$parent.$parent.tableData[this.row]
        );
      if (this.multiple) {
      } else {
        this.showNextEdit();
      }
    },
    //提交
    confirm(data = {}) {
      if (this.$attrs.onConfirm != undefined) {
        var senddata = {
          row: this.$parent.$parent.tableData[this.row]["$copyIndex"],
          col: this.col,
          value:
            this.layer == "input" || this.layer == "suElAutocomplete"
              ? this.inputValue
              : this.layer == "auto"
                ? this.inputAutoValue
                : this.layer == "select" || this.layer == "selectSearch"
                  ? this.selectValue
                  : "",
          label:
            this.layer == "select" || this.layer == "selectSearch"
              ? data.label
              : "",
          item_data: this.suElSelectSearch_data
        };
        this.$emit("confirm", senddata, this.showNextEdit);
        return true;
      } else {
        return false;
      }
    }
  },
  watch: {
    modelValue(val) {
      if (this.layer == "auto") {
        this.inputAutoValue = val;
      }

      if (this.layer == "select" || this.layer == "selectSearch") {
        this.selectValue = val;
      }

      if (this.layer == "input") {
        if (this.layer == "input" && this.type == "datetime-local") {
          val = val.replace(/[A-Z]/gi, " ");
        }
        this.inputValue = val;
      }
    }
  },
  components: {}
};
</script>
