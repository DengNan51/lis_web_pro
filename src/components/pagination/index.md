## Pagination

### 如何使用

```html
<Pagination :total="0" :page="page" :size="size" @onChange="onChange" />
```

```js
// 回调函数
function onChange({ page, size }) {
  console.log("页码", page);
  console.log("页码数", size);
}
```
