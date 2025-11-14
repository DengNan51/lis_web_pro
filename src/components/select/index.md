## ZySelect

### 如何使用

```html
<ZySelect
  v-model="selectedValue"
  :options="options"
  placeholder="Select an option"
/>
```

```js
const selectedValue = ref("");
const options = ref([
  { label: "Option 1", value: "option1" },
  { label: "Option 2", value: "option2" },
  { label: "Option 3", value: "option3" },
]);
```
