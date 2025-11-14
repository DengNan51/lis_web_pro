/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-16 16:27:14
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-08-15 09:15:07
 * @FilePath: \hisDom\src\stores\sso.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useSso = defineStore({
  id: 'store_sso',
  state: () => {
    return {
      ssoData: JSON.parse(localStorage.getItem('user-info')) || {
        accessToken: '',
        user: {},
      },
      ssoParamsData: JSON.parse(localStorage.getItem('ssoParamsData')) || {
        ruleId: '',
        data: {},
      },

      appKey: 1,
      tagData: [],
      pathData: { path: '/' },
      menuRoters: [],
      selectDeptData: {},//选中科室
    }
  },
  actions: {
    set_ssoData(state) {
      // localStorage.setItem('user-info',JSON.stringify(state))
      this.ssoData = { ...state };
    },
    set_ssoParamsData(state) {
      // localStorage.setItem('user-info',JSON.stringify(state))
      this.ssoParamsData = { ...state };
    },

    set_pathData(state) {
      this.pathData = { ...state };
    },
    set_menuRoters(state) {

      this.menuRoters = [...state];
    },
    setAppKey(state) {
      this.appKey = state;
    },
    setTagData(state) {
      this.tagData = state;
    }
  }
})
