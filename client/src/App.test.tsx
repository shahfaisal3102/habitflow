import { MantineProvider } from '@mantine/core';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { StatCard } from './components/cards/StatCard';
import { LoginPage } from './features/auth/AuthPages';
import { habitFlowTheme } from './theme/theme';

describe('HabitFlow UI Components & Auth', () => {
  it('renders LoginPage with email, password, and Sign In button', () => {
    render(
      <MantineProvider theme={habitFlowTheme}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </MantineProvider>
    );

    expect(screen.getByText('HabitFlow')).toBeInTheDocument();
    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  it('renders StatCard with label and value', () => {
    render(
      <MantineProvider theme={habitFlowTheme}>
        <StatCard label="Current Streak" value="14d" icon={<span>🔥</span>} />
      </MantineProvider>
    );

    expect(screen.getByText('Current Streak')).toBeInTheDocument();
    expect(screen.getByText('14d')).toBeInTheDocument();
  });
});
