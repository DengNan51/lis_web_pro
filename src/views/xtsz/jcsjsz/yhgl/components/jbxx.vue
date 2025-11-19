<template>
  <div class="jbxx h-full flex flex-col overflow-hidden">
    <div class="flex justify-between items-center mb-3 px-2">
      <div class="text-sm font-semibold leading-[22px]">基本信息</div>
      <el-button type="primary" @click="handleAddRole">保存</el-button>
    </div>
    <el-form class="flex flex-1 flex-col overflow-y-auto" label-position="top" label-width="auto" :model="formData" ref="formRef">
      <div class="flex flex-wrap">
        <el-form-item class="w-1/3 px-2" label="员工编码" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="工号" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="姓名" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="证件类型" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="证件号" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="性别" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2 flex flex-col date_full" label="出生日期" prop="roleName">
          <el-date-picker class="w-full" v-model="formData.roleCode" type="date" placeholder="请选择" />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="年龄" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="民族" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="专业" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="学历" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="学位" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="毕业院校" prop="roleCode">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="手机号" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="政治面貌" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="婚姻状况" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="籍贯" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="国家医保编码" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-full px-2 jtzz" label="家庭住址">
          <div class="w-full flex">
            <el-select class="pr-2" v-model="formData.roleCode" clearable>
              <el-option label="机构1" value="1"></el-option>
              <el-option label="机构2" value="2"></el-option>
            </el-select>
            <el-select class="pr-2" v-model="formData.roleCode" clearable>
              <el-option label="机构1" value="1"></el-option>
              <el-option label="机构2" value="2"></el-option>
            </el-select>
            <el-select class="pr-2" v-model="formData.roleCode" clearable>
              <el-option label="机构1" value="1"></el-option>
              <el-option label="机构2" value="2"></el-option>
            </el-select>
            <el-input class="" v-model="formData.roleCode" placeholder="请输入详细地址" clearable />
          </div>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="个人照片" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="电子签名" prop="roleName">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="审核人密码">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
      </div>
      <div class="flex justify-between items-center mb-3 px-2">
        <div class="text-sm font-semibold leading-[22px]">职位信息</div>
      </div>
      <div class="flex flex-wrap">
        <el-form-item class="w-1/3 px-2" label="所属机构" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-2/3 px-2" label="所属科室" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="工种类别">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="职称">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="岗位角色">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="职务">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="医护类别" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="在职状态" required prop="roleCode" :rules="rules.notNull_Change_blur">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2 flex flex-col date_full" label="入职日期" prop="roleName">
          <el-date-picker class="" v-model="formData.roleCode" type="date" placeholder="请选择" />
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="职业资格证">
          <el-select v-model="formData.roleCode" clearable>
            <el-option label="机构1" value="1"></el-option>
            <el-option label="机构2" value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item class="w-1/3 px-2" label="执业证号">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-full px-2" label="备注">
          <el-input v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="w-full px-2" label="人员简介">
          <el-input type="textarea" v-model="formData.roleCode" placeholder="请输入" clearable />
        </el-form-item>
      </div>
      <el-form-item class="px-2" label="是否启用">
        <el-switch v-model="formData.tstatus" active-value="1" inactive-value="0" />
      </el-form-item>
    </el-form>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, nextTick } from "vue";
import rules from "@/utils/validatorRules.js";
const formData = reactive({
  roleCode: "",
  roleName: "",
  remark: "",
  tstatus: true
});
const handleAddRole = () => {
  console.log("保存");
};
</script>
<style lang="scss" scoped>
::v-deep .jtzz .el-form-item__content {
  flex-wrap: nowrap;
}
::v-deep .date_full .el-input{
  display: flex;
  flex: 1;
}
</style>