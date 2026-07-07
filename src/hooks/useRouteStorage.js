import { computed, isRef, ref, toRaw, watch } from "vue";
import { useRoute } from "vue-router";

const routeStorageRegistryKey = "__route_storage_registry__";

/**
 * 深拷贝持久化数据，保证恢复时不污染原始引用
 * @param {any} value
 * @returns {any}
 */
const cloneData = (value) => {
  if (value == undefined) {
    return value;
  }
  return JSON.parse(JSON.stringify(value));
};

/**
 * 读取当前响应式数据的原始值，用于持久化存储
 * @param {import("vue").Ref<any> | object} state
 * @returns {any}
 */
const getStateValue = (state) => {
  if (isRef(state)) {
    return state.value;
  }
  return toRaw(state);
};

/**
 * 过滤掉不需要持久化的顶层字段
 * @param {any} value
 * @param {string[]} excludeKeys
 * @returns {any}
 */
const omitStorageKeys = (value, excludeKeys) => {
  const nextValue = cloneData(value);
  if (!excludeKeys.length || !nextValue || typeof nextValue != "object" || Array.isArray(nextValue)) {
    return nextValue;
  }

  excludeKeys.forEach((key) => {
    delete nextValue[key];
  });

  return nextValue;
};

/**
 * 恢复缓存时补回排除字段的默认值，避免字段丢失
 * @param {any} defaultValue
 * @param {any} cacheValue
 * @param {string[]} excludeKeys
 * @returns {any}
 */
const mergeRestoreValue = (defaultValue, cacheValue, excludeKeys) => {
  if (!excludeKeys.length || !cacheValue || typeof cacheValue != "object" || Array.isArray(cacheValue)) {
    return cacheValue;
  }

  return {
    ...cloneData(defaultValue),
    ...cacheValue
  };
};

/**
 * 将缓存数据回填到 ref / reactive，保持调用方原有响应式对象不变
 * @param {import("vue").Ref<any> | object} state
 * @param {any} value
 * @returns {void}
 */
const setStateValue = (state, value) => {
  const nextValue = cloneData(value);

  if (isRef(state)) {
    state.value = nextValue;
    return;
  }

  if (Array.isArray(state)) {
    state.splice(0, state.length, ...(Array.isArray(nextValue) ? nextValue : []));
    return;
  }

  Object.keys(state).forEach((key) => {
    delete state[key];
  });

  if (nextValue && typeof nextValue == "object") {
    Object.assign(state, nextValue);
  }
};

/**
 * 记录当前 hook 使用过的缓存前缀，供退出登录统一清理
 * @param {Storage} storage
 * @param {string} key
 * @returns {void}
 */
const registerRouteStorageKey = (storage, key) => {
  const cache = storage.getItem(routeStorageRegistryKey);
  const keyList = cache ? JSON.parse(cache) : [];
  if (!keyList.includes(key)) {
    keyList.push(key);
    storage.setItem(routeStorageRegistryKey, JSON.stringify(keyList));
  }
};

/**
 * 清理 useRouteStorage 产生的全部持久化数据
 * @param {Storage} storage
 * @returns {void}
 */
export const clearRouteStoragePersist = (storage = sessionStorage) => {
  const cache = storage.getItem(routeStorageRegistryKey);
  const keyList = cache ? JSON.parse(cache) : [];
  const storageKeys = [];

  for (let index = 0; index < storage.length; index++) {
    const key = storage.key(index);
    if (key) {
      storageKeys.push(key);
    }
  }

  storageKeys.forEach((storageKey) => {
    if (keyList.some((key) => storageKey.startsWith(`${key}:`))) {
      storage.removeItem(storageKey);
    }
  });

  storage.removeItem(routeStorageRegistryKey);
};

/**
 * 按当前路由区分 key 的数据持久化 hook，支持 ref 和 reactive
 * @param {import("vue").Ref<any> | object} state
 * @param {{ key?: string, routeKey?: "path" | "fullPath" | "name", storage?: Storage, excludeKeys?: string[] }} options
 * @returns {{ storageKey: import("vue").ComputedRef<string>, clear: () => void }}
 */
const useRouteStorage = (state, options = {}) => {
  const route = useRoute();
  const syncing = ref(false);
  const defaultValue = cloneData(getStateValue(state));
  const {
    key = "route-storage",
    routeKey = "path",
    storage = sessionStorage,
    excludeKeys = []
  } = options;

  registerRouteStorageKey(storage, key);

  /**
   * 当前持久化 key，默认按路由 path 区分
   */
  const storageKey = computed(() => {
    return `${key}:${route[routeKey] || route.path}`;
  });

  /**
   * 从存储中恢复当前路由对应的数据
   * @returns {void}
   */
  const restore = () => {
    syncing.value = true;

    const cache = storage.getItem(storageKey.value);
    if (cache) {
      setStateValue(state, mergeRestoreValue(defaultValue, JSON.parse(cache), excludeKeys));
    } else {
      setStateValue(state, defaultValue);
    }

    syncing.value = false;
  };

  /**
   * 将当前数据写入当前路由对应的存储空间
   * @returns {void}
   */
  const persist = () => {
    if (syncing.value) {
      return;
    }
    storage.setItem(storageKey.value, JSON.stringify(omitStorageKeys(getStateValue(state), excludeKeys)));
  };

  /**
   * 清理当前路由对应的缓存，并恢复初始值
   * @returns {void}
   */
  const clear = () => {
    storage.removeItem(storageKey.value);
    setStateValue(state, defaultValue);
  };

  watch(
    () => storageKey.value,
    () => {
      restore();
    },
    {
      immediate: true
    }
  );

  watch(
    state,
    () => {
      persist();
    },
    {
      deep: true
    }
  );

  return {
    storageKey,
    clear
  };
};

export default useRouteStorage;
