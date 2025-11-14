<template>
  <div class="zhgl">
    <div class="flex h-full">
      <div class="flex-1 flex flex-col">
        <div class="flex items-center" style="padding: 12px 0 12px 16px">
          <div class="bold">租户列表</div>
          <div class="flex-1"></div>
          <div class="flex gap-2">
            <el-button type="primary" @click="zhglVisible = true">新增</el-button>
            <el-input
              v-model="filters[0].keyword"
              placeholder="搜索租户编码/名称"
              :suffix-icon="Search"
              clearable
              @input="
                () => {
                  filters[0].page = 1;
                }
              "
            ></el-input>
          </div>
        </div>

        <div class="flex-1 overflow-hidden" style="padding: 0 0 12px 16px">
          <el-table
            highlight-current-row
            :data="formData[0]"
            height="100%"
            style="width: 100%"
            row-key="medinsId"
            border
            @rowClick="
              (row) => {
                zhlbSelectObj = row;
              }
            "
          >
            <el-table-column type="index" align="center"></el-table-column>
            <el-table-column show-overflow-tooltip prop="medinsCode" label="编码" width=""></el-table-column>
            <el-table-column show-overflow-tooltip prop="medinsName" label="租户名称" width=""></el-table-column>
            <el-table-column show-overflow-tooltip prop="solution" label="解决方案" width=""></el-table-column>
            <el-table-column show-overflow-tooltip prop="status" label="启停" width="80" align="center">
              <template #default="{ row }">
                <MySwitch
                  v-model="row.status"
                  :http-request="updateStatus"
                  :params="{ medinsId: row.medinsId }"
                  content="确定要停用该租户吗？"
                  @success="
                    () => {
                      getLeftList();
                      getRightList();
                    }
                  "
                ></MySwitch>
              </template>
            </el-table-column>
            <el-table-column prop="" label="操作" width="120" align="center">
              <template #default="{ row }">
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click.stop="
                    async () => {
                      zhglVisible = true;
                      await nextTick();
                      zhglRef.setDefaultData(row);
                    }
                  "
                >
                  编辑
                </el-button>
                <el-button
                  link
                  type="primary"
                  size="small"
                  @click.stop="
                    () => {
                      ElMessageBox.confirm('确定要删除该租户吗？', '提示', {
                        type: 'warning',
                        confirmButtonText: '确定',
                        cancelButtonText: '取消'
                      }).then(async () => {
                        const res = await deleteMedins(row);
                        if (res.code == 0) {
                          ElMessage.success('删除成功');
                          getLeftList();
                        }
                      });
                    }
                  "
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <pagination
          :total="filters[0].total"
          :size="filters[0].pageSize"
          :page="filters[0].page"
          @on-change="
            ({ page, size }) => {
              filters[0].page = page;
              filters[0].pageSize = size;
            }
          "
        ></pagination>
      </div>

      <divider direction="vertical" style="height: 100%"></divider>

      <div class="flex-1 flex flex-col">
        <div class="flex items-center" style="padding: 12px 16px 12px 0">
          <div class="bold">所辖机构</div>
          <div class="flex-1"></div>
          <div class="flex gap-2">
            <el-button
              :disabled="!zhlbSelectObj.medinsId"
              type="primary"
              @click="
                async () => {
                  jgglVisible = true;
                  await nextTick();
                  // 预填父机构
                  jgglRef.setDefaultData({
                    pid: zhlbSelectObj.medinsId, // 预填下拉
                    solution: zhlbSelectObj.solution // 新增保存时需要携带参数
                  });
                }
              "
            >
              新增
            </el-button>
            <el-input
              v-model="filters[1].keyword"
              placeholder="搜索机构编码/名称"
              :suffix-icon="Search"
              clearable
              @input="
                () => {
                  filters[1].page = 1;
                }
              "
            ></el-input>
          </div>
        </div>

        <div class="flex-1 overflow-hidden" style="padding: 0 16px 12px 0">
          <el-table :data="formData[1]" height="100%" style="width: 100%" borderr row-key="medinsId">
            <el-table-column type="index"></el-table-column>
            <el-table-column show-overflow-tooltip prop="medinsName" label="机构名称" width=""></el-table-column>
            <el-table-column show-overflow-tooltip prop="medinsCode" label="机构编码" width=""></el-table-column>
            <el-table-column show-overflow-tooltip prop="pname" label="父机构" width=""></el-table-column>
            <el-table-column show-overflow-tooltip prop="status" label="启停" width="">
              <template #default="{ row }">
                <MySwitch
                  v-model="row.status"
                  :http-request="updateStatus"
                  :params="{ medinsId: row.medinsId }"
                  content="确定要停用该机构吗？"
                  @success="
                    () => {
                      getRightList();
                    }
                  "
                ></MySwitch>
              </template>
            </el-table-column>
            <el-table-column prop="" label="操作" width="120" align="center">
              <template #default="{ row }">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="
                    async () => {
                      jgglVisible = true;
                      await nextTick();
                      jgglRef.setDefaultData({
                        ...row,
                        edit: true
                      });
                    }
                  "
                >
                  编辑
                </el-button>
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="
                    () => {
                      if (row.children && row.children.length > 0) {
                        ElMessage.warning('请先删除该机构下属的机构数据');
                        return;
                      }

                      ElMessageBox.confirm('确定要删除该机构吗？', '提示', {
                        type: 'warning',
                        confirmButtonText: '确定',
                        cancelButtonText: '取消'
                      }).then(async () => {
                        const res = await deleteMedins({
                          medinsId: row.medinsId
                        });
                        if (res.code == 0) {
                          ElMessage.success('删除成功');
                          getRightList();
                        }
                      });
                    }
                  "
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!--<pagination-->
        <!--  :total="filters[1].total"-->
        <!--  :size="filters[1].pageSize"-->
        <!--  :page="filters[1].page"-->
        <!--  @on-change="-->
        <!--    ({ page, size }) => {-->
        <!--      filters[1].page = page;-->
        <!--      filters[1].pageSize = size;-->
        <!--    }-->
        <!--  "-->
        <!--&gt;</pagination>-->
      </div>
    </div>

    <!--租户管理-->
    <Zhgl
      ref="zhglRef"
      v-if="zhglVisible"
      @close="zhglVisible = false"
      @success="
        () => {
          getLeftList();
        }
      "
    ></Zhgl>

    <!--机构管理-->
    <Jggl
      ref="jgglRef"
      v-if="jgglVisible"
      :medinsId="zhlbSelectObj.medinsId"
      @close="jgglVisible = false"
      @success="
        () => {
          getRightList();
        }
      "
    ></Jggl>
  </div>
