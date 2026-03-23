/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:23:13
 * @LastEditors: yingjb bnaohaore@163.com
 * @LastEditTime: 2024-05-20 10:08:24
 * @FilePath: \hisDom\src\api\api.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "./index";

import { loadingFn } from "../api";


//获取机构
export const basic_baseOrg_getOption = (data) => {
  return loadingFn(http.request("get", "/basic/baseOrg/getOption", { params: data }));
};



// 修改密码 /baseUser/updatePassword
export const updatePassword = (data) => {
  return http.request("post", "/basic/baseUser/updatePassword", { data: data });
}