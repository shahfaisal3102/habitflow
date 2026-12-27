import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('HabitFlow App Routing & Auth', () => {
  it('renders login screen when unauthenticated', () => {
    render(<App />);
    expect(screen.getByText('HabitFlow')).toBeInTheDocument();
    expect(screen.getByText('Welcome back')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });
});
