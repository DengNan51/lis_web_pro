
import { h } from "vue"
let columnIdSeed = 1;
export default {
    data() {
        return {
            columnId: '',
            config: '',
            isrun: false,
            xrnode: false,
            slotnode: ""
        }
    },
    name: 'suTableColumn',
    inject: ['setHeader'],
    render() {
        return (<div>{this.slotnode && this.slotnode[0].type.name == "suTableColumn" ? this.slotnode : ''}</div>)
    },

    created() {


        this.columnId = (this.$parent.columnId || '') + "_" + (columnIdSeed++)

        this.config = {
            align: this.align == 'right' ? 'su_align_right' : this.align == 'center' ? 'su_align_center' : 'su_align_left',
            $slots: this.$slots,
            columnId: this.columnId,
            fixed: this.fixed,
            width: this.width,
            prop: this.prop,
            label: this.label,
            type: this.type,
            ck_disabled: this.ck_disabled
        }

        this.setHeader(this.config)
        /**
         * @description: 
         * 这里初始化vnode会导致表格在使用插槽时前面几次取到的scope.row数据为{} 
         * 在插槽中使用{{function({row:scope.row})}}时scope.row参数会有空对象产生需要判断一次 ,
         * 组件参照element-plus,实现无法避免
         * @return {*}
         */

        try {
            this.slotnode = this.$slots.default && this.$slots.default({ row: {}, $index: -1 })
        } catch {
            this.slotnode = ""
        }
    },

    mounted() {
        return




    },
    beforeUnmount() {
        this.slotnode = ''
        this.config = ''
    },
    props: {
        ck_disabled: false,
        align: {
            default: 'left',
            type: String
        },

        type: {
            default: '',
            type: String
        },

        fixed: {
            default: false,
            type: [Boolean, String]
        },
        width: {
            default: 160,
            type: [Number, String]
        },
        prop: null,
        label: {
            default: ''
        }
    },
    methods: {

        setAllheader() {

        }
    },
    watch: {},
    components: {}
}


