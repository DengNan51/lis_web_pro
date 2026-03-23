

import thottles from './thottles'
/*let thottles_set_tableData=
let thottles_refish=new thottles();*/
import ob from "./observer.js"

export default {
    name: 'suTableSync',
    provide() {
        return {
            stbob: this.stbob,
        };
    },
    data() {
        return {
            stbob: ob,
            isSuTableSync: true,
            thottles_set_tableData: new thottles(),
            thottles_refish: new thottles(),
            suTable: null,
            shownext: false,
            flexBody: null,
            is_copy: false,
            cbfn: () => { },
            bdclientHeight: 0,
            mgt: 0,
            datas: [],
            tableBody: {},
            child: [],
            stbdata: {}

        }
    },
    props: {
        rowHeight: {
            type: [String, Number],
            default: 33
        },
        tableData: {
            type: Array,
            default: () => []
        },
        height: {
            type: [String, Number],
            default: () => ''
        },
    },

    created() {
        this.stbob.on('mountedSutable', this.getChild);
        this.tableData.forEach((arr, index) => {
            this.tableData[index]['$copyIndex'] = index;
            if (!this.tableData[index].hasOwnProperty('suChecked')) {
                this.tableData[index]['suChecked'] = false
            }
            if (!this.tableData[index].hasOwnProperty('suChecked_disabled')) {
                this.tableData[index]['suChecked_disabled'] = false
            }
            if (!this.tableData[index].hasOwnProperty('suActive')) {
                this.tableData[index]['suActive'] = false
            }
        });
    },
    /**/
    render(h, context) {
        return (
            <div class={"su-table-sync-out"} style={this.setheight()}>
                <div style={{ marginTop: this.mgt + 'px', height: this.bdclientHeight + 'px', boxSizing: 'border-box', position: 'absolute', top: 0, right: 0, width: '13px', background: 'rgba(0,0,0,0)', zIndex: 998 }} >
                    <div ref="scrolland" style="height: 100%;width: 100%;overflow-y: auto;">
                        <div style={{ 'height': (this.rowHeight * this.tableData.length) + 'px', 'width': '100%' }} ></div>
                    </div>
                </div>
                {
                    this.renderChid()
                }
            </div>
        )
    },
    mounted() {

        this.suTable = this.child.find(arr => {
            return arr.type.name == 'suTable'
        })

        this.$nextTick(() => {
            this.stbob.on('inEditData', this.getEdit)
            this.stbob.on('updateEnd', this.updateEndFn);


        });

    },
    beforeUnmount() {
        this.$refs.scrolland.removeEventListener('scroll', this.setTableData);
        window.removeEventListener('resize', this.init);
        this.tableBody.removeEventListener('mousewheel', this.set_bodyscroll);
        this.stbob.remove('updateEnd');
        this.stbob.remove('inEditData');
        this.stbob.remove('setSuTable');
        this.stbob.remove('mountedSutable');
        this.stbob.remove('removeSuTable');

        this.stbob = ''
        this.isSuTableSync = true
        this.thottles_set_tableData = ''
        this.thottles_refish = ''
        this.suTable = null
        this.shownext = false
        this.flexBody = null
        this.is_copy = false
        this.cbfn = () => { }
        this.bdclientHeight = 0,
            this.mgt = 0
        this.datas = []
        this.tableBody = {}
        this.child = []
        this.stbdata = {}




    },
    methods: {
        getEdit({
            layer,
            autoRef,
            inEdit,
            unbindfn,
            hideEdit,
        }) {
            this.editData = {
                layer,
                autoRef,
                inEdit,
                unbindfn,
                hideEdit
            }
        },
        getChild({ sutable, initChecked, checkedChange, getNextEdit }) {

            this.stbdata = { sutable, initChecked, checkedChange, getNextEdit }


            this.tableBody = this.stbdata.sutable.querySelector('.su_tbody_out');

            this.tableBody.addEventListener('mousewheel', this.set_bodyscroll, false);
            this.$refs.scrolland.addEventListener('scroll', this.setTableData, false);
            window.addEventListener('resize', this.init, false);


            this.init();
        },
        renderChid() {

            // this.child=this.$slots.default({data:this.datas})


            return this.$slots.default({ data: this.datas })
        },
        setheight() {
            return this.height ? 'height:' + this.height + 'px' : ''
        },
        setDataByRow(row, data) {
            this.tableData.splice(row, 1, { ...this.tableData[row], ...data });
        },
        setData(row, data) {
            Object.keys(data).map(name => {
                this.tableData[row][name] = data[name]
            });
            //this.tableData.splice(row,1,{...this.tableData[row],...data});
            this.datas.forEach((arr, index) => {
                if (arr.$copyIndex == row) {

                    Object.keys(data).map(name => {

                        this.datas[index][name] = data[name]
                    });
                    // this.datas.splice(index,1,{...this.datas[index],...data});
                }
            });

        },
        init_end(cb) {
            this.cbfn = cb
        },
        showEdit(row, col) {
            if (row > this.tableData.length) { return }
            let topisdeng = false;
            if (this.$refs.scrolland.scrollTop == (row * this.rowHeight)) {
                topisdeng = true;
            }
            this.$refs.scrolland.scrollTop = (row * this.rowHeight);
            /*    if((33*this.tableData.length)==(this.$refs.scrolland.scrollTop+this.tableBody.clientHeight) || this.$refs.scrolland.scrollTop==0 || topisdeng){*/
            this.cbfn = () => {
                this.datas.forEach((arr, index) => {
                    if (row == arr.$copyIndex) {

                        let editref = this.stbdata.getNextEdit(index, col - 1);
                        if (editref) {
                            editref.showEdit()
                        }
                        editref = null;
                    }
                });
            };
            this.setTableData();

        },
        updateEndFn() {
            this.cbfn();
            this.cbfn = () => { };
        },
        add_scroll(index, cb, types = '') {
            if (this.datas[index].$copyIndex + 1 == this.tableData.length && !types) {
                cb(false);
                return
            };
            if (this.datas[index].$copyIndex == 0 && types == 'to_pre') {
                cb(false);
                return
            };
            /* if((33*this.data.length)==(this.$refs.scrolland.scrollTop+this.tableBody.clientHeight)){
               return false
             }*/
            this.cbfn = cb;

            let add_top = types == 'to_pre' ? -this.rowHeight : this.rowHeight;
            this.$refs.scrolland.scrollTop = (this.$refs.scrolland.scrollTop || 0) + add_top;
            // cb(true);
        },

        set_bodyscroll() {
            if ((this.tableData.length * this.rowHeight) < this.tableBody.clientHeight) { return }

            let fx = true;

            event.stopPropagation();
            event.preventDefault();
            if (event.wheelDelta > 0) {
                fx = false;
            }
            if (event.wheelDelta < 0) {
                fx = true;
            }
            this.$refs.scrolland.scrollTop = (this.$refs.scrolland.scrollTop || 0) + (fx ? 66 : -66);
            this.setTableData()
        },

        init() {
            this.mgt = this.stbdata.sutable.querySelectorAll('thead')[0].clientHeight || 28;
            this.bdclientHeight = this.stbdata.sutable.querySelector('.su-table-out-bodys').clientHeight - this.mgt || (parseFloat(this.height) - 38);

            this.setTableData();
            this.stbdata.sutable.querySelector('.su_tbody_out').scrollTop = 0;
        },

        set_render() {
            this.$nextTick(() => {
                this.is_copy = true;
                this.tableData.forEach((arr, index) => {
                    if (!this.tableData[index].hasOwnProperty('suChecked')) {
                        this.tableData[index].suChecked = false
                    }
                    if (!this.tableData[index].hasOwnProperty('suActive')) {
                        this.tableData[index].suActive = false
                    }
                    this.tableData[index].$copyIndex = index
                });
                this.thottles_refish.timeEnd(() => {




                    this.stbdata.initChecked();
                    this.stbdata.checkedChange()

                }, 100);
                this.setTableData()
            })
        },

        setTableData() {

            this.is_copy = true;


            this.thottles_set_tableData.timeEnd(() => {

                if (!this.$refs.scrolland) { return }
                let cleardm = () => {

                    let isedit = this.editData;
                    if (isedit && isedit.layer) {
                        if (isedit.layer == 'auto' && isedit.autoRef && isedit.inEdit) {

                            isedit.autoRef.hideMenban()
                        } else if (isedit.inEdit) {

                            isedit.hideEdit();

                        }
                    }

                    isedit = null
                }
                cleardm()
                cleardm = null
                let nums = Math.floor(this.bdclientHeight / this.rowHeight) - 1;
                let start = Math.ceil(this.$refs.scrolland.scrollTop / this.rowHeight);

                this.$nextTick(() => {

                    if (this.datas.length > this.tableData.length) {

                        for (var remst = this.datas.length - 1; remst > this.tableData.length - 1; remst--) {

                            this.datas.splice(remst, 1)
                        }
                    }
                    for (let nnp = 0; nnp <= nums; nnp++) {
                        let ins = parseFloat(start + nnp);

                        if (this.tableData[ins]) {
                            if (!this.datas[nnp]) {
                                this.datas.push({})
                            }

                            this.datas.splice(nnp, 1, { ...this.tableData[ins] });
                        } else {
                            this.datas.splice(nnp, 1);

                        }
                    }
                    for (var indss = this.datas.length; indss >= 0; indss--) {
                        if (indss > nums) {

                            this.datas.splice(indss, 1);
                        }
                    };
                    this.$nextTick(() => {

                        this.stbob.emit('updateEnd');
                        this.is_copy = false;


                    });
                })
            }, 40)
        }
    },
    watch: {
        'tableData.length'() {
            this.set_render()
        },
    },

    components: {}
}
