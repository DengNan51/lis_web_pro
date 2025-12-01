/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-01 10:56:14
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-01 11:30:10
 * @FilePath: \lis_web\src\hooks\useDicts.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { getDicts } from "@/api/api.js";
import { getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { ref, onMounted, getCurrentInstance } from "vue";

/**
 * 根据字典类型获取字典hooks
 * @param {string[]} dictTypes
 * @param {Boolean} isApi 初始化是否调用
 * @returns {{dicts: *}}
 *
 * @example import {useDicts} from "@/hooks/useDicts.js";
 *          const {dicts} = useDicts(['PUB_IDENTY_TYPE', 'PUB_GENDER']) ;
 *          console.log(dicts.value['PUB_IDENTY_TYPE']) ;
 */

export const useDicts = (dictTypes, isApi = true) => {
  const dicts = ref({});
  dictTypes.forEach((type) => {
    dicts.value[type] = [];
  });

  // 获取字典
  const getDictList = async (mach = []) => {
    let res = [];
    res = await getDicts([...dictTypes, ...mach]);
    dicts.value = res.data;
  };

  // 获取当前组件实例
  const instance = getCurrentInstance();
  if (instance) {
    onMounted(async () => {
      // 默认初始化获取字典
      if (isApi) {
        await getDictList();
      }
    });
  }

  return {
    dicts,
    getDictList
  };
};

export const useFixedDicts = (dictTypes, isApi = true) => {
  const fixedDicts = ref({});
  dictTypes.forEach((type) => {
    fixedDicts.value[type] = [];
  });

  // 获取字典
  const getFixedDictList = async (match = []) => {
    let res = [];
    res = await getFixedDictData([...dictTypes, ...match]);
    fixedDicts.value = res.data;
  };

  // 获取当前组件实例
  const instance = getCurrentInstance();
  if (instance) {
    onMounted(async () => {
      // 默认初始化获取字典
      if (isApi) {
        await getFixedDictList();
      }
    });
  }

  return {
    fixedDicts,
    getFixedDictList
  };
};
