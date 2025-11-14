/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-11 09:51:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-06-30 15:09:38
 * @FilePath: \miis_web\src\api\gzgl\gzgl.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { http } from "@/api/index";
//规则发布---列表查询规则
export const gzfb_getTableList = (params) => {
    return http.request("get", "/main/web/rules/publish", {
        params,
        isArrToString:true,
     });
  };
