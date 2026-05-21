import { renderHook } from '@testing-library/react';
import { AppProvider } from '../context/AppContext';
import { useApp } from '../context/useApp';

describe('useApp', () => {
  it('throws outside provider', () => {
    expect(() => renderHook(() => useApp())).toThrow(/useApp must be used within an AppProvider/i);
  });

  it('exposes mock products inside provider', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <AppProvider>{children}</AppProvider>
    );

    const { result } = renderHook(() => useApp(), { wrapper });

    expect(result.current.products.length).toBeGreaterThan(0);
    expect(result.current.products[0].image).toBeTruthy();
  });
});
