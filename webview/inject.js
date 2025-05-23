import { helpers } from './helpers';
import { eventHandlers } from './events';

const createInjectedScript = () => `
  (function() {
    // משתנים גלובליים
    let isDragging = false, touchStartY = 0, touchStartX = 0;
    let isCanvasInteraction = false;
    let rafId = null;
    
    const config = __CONFIG__;
    
    // פונקציות עזר
    ${helpers.isCanvasElement}
    ${helpers.updateDragState}
    ${helpers.handleInputFocus}
    
    // פונקציית טיפול בתנועה
    ${eventHandlers.handleTouchMove}
    
    // הוספת מאזיני אירועים
    ${eventHandlers.touchStart}
    ${eventHandlers.touchMove}
    ${eventHandlers.touchEnd}
    ${eventHandlers.touchCancel}
    ${eventHandlers.inputFocus}
    ${eventHandlers.resize}
  })();
`;

export default createInjectedScript(); 