import { ActionIcon, Menu, Tooltip, useMantineColorScheme } from '@mantine/core';
import { IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-react';
import { ThemePreference, useThemeStore } from '@/store/useThemeStore';

export function ThemeToggle() {
  const { setColorScheme: setMantineScheme } = useMantineColorScheme();
  const { colorScheme, setColorScheme } = useThemeStore();

  const handleSelect = (scheme: ThemePreference) => {
    setColorScheme(scheme);
    setMantineScheme(scheme);
  };

  const CurrentIcon =
    colorScheme === 'light' ? IconSun : colorScheme === 'dark' ? IconMoon : IconDeviceDesktop;

  return (
    <Menu shadow="md" width={160} position="bottom-end">
      <Menu.Target>
        <Tooltip label="Switch theme" withArrow>
          <ActionIcon
            variant="subtle"
            size="lg"
            radius="md"
            aria-label="Toggle color scheme"
            color="indigoViolet"
          >
            <CurrentIcon size={18} stroke={1.8} />
          </ActionIcon>
        </Tooltip>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Appearance</Menu.Label>
        <Menu.Item
          leftSection={<IconSun size={16} />}
          onClick={() => handleSelect('light')}
          fw={colorScheme === 'light' ? 600 : 400}
        >
          Light
        </Menu.Item>
        <Menu.Item
          leftSection={<IconMoon size={16} />}
          onClick={() => handleSelect('dark')}
          fw={colorScheme === 'dark' ? 600 : 400}
        >
          Dark
        </Menu.Item>
        <Menu.Item
          leftSection={<IconDeviceDesktop size={16} />}
          onClick={() => handleSelect('auto')}
          fw={colorScheme === 'auto' ? 600 : 400}
        >
          System
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
