import { WebView } from 'react-native-webview';
import { View, StyleSheet, StatusBar, RefreshControl, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform, AppState } from 'react-native';
import { Camera } from 'expo-camera';
import { useEffect, useState, useCallback, useRef } from 'react';
import injectedScript from './webview-inject';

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
            setIsInitialLoad(false);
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
          injectedJavaScript={injectedScript.replace('__CONFIG__', JSON.stringify(PULL_TO_REFRESH_CONFIG))}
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
