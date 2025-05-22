const injectedScript = `
  (function() {
    let isDragging = false, touchStartY = 0, touchStartX = 0;
    let isCanvasInteraction = false, pullStartTime = 0;
    let rafId = null, pullToRefreshTimer = null, shouldRefresh = false;
    let lastScrollTop = 0;
    
    const config = __CONFIG__;
    
    function updateDragState(dragging) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'dragState', isDragging: dragging
      }));
    }
    
    function isCanvasElement(element) {
      return element.tagName === 'CANVAS' || element.closest('canvas') !== null;
    }
    
    function clearTimers() {
      if (pullToRefreshTimer) {
        clearTimeout(pullToRefreshTimer);
        pullToRefreshTimer = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      shouldRefresh = false;
    }
    
    function startPullToRefreshTimer() {
      clearTimers();
      shouldRefresh = true;
      pullToRefreshTimer = setTimeout(() => {
        if (Date.now() - pullStartTime >= config.holdTime) {
          isDragging = false;
          updateDragState(false);
        }
      }, config.holdTime);
    }
    
    function handleTouchMove(touchY, touchX) {
      const isNearTop = window.pageYOffset <= config.maxScrollTopPosition;

      if (isCanvasInteraction) {
        const deltaY = Math.abs(touchY - touchStartY);
        const deltaX = Math.abs(touchX - touchStartX);
        isDragging = (deltaX > config.minDragDistance || deltaY > config.minDragDistance);
        if (isDragging) updateDragState(true);
      } else {
        const deltaY = touchY - touchStartY;
        const deltaX = Math.abs(touchX - touchStartX);
        
        if (deltaX < config.maxHorizontalDrag && isNearTop) {
          if (deltaY > config.threshold) {
            const isScrollingDown = lastScrollTop > window.pageYOffset;
            if (isScrollingDown || window.pageYOffset === 0) {
              startPullToRefreshTimer();
            } else {
              clearTimers();
            }
          } else {
            clearTimers();
          }
        } else {
          clearTimers();
        }
      }
    }
    
    document.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      isCanvasInteraction = isCanvasElement(e.target);
      pullStartTime = Date.now();
      clearTimers();
      lastScrollTop = window.pageYOffset;
    }, { passive: true });
    
    document.addEventListener('touchmove', (e) => {
      rafId = requestAnimationFrame(() => 
        handleTouchMove(e.touches[0].clientY, e.touches[0].clientX)
      );
    }, { passive: true });
    
    document.addEventListener('touchend', () => {
      if (shouldRefresh && Date.now() - pullStartTime >= config.holdTime) {
        isDragging = false;
        updateDragState(false);
      } else {
        clearTimers();
      }
      isCanvasInteraction = false;
    }, { passive: true });
    
    document.addEventListener('touchcancel', () => {
      clearTimers();
      isCanvasInteraction = false;
    }, { passive: true });

    function handleInputFocus() {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        setTimeout(() => {
          activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
      }
    }
    
    document.addEventListener('focusin', handleInputFocus, true);
    
    window.addEventListener('resize', () => {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  })();
`;

export default injectedScript; 