import { useEffect, useState } from 'react';
import {
  Button,
  Container,
  PasswordInput,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Title,
  useMantineColorScheme,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { GlassCard } from '@/components/common/GlassCard';
import { usersApi } from '@/services/endpoints';
import { useAuthStore } from '@/store/useAuthStore';
import { ThemePreference, useThemeStore } from '@/store/useThemeStore';

export function SettingsPage() {
  const navigate = useNavigate();
  const { user, updateUser, clearSession } = useAuthStore();
  const { colorScheme, setColorScheme } = useThemeStore();
  const { setColorScheme: setMantineScheme } = useMantineColorScheme();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [inAppNotifications, setInAppNotifications] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => (await usersApi.getSettings()).data.data,
  });

  useEffect(() => {
    if (settings) {
      setTimezone(settings.timezone);
      setEmailNotifications(settings.emailNotifications);
      setInAppNotifications(settings.inAppNotifications);
    }
  }, [settings]);

  const profileMutation = useMutation({
    mutationFn: () => usersApi.updateMe({ fullName }),
    onSuccess: (res) => {
      updateUser(res.data.data);
      notifications.show({ title: 'Saved', message: 'Profile updated.', color: 'teal' });
    },
  });

  const passwordMutation = useMutation({
    mutationFn: () => usersApi.changePassword({ currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      notifications.show({ title: 'Saved', message: 'Password changed.', color: 'teal' });
    },
  });

  const settingsMutation = useMutation({
    mutationFn: () =>
      usersApi.updateSettings({
        timezone,
        emailNotifications,
        inAppNotifications,
        theme: colorScheme.toUpperCase() as 'DARK' | 'LIGHT' | 'SYSTEM',
      }),
    onSuccess: () => {
      notifications.show({ title: 'Saved', message: 'Preferences updated.', color: 'teal' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => usersApi.deleteAccount(),
    onSuccess: () => {
      clearSession();
      navigate('/login');
    },
  });

  return (
    <Container size="lg" py="xs">
      <Stack gap="lg">
        <Title order={2}>Settings</Title>

        <SimpleGrid cols={{ base: 1, md: 2 }} spacing="md">
          <GlassCard>
            <Title order={4} mb="md">
              Profile
            </Title>
            <Stack gap="sm">
              <TextInput label="Email" value={user?.email || ''} disabled />
              <TextInput label="Full Name" value={fullName} onChange={(e) => setFullName(e.currentTarget.value)} />
              <Button loading={profileMutation.isPending} onClick={() => profileMutation.mutate()}>
                Update Profile
              </Button>
            </Stack>
          </GlassCard>

          <GlassCard>
            <Title order={4} mb="md">
              Preferences & Theme
            </Title>
            <Stack gap="sm">
              <Select
                label="Theme"
                value={colorScheme}
                onChange={(val) => {
                  if (val) {
                    const pref = val as ThemePreference;
                    setColorScheme(pref);
                    setMantineScheme(pref);
                  }
                }}
                data={[
                  { value: 'dark', label: 'Dark Mode' },
                  { value: 'light', label: 'Light Mode' },
                  { value: 'auto', label: 'System Preference' },
                ]}
              />
              <TextInput label="Timezone (IANA)" value={timezone} onChange={(e) => setTimezone(e.currentTarget.value)} />
              <Switch
                label="In-app notifications"
                checked={inAppNotifications}
                onChange={(e) => setInAppNotifications(e.currentTarget.checked)}
              />
              <Switch
                label="Email notifications"
                checked={emailNotifications}
                onChange={(e) => setEmailNotifications(e.currentTarget.checked)}
              />
              <Button loading={settingsMutation.isPending} onClick={() => settingsMutation.mutate()}>
                Save Preferences
              </Button>
            </Stack>
          </GlassCard>

          <GlassCard>
            <Title order={4} mb="md">
              Change Password
            </Title>
            <Stack gap="sm">
              <PasswordInput
                label="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.currentTarget.value)}
              />
              <PasswordInput
                label="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.currentTarget.value)}
              />
              <Button loading={passwordMutation.isPending} onClick={() => passwordMutation.mutate()}>
                Update Password
              </Button>
            </Stack>
          </GlassCard>

          <GlassCard>
            <Title order={4} mb="xs" c="red.4">
              Account Management
            </Title>
            <Text size="sm" c="dimmed" mb="md">
              Deactivating your account revokes all active sessions and archives your data.
            </Text>
            <Button color="red" variant="light" onClick={() => setDeleteModal(true)}>
              Deactivate Account
            </Button>
          </GlassCard>
        </SimpleGrid>

        <ConfirmationModal
          opened={deleteModal}
          onClose={() => setDeleteModal(false)}
          onConfirm={() => deleteMutation.mutate()}
          title="Deactivate Account"
          message="Are you sure you want to deactivate your HabitFlow account?"
          confirmLabel="Deactivate"
          loading={deleteMutation.isPending}
        />
      </Stack>
    </Container>
  );
}
