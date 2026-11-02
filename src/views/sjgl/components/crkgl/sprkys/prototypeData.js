// 原型演示数据，仅用于静态页面，不作为后端字段枚举或正式业务数据。
export const typeOptions = ["手工验收入库", "申领入库", "退库入库", "盘盈入库"].map((label) => ({ label, value: label }));
export const methodOptions = ["物质申领", "手工入库"].map((label) => ({ label, value: label }));
// 示例单据用于直接查看多商品、混合条码策略和验收交互。
export const initialReceipts = [
  {
    id: 1,
    orderNo: "JYK-20261009-0001",
    createTime: "2026-10-09 15:23:00",
    inType: "申领入库",
    inTypeName: "申领入库",
    inMethod: "手工入库",
    inMethodName: "手工入库",
    warehouseId: "preview-warehouse",
    warehouseName: "生化",
    keeperName: "测试",
    supplier: "罗氏诊断",
    status: "pending",
    statusName: "未验收",
    details: [
      { localId: 1, productId: "preview-product-1", productName: "雌二醇测定试剂盒", packageUnit: "盒", batchNo: "3232344", expiryDate: "2027-10-09", quantity: 10, amount: 10, barcodeStrategy: "batch" },
      { localId: 2, productId: "preview-product-2", productName: "降钙素原测定试剂盒", packageUnit: "盒", batchNo: "23323", expiryDate: "2027-10-09", quantity: 13, amount: 13, barcodeStrategy: "box" }
    ]
  }
];
