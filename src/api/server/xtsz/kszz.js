import { http } from '@/api/index';
import { loadingFn } from '@/api/api.js';

// 获取科室树列表
export const webSysDeptTreeList = (data = {}) => {
  return loadingFn(
    http.request('post', '/main/web/sysDept/treeList', {
      data,
    })
  );
};
