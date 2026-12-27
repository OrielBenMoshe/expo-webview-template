import { WebView } from 'react-native-webview';
import { View, StyleSheet, StatusBar, ActivityIndicator, KeyboardAvoidingView, Platform, AppState } from 'react-native';
import { Camera } from 'expo-camera';
import { useEffect, useState, useRef } from 'react';
import injectedScript from './webview/inject';

const PULL_TO_REFRESH_CONFIG = {
  minDragDistance: 10
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const webViewRef = useRef(null);
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    (async () => {
      await Camera.requestCameraPermissionsAsync();
    })();

    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current.match(/inactive|background/) && nextAppState === 'active') {
        console.log('App has come to the foreground!');
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data?.type === 'dragState' && typeof data?.isDragging === 'boolean') {
        // לא נדרש עדכון סטייט
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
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
          androidInputType="text"
          androidInputMethod="he"
        />
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#ffffff" />
          </View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  webview: {
    flex: 1,
    minHeight: 0,
    backgroundColor: '#000000',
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
