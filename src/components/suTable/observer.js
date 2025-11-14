function observer() {
    this.fnList = {}
}
observer.prototype = {
    emit() {
        if (arguments[0] && arguments[0] in this.fnList) {
            var nisd=[...arguments]
            nisd.shift()
            this.fnList[arguments[0]](...nisd)
        }
    },
    on(onName, cb) {
        this.fnList[onName] = cb
    },
    remove(removeName) {
        delete this.fnList[removeName]
    },
    init() {
        this.fnList = {}
    }
};
export default new observer();