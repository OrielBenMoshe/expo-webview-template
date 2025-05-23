// פונקציות עזר ל-WebView
export const helpers = {
  isCanvasElement: `
    function isCanvasElement(element) {
      return element.tagName === 'CANVAS' || element.closest('canvas') !== null;
    }
  `,

  updateDragState: `
    function updateDragState(dragging) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'dragState', 
        isDragging: dragging
      }));
    }
  `,

  handleInputFocus: `
    function handleInputFocus() {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        setTimeout(() => {
          activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
  `
}; 