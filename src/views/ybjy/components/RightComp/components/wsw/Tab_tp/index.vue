<template>
  <!-- 整体布局 -->
  <div class="w-full h-full flex overflow-hidden">
    <div class="left flex-1 h-full overflow-hidden p-3 min-w-0">
      <div class="h-full flex flex-col overflow-hidden">
        <div class="flex-1 flex flex-col min-h-0 overflow-auto pr-1 space-y-3">
          <!-- 涂片（进入页面即展示） -->
          <div class="section flex-1 flex flex-col">
            <div class="flex items-center justify-between mb-2">
              <div class="text-base font-semibold">涂片</div>
              <div class="flex items-center gap-2">
                <el-button type="primary" @click="handleAdd('smear')">新增</el-button>
                <el-button type="primary" @click="handleEdit('smear')">编辑</el-button>
                <el-button type="primary" @click="handleSave('smear')">保存</el-button>
                <el-button type="danger" plain @click="handleDelete('smear')">删除</el-button>
                <el-dropdown trigger="click" @command="(cmd) => handleOpCommand('smear', cmd)">
                  <el-button>
                    操作处理
                    <el-icon class="ml-1"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="warn">警告与危急值</el-dropdown-item>
                      <el-dropdown-item command="positive">报阳</el-dropdown-item>
                      <el-dropdown-item command="cancel_positive">取消报阳</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </div>

            <el-table
              ref="smearTableRef"
              class="flex-1"
              :data="smearData"
              border
              height="260"
              highlight-current-row
              @current-change="(row) => (selected.smear = row)"
              :header-cell-class-name="(p) => getHeaderClass(p, 'smear')"
            >
              <el-table-column label="状态" width="120" align="center">
                <template #default="{ row }">
                  <div class="flex items-center justify-center">
                    <img :src="jgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCritical == 1" :src="wjIcon" class="w-4 h-4" alt="" />
                    <img  :src="yzjgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isCriticalSent === 1" :src="fbcgIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 1" :src="yangIcon" class="w-4 h-4" alt="" />
                    <img v-if="row.isPositive === 0" :src="yinIcon" class="w-4 h-4" alt="" />
                  </div>
                </template>
              </el-table-column>

              <el-table-column prop="stainingProcess" label="染色过程" min-width="110" />

              <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="120">
                <template #default="{ row }">
                  <template v-if="row.__editing">
                    <template v-if="getEditorType(row, col) === 'select'">
                      <el-select
                        v-model="row[col.prop]"
                        :multiple="getSelectMultiple(row, col)"
                        filterable
                        allow-create
                        default-first-option
                        class="w-full"
                        placeholder="请选择"
                      >
                        <el-option v-for="opt in (col.options || [])" :key="opt.value" :label="opt.label" :value="opt.value" />
                      </el-select>
                    </template>
                    <template v-else>
                      <el-input v-model="row[col.prop]" class="w-full" />
                    </template>
                  </template>
                  <template v-else>
                    <span>{{ formatCell(row[col.prop]) }}</span>
                  </template>
                </template>
              </el-table-column>

              <el-table-column prop="examiner" label="检验者" width="120" />
              <el-table-column prop="examineTime" label="检验时间" width="170" />
            </el-table>
          </div>

          <!-- 底部：细菌评语 / 审核意见 -->
          <XjpyAndShyj
            v-model:comment="xjForm.comment"
            v-model:drugPhenotype="xjForm.drugPhenotype"
            v-model:review="xjForm.review"
            :operator="xjForm.operator"
            :operate-time="xjForm.operateTime"
            :drug-phenotype-options="xjForm.drugPhenotypeOptions"
            @save-comment="handleSaveComment"
            @save-review="handleSaveReview"
          />
        </div>
      </div>
      <!-- 弹框：警告与危急值 -->
      <DialogJgywjz ref="dialogJgywjzRef" @save="handleDialogSave" @send="handleDialogSend" />
    </div>

    <!-- 右侧：图片预览 -->
    <div v-if="props.showGraphInfo" class="right w-1/4 h-full overflow-hidden min-w-0">
            <ImageComp :image-list="imageList" />
    </div>
  </div>
</template>

