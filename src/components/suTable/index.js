/*
 * @Author: yjb
 * @Date: 2023-04-11 09:06:25
 * @FilePath: \his2023\src\components\suTable\index.js
 * @Description: 
 */

// 导入单个组件


import suTable from './suTable.vue';
import suTableColumn from './suTableColumn';
import suCheckbox from './suCheckbox.jsx';

import suTableSync from './suTableSync.jsx';
import suTableEdit from './suTableEdit.vue';
import suSelect from './suSelect';
import suOption from './suOption';
import suPopover from './suPopover'
import suTableMenban from './suTableMenban.vue'

import searchSelectval from "@/components/searchSelectVal/index.vue"
// 以数组的结构保存组件，便于遍历
// const components = [
//     suTable,
//     suTableColumn,
//     suCheckbox,
//     suTableSync,
//     suTableEdit,
//     suSelect,
//     suOption,
//     suPopover,
//     suTableMenban,
//     searchSelectval,
// ];
// 定义 install 方法
let install = function (Vue) {
    if (install.installed) return;
    install.installed = true;
    Vue.component('suTable', suTable);
    Vue.component('suTableColumn', suTableColumn);
    Vue.component('suCheckbox', suCheckbox);
    Vue.component('suTableSync', suTableSync);
    Vue.component('suTableEdit', suTableEdit);
    Vue.component('suSelect', suSelect);
    Vue.component('suOption', suOption);
    Vue.component('suPopover', suPopover);
    Vue.component('suTableMenban', suTableMenban);
};

let sutables = {
    install,
    version: "sutable.vue3.0"
};

export default sutables;

