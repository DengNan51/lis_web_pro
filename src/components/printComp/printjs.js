


var printfn=function(){
    this.iframe=null;
}
printfn.prototype.initPrint=function(){
 
}
printfn.prototype.print=function(authtml,types="",css="",cssUrl=[]) {
   
      const document = window.document;
      
     if(document.getElementById('adx_print_iframe')) {return}
      let tha=this;
      this.iframe = document.createElement('iframe');
      // this.iframe.onload = function (){
      //   if(types!="yl"){
      //     console.log(tha,'222222')
      //     tha.initPrint()
      //   }
       
      // }
      this.iframe.setAttribute('id','adx_print_iframe') 
       this.iframe.width='0'
       this.iframe.height='0'
       this.iframe.style.display="none"
       this.iframe.style.position="fixed"
       this.iframe.style.zIndex="999999"
       this.iframe.style.left="0"
       this.iframe.style.top="0"
       this.iframe.style.background="white"
       let parentWindow=document.getElementsByTagName('html')[0]
       parentWindow.appendChild(this.iframe)
      this.iframe.contentWindow.document.body.innerHTML=authtml;
      var cssLink=""
     
    //  var nodeLink=document.querySelectorAll('link[rel=stylesheet]');
    //  nodeLink.forEach(element => {
    //   cssLink+=types=='yl' ? '<link rel="stylesheet" type="text/css"  href="' + element.href + '">' : '<link rel="stylesheet" type="text/css" media="print" href="' + element.href + '">'
    //  });
     cssUrl.forEach(item=>{
      cssLink+=types=='yl' ? '<link rel="stylesheet" type="text/css"  href="' + item + '">' : '<link rel="stylesheet" type="text/css" media="print" href="' + item + '">'
     })
     this.iframe.contentWindow.document.head.innerHTML = cssLink+"<style>*{margin:0;padding:0;}"+css+"</style>"; 
     // 获取当前文档的头部给iframe
    
      if(types=="yl"){
        this.iframe.width='100%'
        this.iframe.height='100%'
        this.iframe.style.display="block"
        var bott=document.createElement("button")
        bott.innerText='打印'
        bott.style.position="fixed"
        bott.style.top="0"
        bott.style.right="0"
        var quxiao=bott.cloneNode()
        quxiao.innerText="取消"
        bott.style.right="40px"
        this.iframe.contentWindow.document.body.appendChild(bott)
        this.iframe.contentWindow.document.body.appendChild(quxiao)
        bott.onclick=()=>{
          this.iframe.contentWindow.document.body.removeChild(bott)
          this.iframe.contentWindow.document.body.removeChild(quxiao)
          this.iframe.contentWindow.print()
          tha.clearPrint()
          bott=null
          quxiao=null
        }
        quxiao.onclick=()=>{
          this.clearPrint()
          bott=null
          quxiao=null
        }
        
        return 
      }
   
     
      // 图片和样式加载完成
      Promise.all([this.loadStyle(), this.loadImage()]).then( async res => {
        console.log('打印')
        
        //   打印
        tha.timeout= setTimeout(() => {
            tha.iframe.contentWindow.print()
            tha.clearPrint()
            tha.timeout=null;
          },60)
      })
    }
   
  
    printfn.prototype.loadStyle=function() {
      
      const iframe = this.iframe.contentWindow.document
      const styles = iframe.head.getElementsByTagName("style"); // <style>
      const links = iframe.head.getElementsByTagName("link"); // <link>
      let arrs = [];
      arrs = arrs.concat(...styles, ...links);
      return new Promise((resolve, reject) => {
        if(arrs.length==0){return resolve("没有样式")}
        for (let i = 0; i < arrs.length; i++) {
          arrs[i].onload = function() {
            if (i === arrs.length - 1) {
            
              resolve("style 样式加载完成");
            }
          };
        }
      });
    }
    printfn.prototype.loadImage=function() {
      const iframe = this.iframe
      const imgs = iframe.contentWindow.document.getElementsByTagName("img"); // <img>
      
      return new Promise((resolve, reject) => {
        if(imgs.length==0){return resolve("没有图片")}
        let isload=false;
        let isrender=false;
        this.dingshiqix=setInterval(() => {
        
          for (let i2 = 0; i2 < imgs.length; i2++) {
               if(!imgs[i2].complete){
                return
               }
          }
          isrender=true; 
          if(isload && isrender){
            resolve("img 加载渲染完成");
            clearInterval(this.dingshiqix)
            this.dingshiqix=null;
            isload=null;
          }
        }, 100);
       
        for (let i = 0; i < imgs.length; i++) {
          imgs[i].onload = function() {
            if (i === imgs.length - 1) {
            
              isload=true
             
            }
          };
          imgs[i].onerror=function(){
           
            //clearInterval(this.dingshiqix)
            //this.dingshiqix=null
            isload=true
            alert('图片路径'+imgs[i].getAttribute('src')+'加载失败请检查图片是否能够访问')
          }
        }
        
      });
    }
    printfn.prototype.clearPrint=function(){
      clearInterval(this.dingshiqix)
      this.dingshiqix=null
      this.iframe.contentWindow.document.write('')
      this.iframe.contentWindow.document.clear()
      this.iframe.parentNode.removeChild(this.iframe)
      this.iframe=null;
    }
    let pfn=new printfn()
    export {printfn}
  export default pfn