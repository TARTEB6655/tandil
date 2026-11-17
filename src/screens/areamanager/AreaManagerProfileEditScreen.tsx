import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import * as ImagePicker from 'expo-image-picker';
import { requestCatalogImageLibraryAccess } from '../../utils/imageLibraryAccess';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants';
import { useAppStore } from '../../store';
import {
  getAreaManagerProfile,
  getAreaManagerDashboardSummary,
  updateAreaManagerProfile,
} from '../../services/areaManagerService';
import {
  catalogImagePickerOptions,
  compressProfileImageForUpload,
  isImageTooLargeError,
} from '../../utils/compressImage';

const AreaManagerProfileEditScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { user } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [profilePicture, setProfilePicture] = useState<{
    uri: string;
    type?: string;
    name?: string;
  } | null>(null);
  const [initialImageUri, setInitialImageUri] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getAreaManagerProfile(), getAreaManagerDashboardSummary()])
      .then(([profile, summary]) => {
        if (cancelled) return;
        if (profile) {
          setName(profile.name ?? '');
          setEmail(profile.email ?? user?.email ?? '');
          setPhone(profile.phone ?? user?.phone ?? '');
          const pic = profile.profile_picture_url ?? profile.profile_picture;
          if (pic) setInitialImageUri(pic);
        } else if (summary) {
          setName(summary.name ?? '');
          setEmail(user?.email ?? '');
          setPhone(user?.phone ?? '');
          setInitialImageUri(summary.profile_picture_url ?? summary.profile_picture ?? null);
        } else {
          setName(user?.name ?? '');
          setEmail(user?.email ?? '');
          setPhone(user?.phone ?? '');
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pickImage = async () => {
    try {
      const granted = await requestCatalogImageLibraryAccess();
      if (!granted) {
        Alert.alert(t('admin.areaManagerProfileEdit.permissionNeeded'), t('admin.areaManagerProfileEdit.permissionMessage'));
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync(catalogImagePickerOptions());
      if (!result.canceled && result.assets?.[0]) {
        try {
          const uri = await compressProfileImageForUpload(
            result.assets[0].uri,
            result.assets[0].fileSize
          );
          setProfilePicture({
            uri,
            type: 'image/jpeg',
            name: 'profile.jpg',
          });
        } catch (sizeErr: unknown) {
          if (isImageTooLargeError(sizeErr)) {
            Alert.alert(
              t('common.error'),
              sizeErr.message ||
                t('common.imageMaxSize', {
                  defaultValue:
                    'You can upload an image of up to 5 MB only. Please choose a smaller file.',
                })
            );
            return;
          }
          throw sizeErr;
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t('admin.areaManagerProfileEdit.errorOpenPhotos');
      Alert.alert(t('common.error'), message);
    }
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      Alert.alert(t('common.error'), t('admin.areaManagerProfileEdit.errorNameRequired'));
      return;
    }
    if (!trimmedEmail) {
      Alert.alert(t('common.error'), t('admin.areaManagerProfileEdit.errorEmailRequired'));
      return;
    }
    setSaving(true);
    try {
      const updated = await updateAreaManagerProfile({
        name: trimmedName,
        email: trimmedEmail,
        phone: phone.trim(),
        profile_picture: profilePicture ?? undefined,
      });
      setSaving(false);
      if (updated) {
        Alert.alert(t('admin.areaManagerProfileEdit.successTitle'), t('admin.areaManagerProfileEdit.successUpdated'), [
          { text: t('common.ok'), onPress: () => navigation.goBack() },
        ]);
      } else {
        Alert.alert(t('common.error'), t('admin.areaManagerProfileEdit.errorUpdateFailed'));
      }
    } catch (err: unknown) {
      setSaving(false);
      const msg =
        (err as { response?: { data?: { message?: string }; message?: string } })?.response?.data
          ?.message ??
        (err as Error)?.message ??
        t('admin.areaManagerProfileEdit.errorUpdateFailed');
      Alert.alert(t('common.error'), typeof msg === 'string' ? msg : t('admin.areaManagerProfileEdit.errorUpdateFailed'));
    }
  };

  const displayImageUri = profilePicture?.uri ?? initialImageUri;

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('admin.areaManagerProfileEdit.title')}</Text>
          <View style={styles.backBtn} />
        </View>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('admin.areaManagerProfileEdit.title')}</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('admin.areaManagerProfileEdit.profilePhoto')}</Text>
          <TouchableOpacity onPress={pickImage} style={styles.avatarWrap}>
            {displayImageUri ? (
              <Image source={{ uri: displayImageUri }} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="camera" size={36} color={COLORS.textSecondary} />
              </View>
            )}
            <View style={styles.avatarBadge}>
              <Ionicons name="create" size={14} color={COLORS.background} />
            </View>
          </TouchableOpacity>
          <Text style={styles.optionalHint}>{t('admin.areaManagerProfileEdit.optional')}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('admin.areaManagerProfileEdit.personalInfo')}</Text>
          <Text style={styles.label}>{t('admin.areaManagerProfileEdit.name')}</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder={t('admin.areaManagerProfileEdit.fullNamePlaceholder')}
            placeholderTextColor={COLORS.textSecondary}
          />
          <Text style={styles.label}>{t('admin.areaManagerProfileEdit.email')}</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder={t('admin.areaManagerProfileEdit.emailPlaceholder')}
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Text style={styles.label}>{t('admin.areaManagerProfileEdit.phone')}</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder={t('admin.areaManagerProfileEdit.phonePlaceholder')}
            placeholderTextColor={COLORS.textSecondary}
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>{t('admin.areaManagerProfileEdit.saveChanges')}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: { padding: SPACING.sm, minWidth: 40 },
  headerTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: FONT_WEIGHTS.semiBold,
    color: COLORS.text,
  },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1 },
  scrollContent: { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  section: { marginBottom: SPACING.lg },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semiBold,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  label: { fontSize: FONT_SIZES.sm, color: COLORS.textSecondary, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: FONT_SIZES.md,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  avatarWrap: { alignSelf: 'center', position: 'relative', marginBottom: SPACING.xs },
  avatarImage: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionalHint: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  saveBtnDisabled: { opacity: 0.7 },
  saveBtnText: {
    fontSize: FONT_SIZES.md,
    fontWeight: FONT_WEIGHTS.semiBold,
    color: '#fff',
  },
});

export default AreaManagerProfileEditScreen;
