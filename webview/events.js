// פונקציות טיפול באירועים ל-WebView
export const eventHandlers = {
  handleTouchMove: `
    function handleTouchMove(touchY, touchX) {
      if (isCanvasInteraction) {
        const deltaY = Math.abs(touchY - touchStartY);
        const deltaX = Math.abs(touchX - touchStartX);
        isDragging = (deltaX > config.minDragDistance || deltaY > config.minDragDistance);
        if (isDragging) updateDragState(true);
      }
    }
  `,

  touchStart: `
    document.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
      isCanvasInteraction = isCanvasElement(e.target);
    }, { passive: true });
  `,

  touchMove: `
    document.addEventListener('touchmove', (e) => {
      rafId = requestAnimationFrame(() => 
        handleTouchMove(e.touches[0].clientY, e.touches[0].clientX)
      );
    }, { passive: true });
  `,

  touchEnd: `
    document.addEventListener('touchend', () => {
      isDragging = false;
      updateDragState(false);
      isCanvasInteraction = false;
    }, { passive: true });
  `,

  touchCancel: `
    document.addEventListener('touchcancel', () => {
      isDragging = false;
      updateDragState(false);
      isCanvasInteraction = false;
    }, { passive: true });
  `,

  inputFocus: `
    document.addEventListener('focusin', handleInputFocus, true);
  `,

  resize: `
    window.addEventListener('resize', () => {
      const activeElement = document.activeElement;
      if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
        const elementRect = activeElement.getBoundingClientRect();
        const scrollAmount = elementRect.top - 60; // גלילה 60 פיקסלים למעלה מהאלמנט
        window.scrollTo({
          top: window.scrollY + scrollAmount,
          behavior: 'smooth'
        });
      }
    });
  `
}; 