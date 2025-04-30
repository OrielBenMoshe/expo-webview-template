import { WebView } from 'react-native-webview';
import { View, StyleSheet, StatusBar, RefreshControl, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, AppState } from 'react-native';
import { Camera } from 'expo-camera';
import { useEffect, useState, useCallback, useRef } from 'react';

const PULL_TO_REFRESH_CONFIG = {
  threshold: 200,
  holdTime: 1000,
  minDragDistance: 10,
  maxHorizontalDrag: 20,
  maxScrollTopPosition: 100
};

export default function App() {
  const [hasPermission, setHasPermission] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const webViewRef = useRef(null);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();

    // מאזין למצב האפליקציה (רקע או קדמה)
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        // האפליקציה חזרה לקדמה אחרי שהייתה ברקע
        console.log('App has come to the foreground!');
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const onRefresh = useCallback(() => {
    if (!isDragging) {
      setRefreshing(true);
      webViewRef.current?.reload();
      setRefreshing(false);
    }
  }, [isDragging]);

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data?.type === 'dragState' && typeof data?.isDragging === 'boolean') {
        setIsDragging(data.isDragging);
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <ScrollView
        contentContainerStyle={styles.scrollView}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            enabled={!isDragging}
            progressViewOffset={50}
            tintColor="#ffffff"
          />
        }
      >
        <WebView 
          ref={webViewRef}
          source={{ uri: 'https://yad-vashem.multidigital.net' }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          cacheEnabled={true}
          cacheMode={isInitialLoad ? "LOAD_NO_CACHE" : "LOAD_DEFAULT"}
          thirdPartyCookiesEnabled={true}
          sharedCookiesEnabled={true}
          allowsInlineMediaPlayback={true}
          mediaPlaybackRequiresUserAction={false}
          allowsFullscreenVideo={true}
          decelerationRate="normal"
          startInLoadingState={true}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => {
            setIsLoading(false);
            setIsInitialLoad(false); // אחרי הטעינה הראשונה, עדכון המצב
          }}
          onError={() => setIsLoading(false)}
          onMessage={handleMessage}
          overScrollMode="never"
          scrollEnabled={true}
          androidLayerType="hardware"
          androidHardwareAccelerationDisabled={false}
          setSupportMultipleWindows={false}
          setBuiltInZoomControls={false}
          setDisplayZoomControls={false}
          setLoadWithOverviewMode={true}
          setUseWideViewPort={true}
          injectedJavaScript={`
            (function() {
              let isDragging = false, touchStartY = 0, touchStartX = 0;
              let isCanvasInteraction = false, pullStartTime = 0;
              let rafId = null, pullToRefreshTimer = null, shouldRefresh = false;
              let lastScrollTop = 0;
              
              const config = ${JSON.stringify(PULL_TO_REFRESH_CONFIG)};
              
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
                // בדיקה אם קרוב לראש העמוד
                const isNearTop = window.pageYOffset <= config.maxScrollTopPosition;

                if (isCanvasInteraction) {
                  const deltaY = Math.abs(touchY - touchStartY);
                  const deltaX = Math.abs(touchX - touchStartX);
                  isDragging = (deltaX > config.minDragDistance || deltaY > config.minDragDistance);
                  if (isDragging) updateDragState(true);
                } else {
                  const deltaY = touchY - touchStartY;
                  const deltaX = Math.abs(touchX - touchStartX);
                  
                  // רק אם קרוב לראש הדף ועומד בתנאים האחרים
                  if (deltaX < config.maxHorizontalDrag && isNearTop) {
                    if (deltaY > config.threshold) {
                      // בדיקה אם המשתמש גולל בכיוון הנכון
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

              // קוד חדש לטיפול בשדות קלט
              function handleInputFocus() {
                const activeElement = document.activeElement;
                if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
                  setTimeout(() => {
                    activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 100);
                }
              }
              
              document.addEventListener('focusin', handleInputFocus, true);
              
              // הוספת event listener למקלדת
              window.addEventListener('resize', () => {
                const activeElement = document.activeElement;
                if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) {
                  activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              });
            })();
          `}
        />
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  scrollView: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
});
