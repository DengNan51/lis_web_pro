/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-04-09 11:20:31
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-19 16:49:56
 * @FilePath: \pure-admin-thin-develop\src\directives\auth\index.ts
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import thottles from "@/utils/thottles"
import { useSso } from "@/stores/sso.js";

export const thort = {
  mounted(el, binding) {
    el.myData = binding.value;
    const thottles_thort = new thottles()
    el.clickOutsideEvent = (e) => {
      if (el.contains(e.target)) {
        thottles_thort.timeIn(() => {
          el.myData(e); // 调用传进来的函数
        }, 1000)
      }


    };
    el.addEventListener('click', el.clickOutsideEvent);
  },
  beforeUnmount(el) {
    el.removeEventListener('click', el.clickOutsideEvent);
    delete el.clickOutsideEvent;
    delete el.myData;
  },
  updated(el, binding) {
    // 当绑定的值更新时，可以再次设置数据
    el.myData = binding.value;
  }
};


export const selectLoadmore = {
  mounted(el, binding) {
    const admclass = '.body' + el.classList[el.classList.length - 1]
    const thottles_thort = new thottles();
    /**
     * 这里以前取样式名是
     * el.querySelector('.el-select-dropdown .el-select-dropdown__wrap');
     * 之后.el-select-dropdown__wrap 不在它下面了，single-select-loadmore
     * 为自定义的class
     */
    const selectDom = document.querySelector(
      admclass + " .el-select-dropdown__wrap"
    );
    function loadMores() {
      // 判断是否到底
      const isBase = this.scrollHeight - this.scrollTop <= this.clientHeight + 2;

      if (isBase) {
        thottles_thort.timeEnd(() => {
          // 可以增加防抖，用户体验会更好，视情况而定
          binding.value && binding.value(el);
        }, 500);
      }
    }
    // 将获取到的dom和函数挂载到el-select上，实例销毁时好处理
    el.selectDomInfo = selectDom;
    el.selectLoadMore = loadMores;
    // 监听滚动事件
    selectDom?.addEventListener("scroll", loadMores.bind(selectDom));
  },
  // 实例销毁
  beforeUnmount(el) {

    if (el.selectLoadMore) {

      el.selectDomInfo.removeEventListener("scroll", el.selectLoadMore);
      delete el.selectDomInfo;
      delete el.selectLoadMore;
    }
  }
};


const checkPermission = (value, permissions) => {
  if (value && value instanceof Array && value.length > 0) {
    const requiredPermissions = value;
    return permissions.some((permission) => {
      return requiredPermissions.includes(permission);
    });
  } else if (typeof value === 'string') {
    return permissions.includes(value);
  }
};

const myPermission = (el, binding, vnode) => {
  const { value, modifiers } = binding;
  if (!(value && value.length > 0)) return;

  // 在钩子函数内部动态获取 store（此时 Pinia 已初始化）
  const store_sso = useSso();
  
  // 数据源来源于 store_sso
  const hasPermission = checkPermission(value, store_sso?.ssoData?.data?.permissions || []);
  
  // 备用方案：如果 store 中没有权限数据，尝试从路由 meta 中获取
  // const hasPermission = checkPermission(value, vnode.ctx.proxy.$route.meta.permissions || []);

  if (!hasPermission) {
    if (modifiers.disabled) {
      el.disabled = true;
      el.classList.add('is-disabled');
      el.title = '无权限操作';

      if (el.classList.contains('el-switch')) {
        el._permissionClickHandler = (event) => {  // 保存回调引用
          event.stopPropagation();
        };
        el.addEventListener('click', el._permissionClickHandler, true);
      }
    } else {
      if (el.parentNode && el.parentNode.contains(el)) {
        el.parentNode.removeChild(el);
      }
    }
  }
}

// 权限控制指令
export const permission = {
  mounted(el, binding, vnode) {
    myPermission(el, binding, vnode)
  },
  // 处理属性更新
  updated(el, binding, vnode) {
    myPermission(el, binding, vnode)
  },
  unmounted(el, binding, vnode) {
    if (el._permissionClickHandler) {
      el.removeEventListener('click', el._permissionClickHandler, true); // 三个参数都要匹配
    }
  }
};

// 保留 geigei 作为别名（向后兼容）
export const geigei = permission;

/** 禁止输入空格指令 */
export const trimAll = {
  mounted(el) {
    el.addEventListener("keydown", (val) => {
      if (val.keyCode == 32) {
        val.returnValue = false;
      }
    })
  },
};

// 自由拖拽指令，不会自动靠边
export const draggableFree = {
  mounted(el) {
    el.style.position = 'absolute';
    el.style.cursor = 'move';
    let offsetX, offsetY;

    const onMouseMove = (event) => {
      // 计算新位置
      const newLeft = event.clientX - offsetX;
      const newTop = event.clientY - offsetY;
      
      // 获取视口尺寸
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      
      // 获取元素尺寸
      const elWidth = el.offsetWidth;
      const elHeight = el.offsetHeight;
      
      // 确保元素不会移出视口
      // 左边界限制
      if (newLeft < 0) {
        el.style.left = '0px';
      } 
      // 右边界限制
      else if (newLeft + elWidth > viewportWidth) {
        el.style.left = `${viewportWidth - elWidth}px`;
      }
      else {
        el.style.left = `${newLeft}px`;
      }
      
      // 上边界限制
      if (newTop < 0) {
        el.style.top = '0px';
      } 
      // 下边界限制
      else if (newTop + elHeight > viewportHeight) {
        el.style.top = `${viewportHeight - elHeight}px`;
      }
      else {
        el.style.top = `${newTop}px`;
      }
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    const onMouseDown = (event) => {
      const elRect = el.getBoundingClientRect();
      offsetX = event.clientX - elRect.left;
      offsetY = event.clientY - elRect.top;
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseup', onMouseUp);
    };

    el.addEventListener('mousedown', onMouseDown);

    el._cleanup = () => {
      el.removeEventListener('mousedown', onMouseDown);
    };
  },
  unmounted(el) {
    el._cleanup && el._cleanup();
    delete el._cleanup;
  }
};
