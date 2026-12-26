import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { roleNames } from "@/components/dashboard/menus";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Act, Ask } from "@/components/visits";
import { requireRole } from "@/server/auth";
import { blockNow, setBlocked } from "../actions";
import { listUsers } from "@/server/users";
import { InviteStaff } from "./invite";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  const me = await requireRole("admin");
  const q = String((await searchParams).q ?? "").slice(0, 60);
  const users = await listUsers(q);
  return (
    <>
      <DashboardHeader title="Users" sub="Who can sign in, and what they can do" />
      <Card>
        <CardHeader>
          <CardTitle>Newest first</CardTitle>
          <InviteStaff />
        </CardHeader>
        <form role="search" className="flex max-w-[460px] gap-2 px-[18px] pb-3">
          <Input type="search" name="q" defaultValue={q} aria-label="Email" placeholder="Find by email" />
          <Button type="submit" variant="outline" size="lg">Find</Button>
        </form>
        <Table label="Users">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <b className="font-semibold">{user.name}</b>
                  {user.id === me.id && <span className="text-muted-foreground"> (you)</span>}
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{roleNames[user.role]}</TableCell>
                <TableCell>
                  {user.blocked ? <Badge tone="off">Blocked</Badge> : user.emailVerified ? <Badge tone="ok">Active</Badge> : <Badge tone="wait">{user.role === "patient" ? "Email not confirmed" : "Invited"}</Badge>}
                </TableCell>
                <TableCell>
                  {user.id !== me.id && (user.blocked ? (
                    <Act action={setBlocked} id={user.id} variant="outline" aria-label={`Unblock ${user.name}`}>Unblock</Act>
                  ) : (
                    <Ask action={blockNow} id={user.id} label="Block" about={user.name}
                      title={`Block ${user.name}?`} description="They are signed out everywhere and can’t sign in until you unblock them." confirm="Block" />
                  ))}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
