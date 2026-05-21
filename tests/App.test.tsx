import { render, screen } from '@testing-library/react';
import App from '../App';
import { AppProvider } from '../context/AppContext';

describe('Garlique demo homepage', () => {
  it('renders the hero headline and primary CTA', () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>,
    );

    expect(screen.getByRole('heading', { name: /черное золото/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /заказать сейчас/i })).toBeInTheDocument();
    expect(screen.getByAltText(/черный чеснок garlique/i)).toBeInTheDocument();
  });
});
