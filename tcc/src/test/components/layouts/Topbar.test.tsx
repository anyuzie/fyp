import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Topbar } from '@/src/components/layouts/Topbar';
import { logout } from '@/src/lib/api/auth';

const pushMock = jest.fn();
const refreshMock = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    refresh: refreshMock,
  }),
}));

jest.mock('@/src/hooks/useCurrentUser', () => ({
  useCurrentUser: jest.fn(),
}));

jest.mock('@/src/lib/api/auth', () => ({
  logout: jest.fn(),
}));

jest.mock('@/src/components/layouts/NotificationBell', () => ({
  NotificationBell: () => <div>Notification Bell</div>,
}));

jest.mock('@/src/components/ui/StyledDialog', () => ({
  StyledDialog: ({
    open,
    title,
    children,
    actions,
  }: {
    open: boolean;
    title: string;
    children: React.ReactNode;
    actions: React.ReactNode;
  }) =>
    open ? (
      <div role="dialog">
        <h2>{title}</h2>
        <div>{children}</div>
        <div>{actions}</div>
      </div>
    ) : null,
}));

describe('Topbar', () => {
  const { useCurrentUser } = jest.requireMock('@/src/hooks/useCurrentUser') as {
    useCurrentUser: jest.Mock;
  };

  beforeEach(() => {
    pushMock.mockReset();
    refreshMock.mockReset();
    (logout as jest.Mock).mockReset();
  });

  it('renders nothing while auth state is loading', () => {
    useCurrentUser.mockReturnValue({ user: null, loading: true });

    const { container } = render(<Topbar />);

    expect(container).toBeEmptyDOMElement();
  });

  it('shows the notification bell for admins and navigates to profile from the menu', async () => {
    useCurrentUser.mockReturnValue({
      user: { firstname: 'Alicia', lastname: 'Tan', role: 'admin' },
      loading: false,
    });

    render(<Topbar />);

    expect(screen.getByText('Notification Bell')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Account' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Profile' }));

    expect(pushMock).toHaveBeenCalledWith('/profile');
  });

  it('logs out and redirects to login after confirmation', async () => {
    useCurrentUser.mockReturnValue({
      user: { firstname: 'Alicia', lastname: 'Tan', role: 'parent' },
      loading: false,
    });
    (logout as jest.Mock).mockResolvedValue(undefined);

    render(<Topbar />);

    fireEvent.click(screen.getByRole('button', { name: 'Account' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Log out' }));
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => {
      expect(logout).toHaveBeenCalled();
    });

    expect(pushMock).toHaveBeenCalledWith('/login');
    expect(refreshMock).toHaveBeenCalled();
  });
});
