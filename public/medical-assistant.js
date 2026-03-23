/**
 * 医保智能助手插件
 * Medical Insurance Assistant Plugin
 */
class MedicalAssistant {
    constructor(options = {}) {
        this.options = {
            // 默认配置
            iframeUrl: options.iframeUrl || 'about:blank',
            buttonText: options.buttonText || '医保',
            position: options.position || { right: '30px', bottom: '30px' },
            theme: options.theme || 'blue',
            ...options
        };
        
        this.isExpanded = false;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.currentPosition = { x: 0, y: 0 };
        this.dragStartTime = 0;
        
        this.init();
    }
    
    init() {
        this.createStyles();
        this.createElements();
        this.bindEvents();
    }
    
    createStyles() {
        // 如果样式已存在则不重复创建
        if (document.getElementById('medical-assistant-styles')) return;
        
        const styles = `
            .medical-assistant {
                position: fixed;
                z-index: 9999;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            
            .medical-assistant-button {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%);
                color: white;
                border: none;
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(74, 144, 226, 0.4);
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 16px;
                font-weight: bold;
                transition: all 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            
            .medical-assistant-button:hover {
                transform: scale(1.05);
                box-shadow: 0 6px 25px rgba(74, 144, 226, 0.6);
            }
            
            .medical-assistant-button:active {
                transform: scale(0.95);
            }
            
            .medical-assistant-button::before {
                content: '';
                position: absolute;
                top: -50%;
                left: -50%;
                width: 200%;
                height: 200%;
                background: linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent);
                transform: rotate(45deg);
                transition: all 0.6s;
                opacity: 0;
            }
            
            .medical-assistant-button:hover::before {
                animation: shine 0.6s ease-in-out;
            }
            
            @keyframes shine {
                0% { transform: translateX(-100%) translateY(-100%) rotate(45deg); opacity: 0; }
                50% { opacity: 1; }
                100% { transform: translateX(100%) translateY(100%) rotate(45deg); opacity: 0; }
            }
            
            .medical-assistant-panel {
                position: fixed;
                width: 500px;
                height: 600px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
                opacity: 0;
                visibility: hidden;
                transform: scale(0.8) translateY(20px);
                transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
                overflow: hidden;
                border: 1px solid #e0e0e0;
                z-index: 10000;
                left: -600px;
                top: 50%;
            }
            
            .medical-assistant-panel.expanded {
                opacity: 1;
                visibility: visible;
                transform: scale(1) translateY(0);
            }
            
            .medical-assistant-panel.dragging {
                transition: none !important;
                user-select: none;
                pointer-events: auto;
                transform: scale(1.01);
                box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);
                z-index: 10001;
            }
            
            .medical-assistant-header {
                background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%);
                color: white;
                padding: 15px 20px;
                cursor: move;
                display: flex;
                justify-content: space-between;
                align-items: center;
                user-select: none;
                transition: background 0.2s ease;
                position: relative;
            }
            
            .medical-assistant-header:hover {
                background: linear-gradient(135deg, #5ba0f2 0%, #4590cd 100%);
            }
            
            .medical-assistant-header.dragging {
                cursor: grabbing;
                background: linear-gradient(135deg, #357abd 0%, #2968a3 100%);
            }
            

            
            .medical-assistant-title {
                font-size: 16px;
                font-weight: 600;
                margin: 0;
            }
            
            .medical-assistant-controls {
                display: flex;
                gap: 10px;
            }
            
            .medical-assistant-btn {
                background: rgba(255, 255, 255, 0.2);
                border: none;
                color: white;
                width: 30px;
                height: 30px;
                border-radius: 6px;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.2s;
            }
            
            .medical-assistant-btn:hover {
                background: rgba(255, 255, 255, 0.3);
            }
            
            .medical-assistant-content {
                height: calc(100% - 60px);
                overflow: hidden;
            }
            
            .medical-assistant-iframe {
                width: 100%;
                height: 100%;
                border: none;
                background: #f8f9fa;
            }
            
            .medical-assistant-loading {
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                color: #666;
                font-size: 14px;
            }
            
            /* 响应式设计 */
            @media (max-width: 768px) {
                .medical-assistant-panel {
                    width: 90vw;
                    height: 80vh;
                    max-width: 400px;
                }
            }
        `;
        
        const styleSheet = document.createElement('style');
        styleSheet.id = 'medical-assistant-styles';
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);
    }
    
    createElements() {
        // 创建主容器
        this.container = document.createElement('div');
        this.container.className = 'medical-assistant';
        this.container.style.right = this.options.position.right;
        this.container.style.bottom = this.options.position.bottom;
        
        // 创建圆形按钮
        this.button = document.createElement('button');
        this.button.className = 'medical-assistant-button';
        this.button.textContent = this.options.buttonText;
        this.button.setAttribute('aria-label', '打开医保智能助手');
        
        // 创建展开面板
        this.panel = document.createElement('div');
        this.panel.className = 'medical-assistant-panel';
        console.log('面板元素已创建:', this.panel);
        
        // 创建头部
        this.header = document.createElement('div');
        this.header.className = 'medical-assistant-header';
        
        const title = document.createElement('h3');
        title.className = 'medical-assistant-title';
        title.textContent = '智能助手';
        
        const controls = document.createElement('div');
        controls.className = 'medical-assistant-controls';
        
        // 最小化按钮
        const minimizeBtn = document.createElement('button');
        minimizeBtn.className = 'medical-assistant-btn';
        minimizeBtn.innerHTML = '−';
        minimizeBtn.setAttribute('aria-label', '最小化');
        minimizeBtn.addEventListener('click', () => this.collapse());
        
        // 关闭按钮
        const closeBtn = document.createElement('button');
        closeBtn.className = 'medical-assistant-btn';
        closeBtn.innerHTML = '×';
        closeBtn.setAttribute('aria-label', '关闭');
        closeBtn.addEventListener('click', () => this.collapse());
        
        controls.appendChild(minimizeBtn);
        controls.appendChild(closeBtn);
        
        this.header.appendChild(title);
        this.header.appendChild(controls);
        
        // 创建内容区域
        this.content = document.createElement('div');
        this.content.className = 'medical-assistant-content';
        
        // 创建加载提示
        const loading = document.createElement('div');
        loading.className = 'medical-assistant-loading';
        loading.textContent = '正在加载...';
        
        // 创建iframe
        this.iframe = document.createElement('iframe');
        this.iframe.className = 'medical-assistant-iframe';
        this.iframe.src = this.options.iframeUrl;
        this.iframe.setAttribute('title', '医保智能助手内容');
        
        // 组装元素
        this.content.appendChild(loading);
        this.content.appendChild(this.iframe);
        
        this.panel.appendChild(this.header);
        this.panel.appendChild(this.content);
        
        this.container.appendChild(this.button);
        this.container.appendChild(this.panel);
        
        // 添加到页面
        document.body.appendChild(this.container);
        
        // iframe加载完成后隐藏loading
        this.iframe.addEventListener('load', () => {
            loading.style.display = 'none';
        });
    }
    
    bindEvents() {
        // 按钮点击事件
        this.button.addEventListener('click', () => {
            console.log('按钮被点击，当前状态:', this.isExpanded);
            if (this.isExpanded) {
                this.collapse();
            } else {
                this.expand();
            }
        });
        
        // 面板拖拽事件
        this.header.addEventListener('mousedown', (e) => {
            this.startDrag(e);
        });
        
        // 全局鼠标事件
        document.addEventListener('mousemove', (e) => {
            this.drag(e);
        });
        
        document.addEventListener('mouseup', () => {
            this.stopDrag();
        });
        
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isExpanded) {
                this.collapse();
            }
        });
        
        // 防止iframe拖拽干扰
        this.iframe.addEventListener('mouseenter', () => {
            this.iframe.style.pointerEvents = this.isDragging ? 'none' : 'auto';
        });
    }
    
    expand() {
        console.log('开始展开面板');
        this.isExpanded = true;
        
        // 先设置位置再显示
        this.adjustPanelPosition();
        
        // 添加展开样式
        this.panel.classList.add('expanded');
        this.button.style.opacity = '0.3';
        
        console.log('面板应该已显示，CSS类:', this.panel.className);
        console.log('面板样式:', {
            left: this.panel.style.left,
            top: this.panel.style.top,
            opacity: getComputedStyle(this.panel).opacity,
            visibility: getComputedStyle(this.panel).visibility,
            transform: getComputedStyle(this.panel).transform
        });
        
        // 触发自定义事件
        this.container.dispatchEvent(new CustomEvent('expand'));
    }
    
    collapse() {
        this.isExpanded = false;
        this.panel.classList.remove('expanded');
        this.button.style.opacity = '1';
        
        // 触发自定义事件
        this.container.dispatchEvent(new CustomEvent('collapse'));
    }
    
    adjustPanelPosition() {
        const rect = this.container.getBoundingClientRect();
        const panelWidth = 500;
        const panelHeight = 600;
        const margin = 20;
        
        // 优先在按钮左侧显示
        let left = rect.left - panelWidth - 10;
        let top = rect.top - panelHeight + rect.height;
        
        // 检查左边界 - 如果左侧放不下，放到右侧
        if (left < margin) {
            left = rect.right + 10;
        }
        
        // 检查右边界 - 如果右侧也放不下，贴右边显示
        if (left + panelWidth > window.innerWidth - margin) {
            left = window.innerWidth - panelWidth - margin;
        }
        
        // 检查上边界
        if (top < margin) {
            top = margin;
        }
        
        // 检查下边界
        if (top + panelHeight > window.innerHeight - margin) {
            top = window.innerHeight - panelHeight - margin;
        }
        
        // 最终边界检查，确保面板完全在可视区域内
        left = Math.max(0, Math.min(left, window.innerWidth - panelWidth));
        top = Math.max(0, Math.min(top, window.innerHeight - panelHeight));
        
        console.log('设置面板位置：', { left, top, panelWidth, panelHeight });
        
        this.panel.style.left = left + 'px';
        this.panel.style.top = top + 'px';
        
        // 更新当前位置信息
        this.currentPosition.x = left;
        this.currentPosition.y = top;
    }
    
    startDrag(e) {
        if (!this.isExpanded) return;
        
        this.isDragging = true;
        this.dragStartTime = Date.now();
        
        // 添加拖拽状态样式
        this.panel.classList.add('dragging');
        this.header.classList.add('dragging');
        
        // 暂时禁用过渡效果以获得即时响应
        this.panel.style.transition = 'none';
        
        // 禁用iframe指针事件防止干扰
        this.iframe.style.pointerEvents = 'none';
        
        // 禁用文本选择
        document.body.style.userSelect = 'none';
        document.body.style.webkitUserSelect = 'none';
        
        const rect = this.panel.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;
        
        // 记录当前位置
        this.currentPosition.x = rect.left;
        this.currentPosition.y = rect.top;
        
        e.preventDefault();
        e.stopPropagation();
    }
    
    drag(e) {
        if (!this.isDragging) return;
        
        const x = e.clientX - this.dragOffset.x;
        const y = e.clientY - this.dragOffset.y;
        
        // 严格的边界检查 - 确保窗口完全在可视区域内
        const panelWidth = this.panel.offsetWidth;
        const panelHeight = this.panel.offsetHeight;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        const maxX = Math.max(0, viewportWidth - panelWidth);
        const maxY = Math.max(0, viewportHeight - panelHeight);
        
        const clampedX = Math.max(0, Math.min(x, maxX));
        const clampedY = Math.max(0, Math.min(y, maxY));
        
        // 直接设置位置，保持简单但有轻微的CSS transition
        this.panel.style.left = clampedX + 'px';
        this.panel.style.top = clampedY + 'px';
        
        e.preventDefault();
    }
    
    stopDrag() {
        if (!this.isDragging) return;
        
        this.isDragging = false;
        
        // 移除拖拽状态样式
        this.panel.classList.remove('dragging');
        this.header.classList.remove('dragging');
        
        // 恢复指针事件和文本选择
        this.iframe.style.pointerEvents = 'auto';
        document.body.style.userSelect = '';
        document.body.style.webkitUserSelect = '';
        
        // 恢复轻微的过渡效果
        this.panel.style.transition = 'transform 0.1s ease-out';
        
        // 更新当前位置
        const rect = this.panel.getBoundingClientRect();
        this.currentPosition.x = rect.left;
        this.currentPosition.y = rect.top;
    }
    

    
    // 公共API
    setIframeUrl(url) {
        this.iframe.src = url;
    }
    
    show() {
        this.container.style.display = 'block';
    }
    
    hide() {
        this.container.style.display = 'none';
    }
    
    destroy() {
        // 恢复body样式
        if (this.isDragging) {
            document.body.style.userSelect = '';
            document.body.style.webkitUserSelect = '';
        }
        
        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }
        
        // 移除样式表（如果没有其他实例）
        const existingInstances = document.querySelectorAll('.medical-assistant');
        if (existingInstances.length === 0) {
            const styleSheet = document.getElementById('medical-assistant-styles');
            if (styleSheet) {
                styleSheet.parentNode.removeChild(styleSheet);
            }
        }
    }
}

// 全局暴露
window.MedicalAssistant = MedicalAssistant;

// 支持 AMD 和 CommonJS
if (typeof define === 'function' && define.amd) {
    define([], function() {
        return MedicalAssistant;
    });
} else if (typeof module !== 'undefined' && module.exports) {
    module.exports = MedicalAssistant;
} 