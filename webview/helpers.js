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
    let focusTimeout;
    function handleInputFocus() {
      clearTimeout(focusTimeout);
      focusTimeout = setTimeout(() => {
        const activeElement = document.activeElement;
        if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
          // בדוק אם המקלדת נפתחה לפני הגלילה
          const heightDiff = window.innerHeight - (window.visualViewport ? window.visualViewport.height : window.innerHeight);
          if (heightDiff > 50) {
            activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }, 200);
    }
  `
}; 