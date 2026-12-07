import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { createInitialState, getState, replaceState } from './data/store';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </MemoryRouter>,
  );

beforeEach(() => {
  replaceState({ ...createInitialState(), lang: 'en' });
  window.scrollTo = () => {};
});

describe('entry flow UI', () => {
  it('switches the welcome screen to Kannada and sets <html lang>', async () => {
    renderAt('/');
    expect(screen.getByRole('heading', { name: /Find farm work/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Kannada$/ }));
    expect(screen.getByRole('heading', { name: /ಕೃಷಿ ಕೆಲಸ ಹುಡುಕಿ/ })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('kn');
  });

  it('validates account entry, then verifies the OTP and reaches role selection', async () => {
    renderAt('/account/create');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByLabelText('Full Name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText(/valid 10-digit mobile number/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Full Name'), 'Ravi Kumar');
    await userEvent.type(screen.getByLabelText('Mobile Number'), '9876543210');
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }));

    const code = getState().otp!.code;
    expect(screen.getByText(new RegExp(`Use code ${code}`))).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Verification code'), '000000');
    await userEvent.click(screen.getByRole('button', { name: 'Verify & Continue' }));
    expect(screen.getByText(/4 attempts left/)).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Verification code'));
    await userEvent.type(screen.getByLabelText('Verification code'), code);
    await userEvent.click(screen.getByRole('button', { name: 'Verify & Continue' }));
    expect(screen.getByRole('heading', { name: 'Choose your role' })).toBeInTheDocument();
    const farmer = screen.getByRole('button', { name: 'Farmer' });
    await userEvent.click(farmer);
    expect(farmer).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Continue as Farmer/ })).toBeEnabled();
  });
});
