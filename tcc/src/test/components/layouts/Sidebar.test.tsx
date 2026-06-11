import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Sidebar } from '@/src/components/layouts/sidebar';

const pushMock = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
  }),
  usePathname: jest.fn(),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props: React.ImgHTMLAttributes<HTMLImageElement>) =>
    React.createElement('img', { ...props, alt: props.alt }),
}));

jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    ...actual,
    useMediaQuery: jest.fn(),
  };
});

jest.mock('@/src/hooks/useCurrentUser', () => ({
  useCurrentUser: jest.fn(),
}));

describe('Sidebar', () => {
  const { usePathname } = jest.requireMock('next/navigation') as { usePathname: jest.Mock };
  const { useMediaQuery } = jest.requireMock('@mui/material') as { useMediaQuery: jest.Mock };
  const { useCurrentUser } = jest.requireMock('@/src/hooks/useCurrentUser') as {
    useCurrentUser: jest.Mock;
  };

  beforeEach(() => {
    pushMock.mockReset();
    usePathname.mockReset();
    useMediaQuery.mockReset();
    useCurrentUser.mockReset();
    useMediaQuery.mockReturnValue(false);
  });

  it('renders admin navigation items', () => {
    usePathname.mockReturnValue('/admin/dashboard');
    useCurrentUser.mockReturnValue({
      user: { role: 'admin' },
      loading: false,
    });

    render(<Sidebar />);

    expect(screen.getByText('Survey List')).toBeInTheDocument();
    expect(screen.getByText('Account Management')).toBeInTheDocument();
  });

  it('renders parent navigation items', () => {
    usePathname.mockReturnValue('/parent/surveys');
    useCurrentUser.mockReturnValue({
      user: { role: 'parent' },
      loading: false,
    });

    render(<Sidebar />);

    expect(screen.getByText('Survey Inbox')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });

  it('redirects unauthenticated users to login', async () => {
    usePathname.mockReturnValue('/admin/dashboard');
    useCurrentUser.mockReturnValue({
      user: null,
      loading: false,
    });

    render(<Sidebar />);

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/login');
    });
  });

  it('navigates when an item is clicked', () => {
    usePathname.mockReturnValue('/admin/dashboard');
    useCurrentUser.mockReturnValue({
      user: { role: 'admin' },
      loading: false,
    });

    render(<Sidebar />);

    fireEvent.click(screen.getByText('Survey List'));

    expect(pushMock).toHaveBeenCalledWith('/admin/survey-toolkit/surveys');
  });
});
