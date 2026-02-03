import * as MediaLibrary from 'expo-media-library';
import { File, Paths } from "expo-file-system";
import { CameraView, useCameraPermissions } from 'expo-camera'; //追加
import { StyleSheet, Text, View, Button, TouchableOpacity, Image } from 'react-native';
import { useState } from 'react'; //追加

export default function App() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [mediaPermission, requestMediaPermission] = MediaLibrary.usePermissions();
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
      setPhotoUri(photo.uri);
    }
  }

  //もし写真があったら表示する
  if (photoUri) {
    return (
      <View style={{ flex: 1, margin: 5 }}>
        <Image
          source={{ uri: photoUri }}
          style={{ flex: 1 }}
          resizeMode="contain"
        />
        <View style={{ flexDirection: 'row', margin: 5, alignItems: "center", justifyContent: 'space-between' }} >
          <Button title="撮り直す" onPress={() => setPhotoUri(null)} />
          <Button title="加工する" onPress={async () => {
            console.log("ok");
            const newImage = await sendImage(photoUri, "漫画風の背景にしてください。");
            console.log(newImage);
            setPhotoUri(newImage);
          }} />
          <Button title="保存する" onPress={async () => {
            if (mediaPermission?.status !== 'granted') {
              await requestMediaPermission();
            }
            await MediaLibrary.saveToLibraryAsync(photoUri);
          }} />
        </View>
      </View>
    );
  }

  //画像加工
  async function sendImage(imageUri: string, prompt: string) {
    const BACKEND_URL = "https://propcon-handson-backend.ryouma1128.workers.dev/process"
    const form = new FormData();
    form.append("prompt", prompt);
    form.append(
      "image",
      {
        uri: imageUri,
        name: "image.jpg",
        type: "image/jpeg",
      } as any
    );
    const res = await fetch(BACKEND_URL, {
      method: "POST",
      body: form,
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }
    const ab = await res.arrayBuffer();
    const bytes = new Uint8Array(ab);

    //キャッシュに保存
    const filename = `result-${Date.now()}.jpg`;
    const file = new File(Paths.cache, filename);
    await file.write(bytes);


    return file.uri;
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
