import { ElMessage } from 'element-plus';
import { updateTemplatePrintStatus, reportPassInHIS } from "@/api/server/print";

/**
 * 打印记录上传 Composable
 * 负责上传打印记录到服务器
 */
export function usePrintRecordUploader() {
  /**
   * 批量上传打印记录
   * @param {Object} canvasInstanceMap - Canvas 实例映射
   * @returns {Promise<void>}
   */
  const uploadPrintRecords = async (canvasInstanceMap) => {
    console.log('开始上传打印记录');

    try {
      const uploadPromises = [];

      for (const id in canvasInstanceMap) {
        const { instance } = canvasInstanceMap[id];

        if (instance) {
          const promise = (async () => {
            try {
              const options = instance.command.getOptions();
              const base64Images = await instance.command.getImage({
                pixelRatio: options.printPixelRatio || 2
              });

              if (base64Images && base64Images[0]) {
                return {
                  id,
                  content: base64Images[0],
                  contentType: 'png'
                };
              }
            } catch (error) {
              console.error(`获取 id ${id} 的图片失败:`, error);
              return null;
            }
          })();

          uploadPromises.push(promise);
        }
      }

      const results = await Promise.all(uploadPromises);
      const params = results.filter(item => item !== null);

      if (params.length > 0) {
        console.log('准备上传打印记录:', params);
        const res = await updateTemplatePrintStatus(params);

        if (res.code === 200) {
          console.log('批量打印记录上传成功:', res);
          // ElMessage.success(`成功保存 ${params.length} 个打印记录`);

          // 上传成功后调用报告传HIS接口
          try {
            const hisRes = await reportPassInHIS(params.map(e => e.id));
            if (hisRes.code === 200) {
              console.log('报告传HIS成功:', hisRes);
            } else {
              console.error('报告传HIS失败:', hisRes);
            }
          } catch (hisError) {
            console.error('报告传HIS失败：', hisError);
          }
        } else {
          console.error('批量打印记录上传失败:', res);
          ElMessage.error('保存打印记录失败');
        }
      }
    } catch (error) {
      console.error('保存打印记录失败：', error);
      ElMessage.error('保存打印记录失败');
    }
  };

  return {
    uploadPrintRecords
  };
}
