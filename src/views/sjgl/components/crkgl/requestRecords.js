import { ref } from "vue";

// 领用申请与审核共用页面内示例，提交可在审核列表查看，不请求后台。
export const requestRecords = ref([
  { id: "1", orderNo: "SL2061012-0001", createdAt: "2026-10-12 09:05", productName: "需氧血培养瓶", quantity: "2瓶", group: "微生物培养室", applicant: "XXX", status: "待审批" },
  { id: "2", orderNo: "SL2061012-0002", createdAt: "2026-10-12 09:10", productName: "谷丙转氨酶测定试剂盒", quantity: "3盒", group: "生化组", applicant: "XXX", status: "审批通过" },
  { id: "3", orderNo: "", createdAt: "", productName: "", quantity: "", group: "", applicant: "", status: "已出库" }
]);
