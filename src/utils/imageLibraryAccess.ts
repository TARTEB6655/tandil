import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

/**
 * Request access needed before `launchImageLibraryAsync`.
 * Android uses the system photo/video picker (no READ_MEDIA_* in manifest).
 * iOS still prompts for the photo library when required.
 */
export async function requestCatalogImageLibraryAccess(): Promise<boolean> {
  if (Platform.OS === 'android') {
    return true;
  }
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
}