</template>

<script setup>
import Divider from "element-plus/es/components/divider/src/divider";
import Pagination from "@/components/pagination/index.vue";
import { nextTick, ref, watch, watchEffect } from "vue";
import Zhgl from "@/views/xtsz/zhgl/zhgl.vue";
import Jggl from "@/views/xtsz/zhgl/jggl.vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessageBox, ElMessage } from "element-plus";
import { deleteMedins, firstLevelMedinsPage, treeByPid, updateStatus } from "@/api/server/xtsz/zhgl.js";
import MySwitch from "@/views/xtsz/kszz/mySwitch.vue";
import _ from "lodash";

const zhglVisible = ref(false);
const jgglVisible = ref(false);

const filters = ref([
  {
    page: 1,
    pageSize: 10,
    total: 0,
    keyword: ""
  },
  {
    page: 1,
    pageSize: 999,
    total: 0,
    keyword: ""
  }
]);

// 重置分页
const handleResetPage = (index) => {
  if (index == null) return;
  filters.value[index].page = 1;
  filters.value[index].pageSize = 10;
  filters.value[index].total = 0;
};

// 重置筛选项
const handleResetFilter = (index) => {
  if (index == null) return;
  filters.value[index].keyword = "";
  filters.value[index].page = 1;
};

// 更新机构状态
const handleUpdateStatus = async (row) => {
  return await updateStatus({
    medinsId: row.medinsId,
    status: row.status
  });
};

const formData = ref([[], []]);

const getLeftList = async () => {
  const res = await firstLevelMedinsPage({
    currentPage: filters.value[0].page,
    pageSize: filters.value[0].pageSize,
    queryStr: filters.value[0].keyword
  });
  filters.value[0].page = res.data.currentPage;
  filters.value[0].pageSize = res.data.pageSize;
  filters.value[0].total = res.data.total;
  formData.value[0] = res.data.result;

  /*
  {
    "code": 37,
    "type": "irure deserunt eiusmod est",
    "message": "culpa dolor in",
    "data": {
      "pageSize": 92,
      "total": 27,
      "currentPage": 27,
      "result": [
        {
          "crterId": "56",
          "crterName": "全斌",
          "crteTime": "1988-06-14 23:45:18",
          "updtrId": "59",
          "updtrName": "堵丽芬",
          "updtTime": "2021-08-04 18:50:41",
          "valiFlag": "consectetur",
          "medinsId": "42",
          "medinsName": "阳中海",
          "medinsCode": "48",
          "status": "magna eiusmod id ex",
          "remark": "laborum minim nostrud quis",
          "pid": "94",
          "solution": "reprehenderit mollit Duis eu"
        }
      ]
    }
  }
*/
};

const getLeftListDebounce = _.debounce(getLeftList, 200);

// 租户列表
watch(() => [filters.value[0].page, filters.value[0].pageSize, filters.value[0].keyword], () => {
  getLeftListDebounce();
}, {
  immediate: true
})

// 所选租户
const zhlbSelectObj = ref({});

const getRightList = async () => {
  if (!zhlbSelectObj.value.pid) {
    formData.value[1] = [];
    return;
  }

  const res = await treeByPid({
    pid: zhlbSelectObj.value.medinsId,
    queryStr: filters.value[1].keyword
  });

  formData.value[1] = res.data?.map((item) => {
    item.pname = zhlbSelectObj.value.medinsName;
    return item;
  });
};

const debounceGetRightList = _.debounce(getRightList, 200);

// 所辖机构
watch(() => [[zhlbSelectObj.value.pid, zhlbSelectObj.value.medinsId, filters.value[1].keyword]], () => {
  debounceGetRightList();
}, {
  immediate: true
})

const zhglRef = ref();
const jgglRef = ref();
</script>

<style scoped lang="scss"></style>

<style lang="scss">
.zhgl {
  .el-table .el-table__cell {
    height: 40px;
  }
}
</style>
