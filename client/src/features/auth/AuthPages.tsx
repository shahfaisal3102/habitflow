import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Anchor,
  Button,
  Center,
  Container,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { IconFlame } from '@tabler/icons-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { GlassCard } from '@/components/common/GlassCard';
import { authApi } from '@/services/endpoints';
import { useAuthStore } from '@/store/useAuthStore';

const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

const forgotSchema = z.object({
  email: z.string().email('Valid email is required'),
});

const resetSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Minimum 8 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
});

function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <Center mih="100vh" p="md">
      <Container size={440} w="100%">
        <GlassCard p="xl">
          <Stack gap="md">
            <Group gap="xs" justify="center">
              <ThemeIcon
                size={40}
                radius="md"
                variant="gradient"
                gradient={{ from: 'indigoViolet.5', to: 'cyanAccent.5', deg: 135 }}
              >
                <IconFlame size={22} />
              </ThemeIcon>
              <Title order={2}>HabitFlow</Title>
            </Group>
            <Stack gap={2} ta="center">
              <Title order={3}>{title}</Title>
              <Text size="sm" c="dimmed">
                {subtitle}
              </Text>
            </Stack>
            {children}
          </Stack>
        </GlassCard>
      </Container>
    </Center>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof loginSchema>>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setLoading(true);
    try {
      const res = await authApi.login(values);
      const { user, accessToken, refreshToken } = res.data.data;
      setSession(user, accessToken, refreshToken);
      notifications.show({ title: 'Welcome back', message: `Signed in as ${user.fullName}`, color: 'teal' });
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid email or password';
      notifications.show({ title: 'Sign in failed', message: msg, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to track your habits and streaks">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="sm">
          <TextInput label="Email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <PasswordInput label="Password" placeholder="Your password" {...register('password')} error={errors.password?.message} />
          <Group justify="flex-end">
            <Anchor component={Link} to="/forgot-password" size="xs">
              Forgot password?
            </Anchor>
          </Group>
          <Button type="submit" fullWidth loading={loading}>
            Sign In
          </Button>
          <Text size="sm" ta="center" c="dimmed">
            Don&apos;t have an account?{' '}
            <Anchor component={Link} to="/register" fw={600}>
              Create account
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof registerSchema>>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setLoading(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      const res = await authApi.register({ ...values, timezone });
      const { user, accessToken, refreshToken } = res.data.data;
      setSession(user, accessToken, refreshToken);
      notifications.show({ title: 'Account created', message: 'Welcome to HabitFlow!', color: 'teal' });
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Registration failed';
      notifications.show({ title: 'Registration failed', message: msg, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Start building lasting habits today">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="sm">
          <TextInput label="Full Name" placeholder="Alex Rivera" {...register('fullName')} error={errors.fullName?.message} />
          <TextInput label="Email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <PasswordInput
            label="Password"
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            {...register('password')}
            error={errors.password?.message}
          />
          <Button type="submit" fullWidth loading={loading} mt="xs">
            Create Account
          </Button>
          <Text size="sm" ta="center" c="dimmed">
            Already have an account?{' '}
            <Anchor component={Link} to="/login" fw={600}>
              Sign in
            </Anchor>
          </Text>
        </Stack>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof forgotSchema>>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = async (values: z.infer<typeof forgotSchema>) => {
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(values.email);
      if (res.data.data.resetToken) {
        setResetToken(res.data.data.resetToken);
      }
      notifications.show({ title: 'Request sent', message: res.data.message, color: 'cyan' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot password" subtitle="Enter your email to generate a reset token">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="sm">
          <TextInput label="Email" placeholder="you@example.com" {...register('email')} error={errors.email?.message} />
          <Button type="submit" fullWidth loading={loading}>
            Send Reset Link
          </Button>
          {resetToken && (
            <Text size="xs" c="cyan.4">
              Dev Reset Token: <code>{resetToken}</code>
            </Text>
          )}
          <Group justify="space-between">
            <Anchor component={Link} to="/login" size="xs">
              Back to login
            </Anchor>
            <Anchor component={Link} to="/reset-password" size="xs">
              Have a token? Reset now
            </Anchor>
          </Group>
        </Stack>
      </form>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) });

  const onSubmit = async (values: z.infer<typeof resetSchema>) => {
    setLoading(true);
    try {
      await authApi.resetPassword(values);
      notifications.show({ title: 'Password updated', message: 'You can now sign in.', color: 'teal' });
      navigate('/login');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Reset failed';
      notifications.show({ title: 'Reset failed', message: msg, color: 'red' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset password" subtitle="Choose a strong new password">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="sm">
          <TextInput label="Reset Token" {...register('token')} error={errors.token?.message} />
          <PasswordInput label="New Password" {...register('password')} error={errors.password?.message} />
          <Button type="submit" fullWidth loading={loading}>
            Update Password
          </Button>
        </Stack>
      </form>
    </AuthShell>
  );
}
