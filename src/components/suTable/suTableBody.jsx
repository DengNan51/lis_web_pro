


export default {
    inject: ['stbob'],
    data() {
        return {
            isover: false,
            hearsThArr: [],
            hearderTop: {},
            childrens: [],
            headerData: [],
        }
    },
    props: {
        //《header

        headerData_mo: {
            type: Array,
            default: () => []
        },
        //》header

        isGdHeight: {
            default: true,
            type: Boolean
        },
        // headerData:{
        //     default:[],
        //     type:Array
        // },
        tableData: {
            default: [],
            type: Array
        },
        rowHeight: {
            type: [String, Number],
            default: 33
        },
        isfixed: {
            default: false,
            type: Boolean
        }
    },
    computed: {
        nowRowHeight() {
            return this.rowHeight - 5 + 'px'
        }
    },
    created() {

        this.setHeaderData()
       // if (this.$parent.$parent.isSuTableSync) {

            this.stbob.on('setSuTable', this.setSuTableData)
            this.stbob.on('removeSuTable', this.removeSuTableData)
       // }

    },
    beforeUnmount() {

        window.removeEventListener('mouseup', this.border_upclick);

        // for(var sd in this.data){
        //     this.data[sd]=null
        // }
    },
    mounted() {
        window.addEventListener('mouseup', this.border_upclick)
    },

    render(h) {

        return (<table style="position: relative;" cellspacing="0" cellpadding="0" border="0">

            <colgroup>
                {
                    this.headerData.map((arr, index) => {
                        return <col width={arr.width || 160}></col>
                    })
                }
            </colgroup>

            <thead >
                {this.hearsThArr.map((trarr, index_tr) => {

                    return (<tr>

                        {
                            trarr.map((arr, index) => {
                                return (<th ref={'th' + index_tr + '_' + index} colspan={arr.colspan} rowspan={arr.rowspan}
                                    style={this.set_style_header(arr, arr.index_col) + ';top:' + this.hearderTop['th' + index_tr + '_' + index] + 'px;'}
                                    class={this.set_col_class_header(arr, trarr) + ' su-header-th'} title={arr.label} data-col={arr.index_col}
                                    onMouseenter={this.get_su_header_th}
                                    onMousedown={this.border_downclick}
                                    onMousemove={this.headerMouseMove}
                                    onMouseout={this.headerMouseOut}
                                >
                                    {
                                        arr.$slots.hasOwnProperty('header') ? arr.$slots.header() : arr.type == 'checkbox' ? <su-checkbox key={index_tr + 'check'} types="header" indeterminate={this.$parent.isIndeterminate} v-model={this.$parent.suChecked}></su-checkbox> : arr.label
                                    }
                                </th>)
                            })
                        }
                    </tr>)
                })}



            </thead>

            <tbody class={'su_tbody_out'} onClick={() => this.rowClick()} onDblclick={() => this.rowDblclick()}>
                {
                    this.tableData.map((arrrow, rowindex) => {
                        //  return (<tr>
                        //     {this.headerData.map((arr,colindex)=>{
                        //         return (<td>
                        //                     <div class={'su_td_out'} >  {  arrrow[arr.prop]  }</div>
                        //                 </td>)
                        //     })}
                        //  </tr>)

                        // arrrow.$index=rowindex; //设置行标识
                        return (<tr data-index={rowindex} class={('su_hover_tr ') + (arrrow.suActive ? ' su_active_tr' : '') + ' ' + this.set_row_class(arrrow) + ' su_body_tr'}>{
                            this.headerData.map((arr, colindex) => {


                                return arr.$slots.hasOwnProperty('default') ?
                                    <td class={this.set_col_class(arr, arrrow, colindex)} style={this.set_style(arr, colindex)}><div class={'su_td_out'} style={{ 'minHeight': this.nowRowHeight }}>{arr.$slots.default({ row: arrrow, $rowIndex: rowindex, $colIndex: colindex })}</div></td>
                                    :
                                    arr.type == 'checkbox' ?
                                        <td class={this.set_col_class(arr, arrrow, colindex)} style={this.set_style(arr, colindex)}><div class={'su_td_out'} style={{ 'minHeight': this.nowRowHeight }}><su-checkbox copyindex={arrrow.$copyIndex} row={rowindex} types="column" disabled={arrrow['suChecked_disabled']} v-model={arrrow['suChecked']}></su-checkbox></div></td>
                                        :
                                        <td class={this.set_col_class(arr, arrrow, colindex)} style={this.set_style(arr, colindex)} title={arrrow[arr.prop]}><div class={'su_td_out'} style={{ 'minHeight': this.nowRowHeight }}><span>{arrrow[arr.prop]}</span></div></td>

                            })}
                        </tr>)
                    })
                }
            </tbody>
        </table>)
    },
    methods: {
        removeSuTableData({ row, col }) {
            for (let ist = this.childrens.length; ist--; ist >= 0) {
                let alls = this.childrens[ist].getAllData()
                if (alls.row == row && alls.col == col) {
                    this.childrens.splice(ist, 1)
                    break;
                }

            }

        },
        setSuTableData(stbdata) {
            this.childrens.push(stbdata)
        },
        setTop(th) {


            // setTimeout(() => {
            //       this.hearderTop[th]= this.$refs[th].offsetTop 
            // }, 300);

        },
        getfixedWidth_header(col) {
            if (col == 0) {
                return 0
            }

            let allwidth = this.headerData.slice(0, col).reduce((pre, { width }) => {

                return Number(pre) + Number(width)
            }, 0)

            return allwidth
        },
        set_style_header(row, colindex) {

            if (row.fixed == true) {

                return 'left:' + this.getfixedWidth_header(colindex) + 'px;' + 'z-index:12;'
            } else if (row.fixed == 'right') {
                return 'right:' + 0 + 'px;' + 'z-index:12;'
            } else {
                return ""
            }

        },
        set_col_class_header(arr, trarr) {

            let indext = trarr.findIndex(item => {
                return item.index_col == arr.index_col
            })

            let su_lastleftfixed = (!trarr[indext + 1] || trarr[indext + 1].fixed != true) && arr.fixed == true ? 'su_lastleftfixed' : ''
            let su_lastrightfixed = arr.fixed && arr.fixed == "right" ? 'su_lastrightfixed' : ''
            return (arr.fixed && arr.fixed == true || arr.fixed && arr.fixed == "right" ? 'sutable_isfixed' : '') + ' ' + su_lastleftfixed + ' ' + su_lastrightfixed + ' ' + arr.align
        },
        setHeaderData() {
            let hearsarr = [];
            let allcolumn = [...this.headerData_mo]
            let maxleve = 0;
            allcolumn.map((item, index) => {

                let ars = allcolumn[index].columnId.split("_")
                ars.shift()
                allcolumn[index].columnIdar = ars
                //设置拖动标记
                allcolumn[index].index_col = index

                if (allcolumn[index].columnIdar.length > maxleve) {
                    maxleve = allcolumn[index].columnIdar.length
                }
                if (index > 0) {

                    if (allcolumn[index].columnIdar.length > 1 && allcolumn[index].columnIdar[0] == allcolumn[index - 1].columnIdar[0]) {

                        let dbcode = [...allcolumn[index].columnIdar]
                        dbcode.pop()

                        if (JSON.stringify(dbcode) == JSON.stringify(allcolumn[index - 1].columnIdar)) {
                            allcolumn[index].parent = allcolumn[index - 1]
                            if (!allcolumn[index - 1].child) {
                                allcolumn[index - 1].child = []
                            }
                            allcolumn[index - 1].child.push(allcolumn[index])

                        }

                        else if (allcolumn[index].columnIdar.length == allcolumn[index - 1].columnIdar.length) {
                            allcolumn[index - 1].parent.child.push(allcolumn[index])
                            allcolumn[index].parent = allcolumn[index - 1].parent

                        } else if (allcolumn[index].columnIdar.length < allcolumn[index - 1].columnIdar.length) {
                            for (let startin = index; startin--; startin >= 0) {
                                if (allcolumn[index].columnIdar.length == allcolumn[startin].columnIdar.length) {
                                    allcolumn[startin].parent.child.push(allcolumn[index])
                                    allcolumn[index].parent = allcolumn[startin].parent
                                    break;
                                }
                            }
                        }

                    }


                }
                if (index > 0) {

                    for (let sdssde = index; sdssde--; sdssde >= 0) {

                        if (allcolumn[sdssde] && allcolumn[sdssde].child) {
                            allcolumn[index].index_col--
                        }
                    }
                }

                return item

            })

            for (let sdsd = maxleve - 1; sdsd >= 0; sdsd--) {

                hearsarr.push([])
            }

            let getallroot = function (rootitem, rootchild) {

                rootchild.forEach((ite, index) => {
                    if (rootchild[index].child) {
                        getallroot(rootitem, rootchild[index].child)
                    } else {
                        rootitem.colspan++
                    }
                })
            }
            //设置colspan 和 rowspan
            allcolumn.map((item, index) => {
                let rowspan = allcolumn[index].child ? 1 : (maxleve - allcolumn[index].columnIdar.length) + 1;
                let colspan = 1;


                allcolumn[index].rowspan = rowspan;
                //如果有子级 遍历得到colspan
                if (allcolumn[index].child) {
                    allcolumn[index].colspan = 0
                    getallroot(allcolumn[index], allcolumn[index].child)
                } else {
                    allcolumn[index].colspan = 1
                }

                //设置拖动标记

                allcolumn[index].parent = ''
                allcolumn[index].child = ''
                hearsarr[allcolumn[index].columnIdar.length - 1].push(allcolumn[index])
            })

            this.hearsThArr = hearsarr



            let hdata = [];
            for (let isd = 0; isd < this.headerData_mo.length; isd++) {
                let havmor = false
                let dbnode = this.headerData_mo[isd]
                this.headerData_mo.forEach((item, index) => {
                    if (isd != index && item.columnIdar.some(item => {

                        return dbnode.columnIdar.some(dbsm => dbsm == item)

                    }) && item.columnIdar.length > dbnode.columnIdar.length) {
                        havmor = true;
                    }
                })
                if (!havmor) {
                    hdata.push(dbnode)
                }
            }
            this.$parent.set_headerdata([...hdata])
            this.headerData = hdata;

            this.$nextTick(() => {
                this.hearsThArr.forEach((item, index) => {
                    item.forEach((items, indexs) => {
                        this.hearderTop['th' + index + '_' + indexs] = this.$refs['th' + index + '_' + indexs].offsetTop
                    })
                })
            })
        },
        getfixedWidth(col) {
            if (col == 0) {
                return 0
            }

            let allwidth = this.headerData.slice(0, col).reduce((pre, { width }) => {

                return Number(pre) + Number(width)
            }, 0)

            return allwidth
        },
        set_style(row, colindex) {

            if (row.fixed == true) {

                return 'left:' + this.getfixedWidth(colindex) + 'px'
            } else if (row.fixed == 'right') {
                return 'right:' + 0 + 'px'
            } else {
                return ""
            }

        },
        set_row_class(rowData) {
            return this.$parent.set_row_class(rowData)
        },
        set_col_class(colData, rowData, colindex) {
            let su_lastrightfixed = colData.fixed && colData.fixed == "right" ? 'su_lastrightfixed' : ''
            let su_lastleftfixed = (this.headerData[colindex + 1] && !this.headerData[colindex + 1].fixed || colindex + 1 == this.headerData.length) && colData.fixed == true ? 'su_lastleftfixed' : ''
            return su_lastrightfixed + ' ' + su_lastleftfixed + ' ' + (colData.fixed && colData.fixed == true || colData.fixed && colData.fixed == "right" ? 'sutable_isfixed' : "") + ' ' + colData.align + ' ' + (this.$parent.set_col_class(colData, rowData) || '')
        },
        findparentdom(tgt, csname) {

            if (tgt && tgt.className && tgt.className.indexOf(csname) >= 0) {
                return tgt
            } else {
                if (!tgt.parentNode || tgt.className == "su_tbody_out") { return false }

                return this.findparentdom(tgt.parentNode, csname)
            }
        },
        rowClick() {
            let trrow = this.findparentdom(event.target, 'su_body_tr'), rindex = trrow.getAttribute('data-index');
            let row = this.tableData[rindex];
            if (this.$parent.$attrs.onRowClick!=undefined) {
                let intdex = '';
                intdex = row.$copyIndex || rindex
                this.$parent.set_activeindex(intdex);
                this.$parent.$emit('rowClick', this.$parent.setdefdata(row), intdex);
            }


        },
        rowDblclick() {
            let trrow = this.findparentdom(event.target, 'su_body_tr'), rindex = trrow.getAttribute('data-index');
            let row = this.tableData[rindex];
            if (this.$parent.$attrs.onRowDblclick!=undefined) {
                let intdex = '';

                intdex = row.$copyIndex || rindex


                this.$parent.set_activeindex(intdex);
                this.$parent.$emit('rowDblclick', this.$parent.setdefdata(row), intdex);
            }
            let edittd = this.findparentdom(event.target, 'su-table-edit')
            if (edittd) {
             
                let row = edittd.getAttribute('data-row');

                let col = edittd.getAttribute('data-col');
                this.get_edit(row, col).showEdit();
            }

        },


        get_row_edit(row) {
            if (row < 0) { return false }
            return this.childrens.filter(arr => {
                return arr.getAllData().row == row
            })
        },
        get_edit(row = null, col = null, types = '') {
            if (row < 0 || col < 0) { return false }
            return this.childrens.find(arr => {
                let adt = arr.getAllData()

                return adt.row == row && adt.col == col && !adt.disabled
            })
        },
        tr_mousmove(index) {
            this.$parent.set_mousmoveindex(index);
        },

        get_su_header_th(val = '') {

            this.$parent.set_durgData({ key: 'durg_from', value: val });
            // if(!this.$parent.isresize_move && event.target.getAttribute('data-col')==this.$parent.headerData.length-1){
            //     this.$parent.set_durgData({key:'thTarget',value:null});
            //     return
            // }
            if (this.$parent.isresize_move && this.$parent.thTarget) { return }
            this.$parent.set_durgData({ key: 'thTarget', value: event.target })
        },
        set_scroll_left(edit) {
            if (this.headerData[0].fixed) {

                let hidex = (this.leftFixedWidth + this.$refs.tableout.getBoundingClientRect().left) - edit.getBoundingClientRect().left;
                if (hidex > 0) {
                    this.$refs.bodyoutref.scrollLeft = this.$refs.bodyoutref.scrollLeft - hidex
                }

            }
        },
        headerMouseMove() {
            event.stopPropagation();
            event.preventDefault();

            //如果在拖拽中
            let bodyStyle = document.body.style;

            if (this.$parent.durg_down) {
                bodyStyle.cursor = '';
                let addx = event.pageX - this.$parent.startdurgx_s;
                if ((event.pageX - this.$parent.thTarget.getBoundingClientRect().x) <= 36) {

                    return
                }

                this.$parent.set_xx_type({ show: true, left: this.$parent.startdurgx + addx });
                return
            }

            if (!this.$parent.thTarget) {
                return
            }

            let zuobiao = this.$parent.thTarget.getBoundingClientRect();
            if (!zuobiao.x) { zuobiao.x = zuobiao.left }

            if ((this.$parent.thTarget.offsetWidth + zuobiao.x) - 8 < event.pageX) {
                let vals = this.$parent.thTarget.offsetWidth + this.$parent.thTarget.offsetLeft - this.$parent.bodyleft;

                this.$parent.set_durgData({ key: 'startdurgx', value: vals });
                bodyStyle.cursor = 'col-resize';

                this.$parent.set_durgData({ key: 'isresize_move', value: true })
            } else {
                bodyStyle.cursor = '';
                this.$parent.set_durgData({ key: 'isresize_move', value: false })
            }
        },

        headerMouseOut() {
            if (this.$parent.durg_down) {

            } else {
                document.body.style.cursor = '';
                this.$parent.set_durgData({ key: 'isresize_move', value: false })
            }
        },
        //鼠标按下
        border_downclick(types = '') {
            this.$parent.set_durg_from(types);
            if (this.$parent.isresize_move && this.$parent.thTarget) {
                event.stopPropagation();
                event.preventDefault();
                this.$parent.set_durgData({ key: 'startdurgx_s', value: event.pageX });
                this.$parent.set_durgData({ key: 'durg_down', value: true });
                this.$parent.set_xx_type({ show: true, left: this.$parent.startdurgx })
            }
        },
        border_upclick() {

            if (this.$parent.durg_down && this.$parent.thTarget || this.$parent.isresize_move && this.$parent.thTarget) {

                document.body.style.cursor = '';
                this.$parent.set_durgData({ key: 'durg_down', value: false });
                this.$parent.set_xx_type({ show: false });
                let addx = event.pageX - this.$parent.startdurgx_s;
                if (this.$parent.startdurgx + addx > this.$parent.xx_data.left) {
                    this.$parent.set_xx_type({ left: this.$parent.startdurgx + addx })
                }
                this.headerData[this.$parent.thTarget.getAttribute('data-col')].width = parseFloat(this.headerData[this.$parent.thTarget.getAttribute('data-col')].width) + parseFloat(this.$parent.xx_data.left - this.$parent.startdurgx);
                this.$parent.set_durgData({ key: 'thTarget', value: null })
                this.$nextTick(() => {
                    this.$parent.$parent.init && this.$parent.$parent.init();
                });
            }
        },
    },
    watch: {
    },
    components: {

    }
}



