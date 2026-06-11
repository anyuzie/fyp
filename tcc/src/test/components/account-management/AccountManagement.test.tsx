import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AccountManagement } from '@/src/components/features/AccountManagement';
import { getSchools } from '@/src/lib/api/schools';

jest.mock('@/src/lib/api/schools', () => ({
  getSchools: jest.fn(),
}));

jest.mock('@/src/components/shared/UniversalFilter', () => ({
  UniversalFilter: () => <div>Universal Filter</div>,
}));

type MockFetchResponse = {
  ok: boolean;
  status?: number;
  json?: () => Promise<unknown>;
  text?: () => Promise<string>;
};

describe('AccountManagement', () => {
  const fetchMock = jest.fn<Promise<MockFetchResponse>, [RequestInfo | URL, RequestInit?]>();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
    (getSchools as jest.Mock).mockReset();
    (getSchools as jest.Mock).mockResolvedValue([
      {
        school_id: 101,
        school_name: 'GREEN PRIMARY SCHOOL',
      },
      {
        school_id: 202,
        school_name: 'ECO SECONDARY SCHOOL',
      },
    ]);
  });

  it('loads accounts and maps parent child schools into readable tags', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          user_id: 1,
          first_name: 'Alicia',
          email: 'alicia@example.com',
          role: 'parent',
          is_active: true,
          child_details: [
            { name: 'Kid 1', school: 101 },
            { name: 'Kid 2', school: 202 },
          ],
        },
        {
          user_id: 2,
          first_name: 'Marcus',
          email: 'marcus@example.com',
          role: 'admin',
          is_active: false,
        },
      ],
    });

    render(<AccountManagement />);

    expect(await screen.findByText('Alicia')).toBeInTheDocument();
    expect(screen.getByText('Green Primary School')).toBeInTheDocument();
    expect(screen.getByText('Eco Secondary School')).toBeInTheDocument();
    expect(screen.getByText('TCC')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/bff/users');
  });

  it('edits an account and submits the updated payload', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            user_id: 3,
            first_name: 'Nadia',
            email: 'nadia@example.com',
            role: 'parent',
            is_active: true,
            groupIds: ['group-1'],
            child_details: [{ name: 'Kid 1', school: 101 }],
          },
        ],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            user_id: 3,
            first_name: 'Nadia Updated',
            email: 'nadia.updated@example.com',
            role: 'parent',
            is_active: true,
            groupIds: ['group-1'],
            child_details: [{ name: 'Kid 1', school: 101 }],
          },
        ],
      });

    render(<AccountManagement />);

    expect(await screen.findByText('Nadia')).toBeInTheDocument();

    const nadiaRow = screen.getByText('Nadia').closest('tr');
    expect(nadiaRow).not.toBeNull();
    fireEvent.click(within(nadiaRow as HTMLElement).getByRole('button', { name: '' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

    const dialog = await screen.findByRole('dialog');
    const nameInput = within(dialog).getByDisplayValue('Nadia');
    const emailInput = within(dialog).getByDisplayValue('nadia@example.com');

    fireEvent.change(nameInput, { target: { value: 'Nadia Updated' } });
    fireEvent.change(emailInput, { target: { value: 'nadia.updated@example.com' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/bff/users/3', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: 'Nadia Updated',
          email: 'nadia.updated@example.com',
          tag: 'Green Primary School',
          is_active: true,
          groupIds: ['group-1'],
        }),
      });
    });
  });

  it('deactivates an active account through the action menu', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            user_id: 4,
            first_name: 'Jon',
            email: 'jon@example.com',
            role: 'parent',
            is_active: true,
            groupIds: ['group-1', 'group-2'],
            child_details: [{ name: 'Kid 1', school: 101 }],
          },
        ],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            user_id: 4,
            first_name: 'Jon',
            email: 'jon@example.com',
            role: 'parent',
            is_active: false,
            groupIds: ['group-1', 'group-2'],
            child_details: [{ name: 'Kid 1', school: 101 }],
          },
        ],
      });

    render(<AccountManagement />);

    expect(await screen.findByText('Jon')).toBeInTheDocument();

    const jonRow = screen.getByText('Jon').closest('tr');
    expect(jonRow).not.toBeNull();
    fireEvent.click(within(jonRow as HTMLElement).getByRole('button', { name: '' }));
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Deactivate' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Confirm Deactivation/i)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Deactivate' }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith('/bff/users/4/deactivate', {
        method: 'PATCH',
      });
    });
  });
});
