import { ElMessage } from 'element-plus';
import { ref, onMounted, getCurrentInstance } from 'vue';

/**
 * 
 * @param {*} getListApi 分页查询接口
 * @param {*} paginationIsShow 是否启用了分页查询
 * @param {*} pageOrgin 页面来源
 * @param {*} directData 直接传入的数据
 * @returns 
 */
export const useTable = (getListApi, paginationIsShow, pageOrgin, directData, defaultPageSize = 20) => {
  // 默认查询条件
  const currentPage = ref(1);
  const pageSize = ref(defaultPageSize);
  const total = ref(0);
  const tableData = ref([]);
  const loading = ref(false);

  /**
   * table查询
   * @param {*} match 查询条件
   * @param {*} reset 是否重置查询
   */
  async function getList (match = {}, reset = false) {
    try {
      // 如果直接传入了数据，优先使用直接传入的数据
      if (directData) {
        tableData.value = directData;
        total.value = directData.length;
        return;
      }
      
      // 重置查询
      if (paginationIsShow && reset) {
        currentPage.value = 1;
        // pageSize.value = defaultPageSize;
      }
      let obj = JSON.parse(JSON.stringify(match))
      // 分页器存在，则进行分页查询
      if (paginationIsShow) {
        obj.currentPage = currentPage.value
        obj.pageNum = currentPage.value
        obj.pageIndex = currentPage.value
        obj.pageSize = pageSize.value
      }
      // 为传入接口，则展示静态
      if (!getListApi) return
      // 开始查询
      loading.value = true;
      let res = await getListApi(obj).finally(() => {
        loading.value = false;
      });
      if (res.code === 0 || 200) {
        // 后端格式未统一，若返回的res.data是对象格式，则取下一级
        if (typeof res.data === 'object' && res?.data?.result) tableData.value = res?.data?.result;
        if (typeof res.data === 'object' && res?.data?.records) tableData.value = res?.data?.records;
        // 若是数组格式，则直接取
        if (Array.isArray(res.data) && res?.data) tableData.value = res?.data;
        if (pageOrgin == 'ssrwxq') {
          //引擎管理-实时任务详情表格中“是否违规”字段映射中文
          tableData.value.forEach((item) => {
            item.violationName = item.violation === 1 ? '是' : item.violation === 0 ? '否' : '';
          })
        }
        total.value = res.data?.total;
      }
    } catch (error) {
      console.error(error);
      // ElMessage.error('查询接口报错！')
    }
  }
  // 分页器
  function PaginationChange ({ page, size }) {
    currentPage.value = page;
    pageSize.value = size;
    getList();
  }

  return {
    tableData,//table数据
    currentPage,//页码
    pageSize,//页码数量
    total,//总量
    loading,//是否加载中
    getList,//分页查询
    PaginationChange,//分页器函数
  };
};
