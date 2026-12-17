import { Plus } from 'lucide-react';
import React, { useState } from 'react';
import { Button } from '../../components/common/Button';
import { Dialog } from '../../components/common/Dialog';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PageHeader } from '../../components/layout/PageHeader';
import type { useUsersScreen } from '../../hooks/useStudioScreens';
import type { TeamUser } from '../../types';

export const UsersScreen: React.FC<ReturnType<typeof useUsersScreen>> = ({
  users,
  inviteUser,
  updateUserRole,
}) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamUser['role']>('Senior Designer');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    inviteUser(name.trim(), email.trim(), role);
    setName('');
    setEmail('');
    setOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Team & Access"
        description="Manage designers, Gujarati content editors, and template reviewers."
        actions={
          <Button variant="primary" leftIcon={<Plus className="w-4 h-4" />} onClick={() => setOpen(true)}>
            Invite Member
          </Button>
        }
      />

      <div className="bg-white border border-[#E8E5E0] rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E8E5E0] bg-[#FAF9F7] text-[11px] font-semibold uppercase tracking-wider text-[#777481]">
              <th className="py-2.5 px-4">Member</th>
              <th className="py-2.5 px-3">Role</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Templates</th>
              <th className="py-2.5 px-4">Last Active</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE8] text-[12.5px]">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-[#FAF9F7]">
                <td className="py-3 px-4">
                  <div className="font-medium text-[#252333]">{user.name}</div>
                  <div className="text-[11px] text-[#777481]">{user.email}</div>
                </td>
                <td className="py-3 px-3">
                  <select
                    aria-label={`Role for ${user.name}`}
                    value={user.role}
                    onChange={(e) => updateUserRole(user.id, e.target.value as TeamUser['role'])}
                    className="h-7 px-2 border border-[#E8E5E0] rounded text-xs bg-white"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Senior Designer">Senior Designer</option>
                    <option value="Content Editor">Content Editor</option>
                    <option value="Reviewer">Reviewer</option>
                  </select>
                </td>
                <td className="py-3 px-3">
                  <StatusBadge
                    label={user.status}
                    tone={user.status === 'Active' ? 'success' : 'warning'}
                    dot
                  />
                </td>
                <td className="py-3 px-3 tabular-nums text-[#575461]">{user.templatesCreated}</td>
                <td className="py-3 px-4 text-xs text-[#777481]">{user.lastActive}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} title="Invite Studio Member">
        <form onSubmit={handleInvite} className="space-y-3 text-xs">
          <div>
            <label className="block font-medium text-[#252333] mb-1">Full Name</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Work Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-9 px-3 border border-[#E8E5E0] rounded-md"
            />
          </div>
          <div>
            <label className="block font-medium text-[#252333] mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as TeamUser['role'])}
              className="w-full h-9 px-2.5 border border-[#E8E5E0] rounded-md bg-white"
            >
              <option value="Senior Designer">Senior Designer</option>
              <option value="Content Editor">Content Editor</option>
              <option value="Reviewer">Reviewer</option>
              <option value="Super Admin">Super Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Send Invite
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};
