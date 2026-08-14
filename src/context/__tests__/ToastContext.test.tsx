import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ToastProvider, useToast } from '../ToastContext';

const TestComponent: React.FC = () => {
  const { toastEkle } = useToast();

  return (
    <div>
      <button onClick={() => toastEkle('Başarılı işlem!', 'success')}>Success Toast</button>
      <button onClick={() => toastEkle('Hata oluştu!', 'error')}>Error Toast</button>
      <button onClick={() => toastEkle('Bilgilendirme', 'info')}>Info Toast</button>
    </div>
  );
};

describe('ToastContext & ToastProvider', () => {
  it('ToastProvider olmadan useToast çağrılırsa hata fırlatmalı', () => {
    // Console error'u sessize al
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TestComponent />)).toThrow('useToast, ToastProvider içerisinde kullanılmalıdır.');
    consoleError.mockRestore();
  });

  it('toastEkle çağrıldığında toast mesajı ekranda görünmeli', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    const btnSuccess = screen.getByText('Success Toast');
    fireEvent.click(btnSuccess);

    expect(screen.getByText('Başarılı işlem!')).toBeInTheDocument();
  });

  it('Farklı tipte toast mesajları görüntülenebilmeli ve silme butonuna basılınca silinmeli', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText('Error Toast'));
    expect(screen.getByText('Hata oluştu!')).toBeInTheDocument();

    const closeButtons = screen.getAllByRole('button');
    // En az bir toast ve 3 trigger butonu var
    const lastButton = closeButtons[closeButtons.length - 1];
    fireEvent.click(lastButton);

    expect(screen.queryByText('Hata oluştu!')).not.toBeInTheDocument();
  });
});
