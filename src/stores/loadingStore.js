import {  reactive} from 'vue'
const loadingStore=reactive({
    open:0,
    close:0,
    loadingDom:null,
})
export {loadingStore}