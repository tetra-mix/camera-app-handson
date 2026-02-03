import { CameraView, useCameraPermissions } from 'expo-camera'; //追加
import { StyleSheet, Text, View, Button, TouchableOpacity /*追加*/ } from 'react-native';
import { useState } from 'react'; //追加

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [camera, setCamera] = useState<CameraView | null>(null);
  // カメラパーミッションのロード中
  if (!permission) {
    return <View />;
  }
  // カメラ権限はまだ付与されていない
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Button onPress={requestPermission} title="カメラの起動を許可" />
      </View>
    );
  }
  //写真を撮影する関数
  async function takePicture() {
    if (camera) {
      const photo = await camera.takePictureAsync();
      console.log(photo);
      // ここで撮影した写真を処理（保存、表示など）
    }
  }
  // UI
  return (
    <View style={styles.camera}>
      <CameraView
        style={{ flex: 1 }}
        ref={(ref) => setCamera(ref)}
      >
        <View style={styles.button}>
          <TouchableOpacity onPress={takePicture}>
            <Text style={styles.text}>写真の撮影</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </View>
  );
}

//下の行に追加

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  camera: {
    flex: 1,
    justifyContent: 'center'
  },
  button: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: 'skyblue',
    borderRadius: 10
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    padding: 10
  }
});
