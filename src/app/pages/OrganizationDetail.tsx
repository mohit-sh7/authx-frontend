import { useState } from 'react';
import { ArrowLeft, Copy, Trash2, UserPlus } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { readOrganizationFields, useOrganizations, type OrgRole } from '../lib/organization-state';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Link } from '../lib/router';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/ui/alert-dialog';

export function OrganizationDetailPage({ params }: { params: { id: string } }) {
  const { organizations, update } = useOrganizations();
  const organization = organizations.find(o => o.id === params.id);
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [lastInviteUrl, setLastInviteUrl] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  if (!organization) {
    return (
      <div className="mx-auto max-w-7xl space-y-3 p-5 sm:p-8">
        <h1 className="font-display text-2xl font-bold">Organization not found</h1>
        <p className="text-sm text-muted-foreground">This organization isn’t available in the current demo session.</p>
        <Button asChild variant="outline" className="min-h-11"><Link to="/organizations">Back to organizations</Link></Button>
      </div>
    );
  }

  const handleInviteMember = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setInviteError('');
    const formData = new FormData(e.currentTarget);
    const email = String(formData.get('email') ?? '').trim().toLowerCase();
    const role: OrgRole = formData.get('role') === 'admin' ? 'admin' : 'member';

    if (organization.members.some((member) => member.email.toLowerCase() === email)) {
      setInviteError('This email already belongs to this organization.');
      return;
    }

    try {
      const res = await apiRequest<{ inviteUrl: string; emailSent: boolean }>(
        `/v1/orgs/${organization.id}/invite`,
        {
          method: 'POST',
          body: JSON.stringify({ email, role }),
        }
      );
      setLastInviteUrl(res.inviteUrl);
      setIsInviteOpen(false);
      toast.success(
        res.emailSent
          ? `Invitation email sent to ${email}`
          : 'Invitation link created! Copy and share the joining link below.'
      );
    } catch (err: any) {
      setInviteError(err?.message || 'Failed to send invitation.');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    try {
      await apiRequest(`/v1/orgs/${organization.id}/members/${memberId}`, { method: 'DELETE' });
      update(params.id, (current) => ({
        ...current,
        members: current.members.filter((member) => member.id !== memberId || member.role === 'owner'),
      }));
      toast.success('Member removed from organization');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to remove member');
    }
  };

  const handleChangeRole = async (memberId: string, newRole: string) => {
    if (newRole !== 'admin' && newRole !== 'member') return;
    try {
      await apiRequest(`/v1/orgs/${organization.id}/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      update(params.id, (current) => ({
        ...current,
        members: current.members.map((member) =>
          member.id === memberId && member.role !== 'owner' ? { ...member, role: newRole } : member
        ),
      }));
      toast.success('Member role updated');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update member role');
    }
  };

  const handleSaveSettings = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { name, slug, error } = readOrganizationFields(event.currentTarget, organizations, params.id);
    setSettingsError(error);
    if (error) return;
    update(params.id, (current) => ({ ...current, name, slug }));
    toast.success('Organization settings saved for this demo session.');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <header className="mb-5 border-b pb-5">
          <Link to="/organizations" className="mb-2 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-signal hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Organizations
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="wrap-anywhere font-display text-2xl font-bold tracking-tight sm:text-3xl">{organization.name}</h1>
              <p className="mt-2 wrap-anywhere font-mono text-sm text-muted-foreground">/{organization.slug}</p>
            </div>
            <Badge
              variant="outline"
              className="bg-signal-soft text-signal"
            >
              Your role: {organization.role}
            </Badge>
          </div>
        </header>

        <Tabs defaultValue="members" className="space-y-6">
          <TabsList aria-label="Organization sections" className="h-auto max-w-full flex-wrap border bg-card">
            <TabsTrigger value="members" className="min-h-11">Members</TabsTrigger>
            <TabsTrigger value="api-keys" className="min-h-11">API keys</TabsTrigger>
            <TabsTrigger value="settings" className="min-h-11">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="members">
            <Card className="rounded-lg p-4 shadow-none sm:p-5">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-bold">Members</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {organization.members.length} {organization.members.length === 1 ? 'member' : 'members'} in this organization.
                  </p>
                </div>

                <Dialog open={isInviteOpen} onOpenChange={(open) => { setInviteError(''); setIsInviteOpen(open); }}>
                  <DialogTrigger asChild>
                    <Button className="min-h-11 bg-brand-action text-brand-action-ink hover:bg-brand-action/90">
                      <UserPlus aria-hidden="true" />
                      Invite member
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="[&>button:last-child]:grid [&>button:last-child]:size-11 [&>button:last-child]:place-items-center">
                    <DialogHeader>
                      <DialogTitle className="pr-10">Invite member</DialogTitle>
                      <DialogDescription>Send an invitation email with a joining link. When the user signs in, their account will automatically join this organization.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleInviteMember} className="space-y-4 mt-4">
                      <div>
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          placeholder="colleague@example.com"
                          required
                          className="mt-2 h-11"
                        />
                      </div>
                      <div>
                        <Label htmlFor="role">Role</Label>
                        <Select name="role" defaultValue="member">
                          <SelectTrigger id="role" className="mt-2 min-h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="member">Member</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {inviteError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{inviteError}</p>}
                      <div className="flex flex-wrap justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" className="min-h-11" onClick={() => setIsInviteOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" className="min-h-11 bg-brand-action text-brand-action-ink hover:bg-brand-action/90">
                          Add member
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              {lastInviteUrl && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-emerald-400">Invitation Joining Link Ready</p>
                    <p className="truncate font-mono text-xs text-muted-foreground">{lastInviteUrl}</p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(lastInviteUrl);
                      toast.success('Joining link copied');
                    }}
                  >
                    <Copy className="mr-1.5 size-3.5" />
                    Copy link
                  </Button>
                </div>
              )}

              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="hidden sm:table-cell">Joined</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {organization.members.map((member) => {
                    const locked = member.role === 'owner';
                    return (
                    <TableRow key={member.id}>
                      <TableCell className="whitespace-normal wrap-anywhere font-medium">{member.email}</TableCell>
                      <TableCell>
                        {locked ? <Badge variant="outline" className="capitalize">{member.role}</Badge> : <Select
                          value={member.role}
                          onValueChange={(value) => handleChangeRole(member.id, value)}
                        >
                          <SelectTrigger aria-label={`Role for ${member.email}`} className="min-h-11">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="member">Member</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                          </SelectContent>
                        </Select>}
                      </TableCell>
                      <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                        {new Date(member.joinedAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        {!locked && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                aria-label={`Remove ${member.email}`}
                                className="size-11"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Remove Member</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to remove this member from the organization?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleRemoveMember(member.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Remove
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </TableCell>
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="api-keys">
            <Card className="rounded-lg p-4 shadow-none sm:p-5">
              <h2 className="font-display text-lg font-bold">Organization API keys</h2>
              <p className="text-sm text-muted-foreground">
                Sample service tokens assigned to this organization.
              </p>
              <div className="space-y-4">
                {organization.apiKeys.map((key) => (
                  <div
                    key={key.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                  >
                    <div>
                      <p className="font-medium">{key.name}</p>
                      <code className="wrap-anywhere text-sm text-muted-foreground">{key.prefix}…</code>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {key.scopes.map((scope) => (
                        <Badge key={scope} variant="secondary" className="text-xs">
                          {scope}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
                {!organization.apiKeys.length && <p className="rounded-md border bg-background p-4 text-sm text-muted-foreground">No demo API keys assigned.</p>}
              </div>
              <div className="mt-6">
                <Button asChild variant="outline" className="min-h-11"><Link to="/api-keys">Open workspace API keys</Link></Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card className="rounded-lg p-4 shadow-none sm:p-5">
              <h2 className="font-display text-lg font-bold">Organization settings</h2>
              <p className="text-sm text-muted-foreground">Settings changes reset when you refresh this demo.</p>
              <form onSubmit={handleSaveSettings} className="max-w-md space-y-4">
                <div>
                  <Label htmlFor="org-name">Organization Name</Label>
                  <Input
                    id="org-name"
                    name="name"
                    required
                    maxLength={80}
                    defaultValue={organization.name}
                    className="mt-2 h-11"
                  />
                </div>
                <div>
                  <Label htmlFor="org-slug">Slug</Label>
                  <Input
                    id="org-slug"
                    name="slug"
                    required
                    maxLength={64}
                    defaultValue={organization.slug}
                    className="mt-2 h-11"
                  />
                </div>
                {settingsError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{settingsError}</p>}
                <Button type="submit" className="min-h-11 bg-brand-action text-brand-action-ink hover:bg-brand-action/90">
                  Save changes
                </Button>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
    </div>
  );
}
