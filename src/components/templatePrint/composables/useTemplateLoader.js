import axios from 'axios';
import { ElMessage } from 'element-plus';
import { createDataSetQueryString } from './dataSetQueryParams.js';

/**
 * 模板加载 Composable
 * 负责从服务器获取模板配置
 */
export function useTemplateLoader() {
  /**
   * 获取模板数据
   * @param {string} templateId - 模板 ID
   * @param {string} baseUrl - API 基础地址
   * @param {string} token - 认证 token
   * @returns {Promise<Object|null>} 模板数据
   */
  const getTplTemplate = async (templateId, baseUrl, token) => {
    try {
      const response = await axios.get(
        `${baseUrl}/tpl/tplTemplate/${templateId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('获取模板失败：', error);
      ElMessage.error('获取模板失败');
      return null;
    }
  };

  /**
   * 获取数据集数据
   * @param {string} baseUrl - API 基础地址
   * @param {string} projectCode - 项目代码
   * @param {string} dataSetId - 数据集 ID
   * @param {Object} params - 请求参数 { tplId, id, labId, ...其他参数 }
   * @param {string} token - 认证 token
   * @returns {Promise<Object|null>} 数据集数据
   */
  const getDataSetData = async (baseUrl, projectCode, dataSetId, params, token) => {
    try {
      // 将 params 转换为 URL 查询参数
      const queryString = createDataSetQueryString(params);
      const url = `${baseUrl}/${projectCode}/dataSetMap/${dataSetId}?${queryString}`;
      const response = await axios.post(
        url,
        {},
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.code !== 200) {
        console.error('获取数据失败:', response.data.msg);
        return null;
      }
      
      return response.data.data;
    } catch (error) {
      console.error('获取数据失败：', error);
      return null;
    }
  };

  return {
    getTplTemplate,
    getDataSetData
  };
}
