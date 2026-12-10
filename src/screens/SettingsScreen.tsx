
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';

import { useLanguage } from '../i18n/LanguageContext';
import { useTheme } from '../context/ThemeContext';

interface Props {
  onLogout: () => void;
}

interface ProfileData {
  name: string;
  phone: string;
}

const PROFILE_STORAGE_KEY = '@qazyna_profile_settings';

export default function SettingsScreen({ onLogout }: Props) {
  const { language, changeLanguage } = useLanguage();
  const { isDark, toggleTheme, colors } = useTheme();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  const [editing, setEditing] = useState<'name' | 'phone' | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const label = (kk: string, ru: string, en: string) => {
    if (language === 'kk') return kk;
    if (language === 'ru') return ru;
    return en;
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const saved = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);

      if (saved) {
        const profile: ProfileData = JSON.parse(saved);
        setName(profile.name || '');
        setPhone(profile.phone || '');
      }
    } catch (error) {
      console.log('Profile loading error:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async (newName: string, newPhone: string) => {
    setSaving(true);

    try {
      const profile: ProfileData = {
        name: newName.trim(),
        phone: newPhone.trim(),
      };

      await AsyncStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(profile)
      );

      setName(profile.name);
      setPhone(profile.phone);
      setEditing(null);

      Alert.alert(
        label('Сәтті сақталды', 'Успешно сохранено', 'Saved successfully'),
        label(
          'Профиль мәліметтері жаңартылды.',
          'Данные профиля обновлены.',
          'Profile information updated.'
        )
      );
    } catch (error) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        label(
          'Мәліметтерді сақтау мүмкін болмады.',
          'Не удалось сохранить данные.',
          'Could not save information.'
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const startEditName = () => {
    setEditName(name);
    setEditing('name');
  };

  const startEditPhone = () => {
    setEditPhone(phone);
    setEditing('phone');
  };

  const handleSaveName = () => {
    if (!editName.trim()) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        label(
          'Аты-жөніңді енгіз.',
          'Введите имя и фамилию.',
          'Enter your full name.'
        )
      );
      return;
    }

    saveProfile(editName, phone);
  };

  const handleSavePhone = () => {
    if (!editPhone.trim()) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        label(
          'Телефон нөмірін енгіз.',
          'Введите номер телефона.',
          'Enter your phone number.'
        )
      );
      return;
    }

    saveProfile(name, editPhone);
  };

  const handleLanguageChange = async (lang: 'kk' | 'ru' | 'en') => {
    try {
      await changeLanguage(lang);
    } catch (error) {
      Alert.alert(
        label('Қате', 'Ошибка', 'Error'),
        'Language could not be changed.'
      );
    }
  };

  const handleLogout = () => {
    Alert.alert(
      label('Шығу', 'Выход', 'Log out'),
      label(
        'Аккаунттан шыққыңыз келе ме?',
        'Вы действительно хотите выйти из аккаунта?',
        'Are you sure you want to log out?'
      ),
      [
        {
          text: label('Болдырмау', 'Отмена', 'Cancel'),
          style: 'cancel',
        },
        {
          text: label('Шығу', 'Выйти', 'Log out'),
          style: 'destructive',
          onPress: onLogout,
        },
      ]
    );
  };

  const SectionTitle = ({ title }: { title: string }) => (
    <Text style={[styles.sectionTitle, { color: colors.secondaryText }]}>
      {title}
    </Text>
  );

  const RowIcon = ({
    name,
    color,
  }: {
    name: React.ComponentProps<typeof Ionicons>['name'];
    color?: string;
  }) => (
    <View
      style={[
        styles.rowIcon,
        { backgroundColor: colors.secondary },
      ]}
    >
      <Ionicons
        name={name}
        size={21}
        color={color || colors.primary}
      />
    </View>
  );

  if (loading) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.pageTitle, { color: colors.text }]}>
        {label('Менің профилім', 'Мой профиль', 'My profile')}
      </Text>

      {/* PROFILE HEADER */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.surface },
        ]}
      >
        <View style={styles.avatar}>
          <Ionicons name="person" size={35} color="#FFFFFF" />
        </View>

        <Text style={[styles.profileName, { color: colors.text }]}>
          {name || label('Пайдаланушы', 'Пользователь', 'User')}
        </Text>

        <Text style={[styles.profilePhone, { color: colors.secondaryText }]}>
          {phone || label(
            'Телефон нөмірі енгізілмеген',
            'Номер телефона не указан',
            'Phone number not added'
          )}
        </Text>
      </View>

      {/* PERSONAL INFORMATION */}
      <SectionTitle
        title={label('ЖЕКЕ МӘЛІМЕТТЕР', 'ЛИЧНЫЕ ДАННЫЕ', 'PERSONAL INFORMATION')}
      />

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface },
        ]}
      >
        <View style={styles.settingRow}>
          <RowIcon name="person-outline" />

          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              {label('Аты-жөні', 'Имя и фамилия', 'Full name')}
            </Text>

            {editing === 'name' ? (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBackground,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                value={editName}
                onChangeText={setEditName}
                placeholder={label(
                  'Аты-жөніңді енгіз',
                  'Введите имя',
                  'Enter your name'
                )}
                placeholderTextColor={colors.secondaryText}
                autoFocus
              />
            ) : (
              <Text style={[styles.rowSubtitle, { color: colors.secondaryText }]}>
                {name || label('Көрсетілмеген', 'Не указано', 'Not set')}
              </Text>
            )}
          </View>

          {editing === 'name' ? (
            <TouchableOpacity
              onPress={handleSaveName}
              disabled={saving}
            >
              <Ionicons name="checkmark-circle" size={25} color={colors.primary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={startEditName}>
              <Ionicons name="create-outline" size={23} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.settingRow}>
          <RowIcon name="call-outline" />

          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              {label('Телефон нөмірі', 'Номер телефона', 'Phone number')}
            </Text>

            {editing === 'phone' ? (
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBackground,
                    color: colors.text,
                    borderColor: colors.border,
                  },
                ]}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="+7 777 123 45 67"
                placeholderTextColor={colors.secondaryText}
                keyboardType="phone-pad"
                autoFocus
              />
            ) : (
              <Text style={[styles.rowSubtitle, { color: colors.secondaryText }]}>
                {phone || label('Көрсетілмеген', 'Не указано', 'Not set')}
              </Text>
            )}
          </View>

          {editing === 'phone' ? (
            <TouchableOpacity
              onPress={handleSavePhone}
              disabled={saving}
            >
              <Ionicons name="checkmark-circle" size={25} color={colors.primary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={startEditPhone}>
              <Ionicons name="create-outline" size={23} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        {editing !== null && (
          <TouchableOpacity
            style={styles.cancelEdit}
            onPress={() => setEditing(null)}
          >
            <Text style={{ color: colors.danger, fontWeight: '600' }}>
              {label('Өзгертуді болдырмау', 'Отменить изменение', 'Cancel editing')}
            </Text>
          </TouchableOpacity>
        )}

        {saving && (
          <ActivityIndicator
            color={colors.primary}
            style={{ marginTop: 10 }}
          />
        )}
      </View>

      {/* APP SETTINGS */}
      <SectionTitle
        title={label('ҚОЛДАНБА БАПТАУЛАРЫ', 'НАСТРОЙКИ ПРИЛОЖЕНИЯ', 'APP SETTINGS')}
      />

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface },
        ]}
      >
        <View style={styles.settingRow}>
          <RowIcon name="language-outline" />

          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              {label('Қолданба тілі', 'Язык приложения', 'App language')}
            </Text>
            <Text style={[styles.rowSubtitle, { color: colors.secondaryText }]}>
              {label('Тілді таңдаңыз', 'Выберите язык', 'Choose a language')}
            </Text>
          </View>
        </View>

        <View style={styles.languageButtons}>
          {([
            { key: 'kk', title: 'Қазақша' },
            { key: 'ru', title: 'Русский' },
            { key: 'en', title: 'English' },
          ] as const).map(item => {
            const active = language === item.key;

            return (
              <TouchableOpacity
                key={item.key}
                style={[
                  styles.languageButton,
                  {
                    backgroundColor: active
                      ? colors.primary
                      : colors.inputBackground,
                    borderColor: active
                      ? colors.primary
                      : colors.border,
                  },
                ]}
                onPress={() => handleLanguageChange(item.key)}
              >
                <Text
                  style={[
                    styles.languageButtonText,
                    { color: active ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {item.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.settingRow}>
          <RowIcon name={isDark ? 'moon' : 'sunny-outline'} />

          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              {label('Тақырып режимі', 'Тема приложения', 'App theme')}
            </Text>

            <Text style={[styles.rowSubtitle, { color: colors.secondaryText }]}>
              {isDark
                ? label('Қараңғы режим', 'Тёмный режим', 'Dark mode')
                : label('Жарық режим', 'Светлый режим', 'Light mode')}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.themeSwitch,
              { backgroundColor: isDark ? colors.primary : colors.border },
            ]}
            onPress={toggleTheme}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.themeSwitchCircle,
                { alignSelf: isDark ? 'flex-end' : 'flex-start' },
              ]}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* ABOUT */}
      <SectionTitle
        title={label('ҚОСЫМША ТУРАЛЫ', 'О ПРИЛОЖЕНИИ', 'ABOUT APP')}
      />

      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface },
        ]}
      >
        <View style={styles.settingRow}>
          <RowIcon name="wallet-outline" />

          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              QAZYNA
            </Text>
            <Text style={[styles.rowSubtitle, { color: colors.secondaryText }]}>
              {label(
                'Жеке қаржыны басқару қосымшасы',
                'Приложение для управления личными финансами',
                'Personal finance management app'
              )}
            </Text>
          </View>
        </View>

        <View style={[styles.separator, { backgroundColor: colors.border }]} />

        <View style={styles.settingRow}>
          <RowIcon name="information-circle-outline" />

          <View style={styles.rowContent}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              {label('Нұсқасы', 'Версия', 'Version')}
            </Text>
            <Text style={[styles.rowSubtitle, { color: colors.secondaryText }]}>
              1.0.0
            </Text>
          </View>
        </View>
      </View>

      {/* LOGOUT */}
      <TouchableOpacity
        style={[
          styles.logoutButton,
          { borderColor: colors.danger },
        ]}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Ionicons name="log-out-outline" size={21} color={colors.danger} />
        <Text style={[styles.logoutText, { color: colors.danger }]}>
          {label('Аккаунттан шығу', 'Выйти из аккаунта', 'Log out')}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.footer, { color: colors.secondaryText }]}>
        QAZYNA © 2026
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    paddingBottom: 35,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 25,
    marginBottom: 20,
  },
  profileCard: {
    borderRadius: 20,
    padding: 22,
    alignItems: 'center',
    marginBottom: 25,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#145C3A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  profileName: {
    fontSize: 19,
    fontWeight: 'bold',
  },
  profilePhone: {
    fontSize: 13,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionCard: {
    borderRadius: 17,
    paddingHorizontal: 15,
    paddingVertical: 5,
    marginBottom: 23,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 12,
  },
  rowIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowContent: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 5,
  },
  separator: {
    height: 1,
    marginLeft: 54,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginTop: 7,
    fontSize: 14,
  },
  cancelEdit: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  languageButtons: {
    flexDirection: 'row',
    gap: 7,
    marginBottom: 15,
    marginTop: 5,
  },
  languageButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  languageButtonText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  themeSwitch: {
    width: 49,
    height: 28,
    borderRadius: 20,
    padding: 3,
    justifyContent: 'center',
  },
  themeSwitchCircle: {
    width: 22,
    height: 22,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  logoutButton: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 3,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    fontSize: 11,
    marginTop: 22,
  },
});