<script setup>
  import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
  import { ElMessage, ElMessageBox } from "element-plus";
  import { ArrowDown } from "@element-plus/icons-vue";

  import jgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
  import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
  import yzjgIcon from "@/assets/image/ybcl_view/icons/严重警告.svg";
  import fbcgIcon from "@/assets/image/ybcl_view/icons/发布成功.svg";
  import yangIcon from "@/assets/image/ybcl_view/icons/阳.svg";
  import yinIcon from "@/assets/image/ybcl_view/icons/阴.svg";
  import DialogJgywjz from "../Tab_tp_jz_py/components/dialog_jgywjz.vue";
  import XjpyAndShyj from "../xjpy_and_shyj.vue";
  import ImageComp from "../../ImageComp.vue";
  import sampleImg from "@/assets/image/ybcl_view/icons/微生物图示例，对完接口后删掉.png";
  import {
    tab_column_property, // 查询 table 下的列表的列属性
    tp_list, // 列表
    tp_delete, // 删除
    tp_save, // 保存、
    xjpy_query,//细菌评语 查询
    xjpy_save,//细菌评语 保存
    shyj_query,//审核意见 查询
    shyj_save,//审核意见 保存
  } from "@/api/server/ybjy/ybjy_right_wsw.js";

  // 本页面数据结构约定：
  // - 表格每一行 row 的字段结构尽量与 tp_list 返回保持一致（例如 stainingProcess/examiner/examineTime 等）
  // - 动态列字段名来自 tab_column_property 返回的 property（在页面中对应 col.prop）
  // - 动态列编辑时直接绑定 row[col.prop]，因此保存时可直接按行对象结构提交
  // - __editing/status 属于前端临时字段：仅用于控制 UI 状态，保存时会剔除
  const props = defineProps({
    sampleData: { type: Object, default: null },
    showGraphInfo: {
      type: Boolean,
      default: false
    }
  });

  // Mock 图片数据
  const imageList = ref([
    {
      id: "1",
      name: "RBC",
      url: sampleImg
    },
    {
      id: "2",
      name: "PLT",
      url: sampleImg
    },
    {
      id: "3",
      name: "DIFFSCAT",
      url: sampleImg
    },
    {
      id: "4",
      name: "WNB",
      url: sampleImg
    }
  ]);

  const smearTableRef = ref();
  const dialogJgywjzRef = ref();

  const selected = reactive({
    smear: null
  });

  // 细菌评语/审核意见表单数据
  const xjForm = reactive({
    comment: "",
    drugPhenotype: "",
    review: "",
    drugPhenotypeOptions: [
      { label: "ESBL", value: "ESBL" },
      { label: "CRE", value: "CRE" }
    ],
    operator: "迪丽热巴·迪力木拉提提",
    operateTime: "2025.12.12 12:00:01"
  });

  // 细菌评语/审核意见：接口记录主键 id（保存时需要回传）
  const xjMeta = reactive({
    germCommentId: 0,
    auditCommentId: 0
  });

  // 表格行数据
  const makeRow = (base = {}) => {
    return {
      id: base.id || `${Date.now()}_${Math.random().toString(16).slice(2)}`,
      // 前端编辑态标记：仅用于控制输入框/下拉是否可编辑，不参与保存
      __editing: !!base.__editing,
      status: base.status || "warn",
      ...base
    };
  };

  const smearDynamicCols = ref([]);

  // 表格数据
  const smearData = ref([]);

  // 动态列属性映射
  const dynamicPropMap = computed(() => {
    return {
      smear: new Set(smearDynamicCols.value.map((c) => c.prop))
    };
  });

  // 获取表头类名
  const getHeaderClass = ({ column }, tableKey) => {
    if (dynamicPropMap.value?.[tableKey]?.has(column?.property)) return "tp-dynamic-header";
    return "";
  };

  // 格式化单元格
  const formatCell = (val) => {
    if (Array.isArray(val)) return val.join(",");
    return val ?? "";
  };

  // 获取编辑类型
  const getEditorType = (row, col) => {
    if (typeof col.editorType === "function") return col.editorType(row);
    return col.editorType || "input";
  };

  // 是否多选
  const getSelectMultiple = (row, col) => {
    if (typeof col.multiple === "function") return !!col.multiple(row);
    return !!col.multiple;
  };

  const splitCommaString = (val) => {
    if (val === null || val === undefined) return [];
    const s = String(val).trim();
    if (!s) return [];
    return s
      .split(",")
      .map((x) => x.trim())
      .filter((x) => x !== "");
  };

  const joinToCommaString = (val) => {
    if (Array.isArray(val)) return val.filter((x) => x !== null && x !== undefined && String(x).trim() !== "").join(",");
    return val ?? "";
  };

  // 多选下拉在 Element Plus 中 v-model 需要数组；后端存储/回传为逗号分隔字符串
  // 所以进入编辑态时做 string -> array，保存时做 array -> string
  const normalizeRowForEdit = (row) => {
    if (!row) return;
    (smearDynamicCols.value || []).forEach((col) => {
      const isSelect = getEditorType(row, col) === "select";
      const isMultiple = getSelectMultiple(row, col);
      if (!isSelect || !isMultiple) return;

      const prop = col.prop;
      const v = row[prop];
      if (Array.isArray(v)) return;
      row[prop] = splitCommaString(v);
    });
  };

  // 动态列默认值：保证新增行/旧数据在渲染时每个动态字段都存在
  const ensureDynamicFields = (row, cols) => {
    cols.forEach((c) => {
      if (!(c.prop in row)) row[c.prop] = c.defaultValue ?? "";
    });
  };



  // mock的动态列数据：当接口没数据/报错时用于兜底展示（便于你后续联调接口）
  const mockTpColumnPropertyResp = () => {
    return {
      code: 200,
      message: "",
      data: [
        {
          columnName: "染色方法",
          property: "stainMethod",
          type: 1,
          commonList: [{ result: "KOH染色" }, { result: "革兰氏染色" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "KOH染色"
        },
        {
          columnName: "染色判定",
          property: "stainJudge",
          type: 1,
          commonList: [{ result: "成功" }, { result: "失败" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "成功"
        },
        {
          columnName: "涂片结果",
          property: "smearResult",
          type: 0,
          commonList: [],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "34534"
        },
        {
          columnName: "真菌涂片",
          property: "fungalSmear",
          type: 1,
          commonList: [{ result: "未发现" }, { result: "发现" }],
          multipliedResultFlag: 0,
          emptyFlag: 1,
          defaultValue: "未发现"
        },
        {
          columnName: "结核杆菌涂片",
          property: "mycobacteriaSmear",
          type: 1,
          commonList: [{ result: "未发现" }, { result: "发现" }],
          multipliedResultFlag: 1,
          emptyFlag: 1,
          defaultValue: "未发现"
        }
      ],
      timestamp: Date.now()
    };
  };

  //mock的列表数据
  const mockTpListResp = () => {
    return {
      code: 0,
      message: "",
      data: [
        {
          id: 10001,
          stainingProcess: "涂片",
          examiner: "王小明",
          examineTime: "2026-02-05 09:30:00",
          stainMethod: "KOH染色",
          stainJudge: "成功",
          smearResult: "未见异常",
          fungalSmear: "未发现",
          mycobacteriaSmear: "未发现",
          alertLevel: "1",
          alertLevelName: "一级"
        },
        {
          id: 100021,
          stainingProcess: "涂片2",
          examiner: "王小明2",
          examineTime: "2026-02-05 09:30:00",
          stainMethod: "KOH染色3",
          stainJudge: "成功",
          smearResult: "未见异常",
          fungalSmear: "未发现3",
          mycobacteriaSmear: "未发现",
          alertLevel: "1",
          alertLevelName: "一级"
        }
      ],
      timestamp: Date.now()
    };
  };

  // 将接口返回的动态列定义转换为页面可用的列配置
  const mapApiColsToUiCols = (apiCols = []) => {
    return (apiCols || [])
      .map((c) => {
        const prop = String(c?.property || "").trim();
        if (!prop) return null;
        const label = c?.columnName || prop;
        const type = Number(c?.type);
        const isSelect = type === 1;

        const rawOptions = Array.isArray(c?.commonList) ? c.commonList : [];
        const options = rawOptions
          .map((o) => {
            const v = o?.result;
            if (v === null || v === undefined || String(v).trim() === "") return null;
            return { label: String(v), value: String(v) };
          })
          .filter(Boolean);

        const multipleFlag = c?.multipliedResultFlag;
        const multiple = multipleFlag === 1 || multipleFlag === true || multipleFlag === "1";

        return {
          prop,
          label,
          editorType: () => (isSelect ? "select" : "input"),
          multiple,
          options,
          defaultValue: c?.defaultValue ?? ""
        };
      })
      .filter(Boolean);
  };

//查询  动态列属性
  const refreshDynamicCols = async () => {
    try {
      // 动态列来源：tab_column_property({ tableType: 'TP' })
      // 返回字段与页面映射：
      // - columnName -> col.label
      // - property -> col.prop（也是表格行字段名）
      // - type/commonList/multipliedResultFlag -> 决定输入框/下拉、多选/单选、下拉选项
      const res = await tab_column_property({ tableType: "TP" });
      const ok = res?.code === 0 || res?.code === 200;
      const list = ok && Array.isArray(res?.data) && res.data.length ? res.data : mockTpColumnPropertyResp().data;
      smearDynamicCols.value = mapApiColsToUiCols(list);
      smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
    } catch (error) {
      console.error("获取涂片动态列失败:", error);
      smearDynamicCols.value = mapApiColsToUiCols(mockTpColumnPropertyResp().data);
      smearData.value.forEach((r) => ensureDynamicFields(r, smearDynamicCols.value));
    }
  };

//处理查出的列表数据
 const mapApiRowToUiRow = (r) => {
    const row = makeRow({ ...(r || {}), __editing: false });
    ensureDynamicFields(row, smearDynamicCols.value);
    return row;
  };


  //刷新列表
  const refreshList = async () => {
    try {
      const res = await tp_list({
        groupId: props.sampleData?.groupId ?? 1,
        sampleId: props.sampleData?.sampleId ?? 1
      });
      const list = res.data.length ? res.data : mockTpListResp().data;
      smearData.value = list.map(mapApiRowToUiRow);
    } catch (error) {
      console.error("获取涂片列表失败:", error);
      smearData.value = mockTpListResp().data.map(mapApiRowToUiRow);
    }
  };

  //点击新增，往 smearData 追加一个新行；动态列字段用 ensureDynamicFields 补齐默认值
  const handleAdd = () => {
    const newRow = makeRow({ __editing: true, stainingProcess: "" });
    ensureDynamicFields(newRow, smearDynamicCols.value);
    normalizeRowForEdit(newRow);
    smearData.value.push(newRow);
    selected.smear = newRow;
  };

  // 选中行激活编辑状态
  const handleEdit = () => {
    const row = selected.smear;
    if (!row) return ElMessage.warning("请先选择一行");
    row.__editing = true;
    normalizeRowForEdit(row);
  };

  // tp_save 保存：按“表格当前行对象”的字段结构提交，同时剔除前端临时字段
  const buildRowPayload = (r) => {
    if (!r) return {};
    const { __editing, status, ...payload } = r;

    // 多选列：数组 -> 逗号字符串
    (smearDynamicCols.value || []).forEach((col) => {
      if (!col?.prop) return;
      if (!col?.multiple) return;
      payload[col.prop] = joinToCommaString(payload[col.prop]);
    });
    return payload;
  };

  // 保存
  const handleSave = async () => {
    (smearData.value || []).forEach((r) => (r.__editing = false));

    try {
      const payload = (smearData.value || []).map(buildRowPayload);
      const res = await tp_save(payload);
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("保存成功");
        refreshList();
      } else {
        ElMessage.error(res?.message || "保存失败");
      }
    } catch (error) {
      console.error("保存涂片失败:", error);
      ElMessage.error("保存失败");
    }
  };

  //删除
  const handleDelete = async () => {
    const row = selected.smear;
    if (!row) return ElMessage.warning("请先选择一行");

    try {
      await ElMessageBox.confirm("确定删除该行吗？", "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      });

      const res = await tp_delete({ ids: [row.id] });
      if (res?.code === 0 || res?.code === 200) {
        ElMessage.success("删除成功");
        refreshList();
      } else {
        ElMessage.error(res?.message || "删除失败");
      }
    } catch {
      // cancelled
    }
  };

  const handleOpCommand = (tableKey, cmd) => {
    const row = selected.smear;
    if (!row) return ElMessage.warning("请先选择一行");

    if (cmd === "warn") {
      // 警告与危急值：
      // - dateType: 固定传 TP（涂片）
      // - itemResultId: 传当前选中涂片结果行 id
      dialogJgywjzRef.value?.open({ dateType: "TP", itemResultId: row.id });
      return;
    }
    if (cmd === "positive") {
      ElMessage.success("报阳(示例)：" + row.id);
      return;
    }
    if (cmd === "cancel_positive") {
      ElMessage.success("取消报阳(示例)：" + row.id);
    }
  };

  // 弹框保存/发送成功后的回调（弹框内已完成接口调用，这里用于页面联动）
  const handleDialogSave = (payload) => {
    // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
    refreshList();
  };

  const handleDialogSend = (payload) => {
    // payload 字段与接口一致：{ id, dateType, itemResultId, alertLevel, alertContent }
    refreshList();
  };

  // 细菌评语查询：xjpy_query({ sampleId, startTime:'', endTime:'' })
  // 回显字段映射：germComment -> xjForm.comment，resistance[0] -> xjForm.drugPhenotype，operatorUser/operatorTime -> 底部操作者信息
  const refreshXjpy = async () => {
    const sampleId = props.sampleData?.sampleId ?? 1;
    if (!sampleId) return;

    try {
      const res = await xjpy_query({ sampleId, startTime: "", endTime: "" });
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "细菌评语查询失败");

      const d = res?.data || {};
      xjMeta.germCommentId = d?.id ?? 0;
      xjForm.comment = d?.germComment ?? "";

      const firstResistance = Array.isArray(d?.resistance) ? d.resistance[0] : null;
      xjForm.drugPhenotype = firstResistance?.code ?? firstResistance?.name ?? "";

      xjForm.operator = d?.operatorUser ?? xjForm.operator;
      xjForm.operateTime = d?.operatorTime ?? xjForm.operateTime;
    } catch (e) {
      console.error("细菌评语查询失败:", e);
      ElMessage.error("细菌评语查询失败");
    }
  };

  // 审核意见查询：shyj_query({ sampleId, startTime:'', endTime:'' })
  // 回显字段映射：auditComment -> xjForm.review
  const refreshShyj = async () => {
    const sampleId = props.sampleData?.sampleId ?? 1;
    if (!sampleId) return;

    try {
      const res = await shyj_query({ sampleId, startTime: "", endTime: "" });
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "审核意见查询失败");

      const d = res?.data || {};
      xjMeta.auditCommentId = d?.id ?? 0;
      xjForm.review = d?.auditComment ?? "";

      // 两个接口都可能返回操作者信息，这里用“有值则覆盖”的方式兜底展示
      xjForm.operator = d?.operatorUser ?? xjForm.operator;
      xjForm.operateTime = d?.operatorTime ?? xjForm.operateTime;
    } catch (e) {
      console.error("审核意见查询失败:", e);
      ElMessage.error("审核意见查询失败");
    }
  };

  // 统一刷新底部“细菌评语/审核意见”区域
  const refreshXjpyAndShyj = async () => {
    await refreshXjpy();
    await refreshShyj();
  };

  // 保存细菌评语：xjpy_save({ id, germComment, resistance:[{code,name}] })
  // - id：来自 xjpy_query 返回的 data.id
  // - germComment：细菌评语输入框
  // - resistance：耐药表型（本页面单选，下发为数组）
  const handleSaveComment = async (payloadFromChild) => {
    try {
      // payloadFromChild: { comment, drugPhenotype }（来自 xjpy_and_shyj.vue 的 emit）
      const selectedValue = payloadFromChild.drugPhenotype;
      const opt = (xjForm.drugPhenotypeOptions || []).find((o) => o?.value === selectedValue);
      const resistance = selectedValue
        ? [{ code: String(selectedValue), name: opt?.label ?? String(selectedValue) }]
        : [];

      const payload = {
        id: xjMeta.germCommentId ?? 0,
        germComment: payloadFromChild.comment,
        resistance
      };

      const res = await xjpy_save(payload);
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "保存失败");

      ElMessage.success("保存成功");
      refreshXjpy();
    } catch (e) {
      console.error("保存细菌评语失败:", e);
      ElMessage.error("保存失败");
    }
  };

  // 保存审核意见：shyj_save({ id, auditComment })
  // - id：来自 shyj_query 返回的 data.id
  // - auditComment：审核意见文本
  const handleSaveReview = async (payloadFromChild) => {
    try {
      // payloadFromChild: { review }（来自 xjpy_and_shyj.vue 的 emit）
      const payload = {
        id: xjMeta.auditCommentId ?? 0,
        auditComment: payloadFromChild.review
      };

      const res = await shyj_save(payload);
      const ok = res?.code === 0 || res?.code === 200;
      if (!ok) return ElMessage.error(res?.message || "保存失败");

      ElMessage.success("保存成功");
      refreshShyj();
    } catch (e) {
      console.error("保存审核意见失败:", e);
      ElMessage.error("保存失败");
    }
  };

  // groupId / sampleId 变化时刷新涂片列表
  watch(
    () => [props.sampleData?.groupId, props.sampleData?.sampleId],
    () => {
      refreshList();
      refreshXjpyAndShyj();
    }
  );

  onMounted(async () => {
    await refreshDynamicCols();
    refreshList();
    refreshXjpyAndShyj();
  });
</script>

<style scoped lang="scss">
  .left {
    border-right: 1px solid #e7e7e7;
  }

  .right {
    background: #f9fafb;
  }

  :deep(.tp-dynamic-header .cell) {
    color: #0b5cff;
  }

  :deep(.tp-tabs .el-tabs__nav-wrap::after) {
    height: 1px;
  }
</style>