/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-01 10:56:14
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-12 16:22:18
 * @FilePath: \lis_web\src\hooks\useDicts.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { getDicts } from "@/api/api.js";
import {
  getFixedDictData,
  getBusinessPermissionByCode //通过编码查询参数----用于业务控制按钮权限
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import {
  getGroupSystemCodesApi //获取参数
} from "@/api/server/ybjy/ybjy_right_ljz";
import { getCurrentUserVisitTypes as getCurrentUserVisitTypesApi } from "@/api/server/xtsz/jcsjsz/ywzd.js";
import { ref, onBeforeMount, getCurrentInstance } from "vue";

export const useDicts = (dictTypes, isApi = true) => {
  const dicts = ref({});
  dictTypes.forEach((type) => {
    dicts.value[type] = [];
  });

  // 获取字典
  const getDictList = async (mach = []) => {
    let res = [];
    res = await getDicts([...new Set([...dictTypes, ...mach])]);
    dicts.value = res.data;
  };

  // 获取当前组件实例
  const instance = getCurrentInstance();
  if (instance) {
    onBeforeMount(async () => {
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
    res = await getFixedDictData([...new Set([...dictTypes, ...match])]);
    fixedDicts.value = res.data;
  };

  // 获取当前组件实例
  const instance = getCurrentInstance();
  if (instance) {
    onBeforeMount(async () => {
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

/**
 * 获取参数在指定就诊类型下的配置值。
 * 未升级的接口仍兼容读取 paramValue。
 */
export const getBusinessPermissionValueByVisitType = (permission, visitType) => {
  if (!visitType) return "0";
  const value = permission?.visitTypeValues?.[String(visitType)] ?? permission?.paramValue;
  return value == null || value === "" ? "0" : String(value);
};

//业务权限按钮控制hooks getBusinessPermissionByCode
export const useBusinessPermission = (codes = [], isApi = true) => {
  const businessPermission = ref({});

  // ⭐ 初始化正确的默认值格式（避免取 paramValue 时报错）
  codes.forEach((code) => {
    businessPermission.value[code] = { paramValue: "" };
  });

  const getBusinessPermissionList = async () => {
    const res = await getBusinessPermissionByCode(codes);
    //res.data可能为null 也可能为{}
    if (res && res.data && Object.keys(res.data).length > 0) {
      businessPermission.value = res.data;
    }
  };

  // 获取当前组件实例
  const instance = getCurrentInstance();
  if (instance) {
    onBeforeMount(async () => {
      if (isApi) {
        await getBusinessPermissionList();
      }
    });
  }

  return { businessPermission, getBusinessPermissionList };
};

/**
 * 根据就诊类型的默认标识获取默认值。
 * @param {Array} visitTypes 就诊类型列表
 * @param {boolean} fallbackFirst 没有默认项时是否使用第一项
 */
export const getCurrentUserVisitTypeDefault = (visitTypes, fallbackFirst = true) => {
  const defaultVisitType = visitTypes.find((item) => item.defaultFlag == 1);
  if (defaultVisitType) return defaultVisitType.code;
  if (fallbackFirst) return visitTypes[0].code;
  return "";
};

// 获取当前用户可选就诊类型，直接保留接口返回的 code/name
export const useCurrentUserVisitTypes = (isApi = true) => {
  const visitTypes = ref([]);

  const getCurrentUserVisitTypesList = async () => {
    const res = await getCurrentUserVisitTypesApi();
    visitTypes.value = res.data;
    return visitTypes.value;
  };

  // 在组件初始化时开始请求，页面首次查询可等待请求完成
  const visitTypesReady = isApi ? getCurrentUserVisitTypesList() : Promise.resolve(visitTypes.value);

  return { visitTypes, visitTypesReady, getCurrentUserVisitTypesList };
};

//获取小组系统参数 根据系统小组id
export const useGroupSystemCodesDicts = (dictTypes, initialGroupId = "", isApi = true) => {
  const groupDicts = ref({});
  dictTypes.forEach((type) => {
    groupDicts.value[type] = { paramValue: "" };
  });

  // 获取字典
  const getGroupDictList = async (mach = [], targetGroupId) => {
    // 使用传入的 targetGroupId，如果没有则使用初始化的 groupId
    const finalGroupId = targetGroupId || initialGroupId;

    if (!finalGroupId) {
      console.warn("useGroupSystemCodesDicts: groupId 为空，跳过获取字典");
      return;
    }

    let res = {};
    res = await getGroupSystemCodesApi({ testGroupId: finalGroupId, codes: [...new Set([...dictTypes, ...mach])] });
    groupDicts.value = res.data;
    return res.data;
  };

  // 获取当前组件实例
  const instance = getCurrentInstance();
  if (instance) {
    onBeforeMount(async () => {
      // 默认初始化获取字典（只有当 initialGroupId 存在且 isApi 为 true 时）
      if (isApi && initialGroupId) {
        await getGroupDictList([], initialGroupId);
      }
    });
  }

  return {
    groupDicts,
    getGroupDictList
  };
};
