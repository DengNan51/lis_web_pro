
const thottles=function(){
    this.dingshi='';
    this.isIn=false;
};
thottles.prototype.timeEnd =function (fn,time){
    if(this.dingshi){
        this.dingshi=clearTimeout(this.dingshi)
    }
    this.dingshi=setTimeout(function () {
        this.dingshi=''
        fn()
    },time);
};
thottles.prototype.timeIn =function (fn,time){
    var tha=this;
    if(this.isIn || this.dingshi){
        return
    }
    tha.isIn=true;
    fn();
    this.dingshi=setTimeout(function () {
        tha.isIn=false;
        tha.dingshi=null;
    },time);
};

const thottles_news=new thottles();

export  default thottles;
export { thottles_news };
