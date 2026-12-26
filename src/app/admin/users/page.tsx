import type { Metadata } from "next";
import { DashboardHeader } from "@/components/dashboard/dashboard-shell";
import { roleNames } from "@/components/dashboard/menus";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireRole } from "@/server/auth";
import { listUsers } from "@/server/users";
import { InviteStaff } from "./invite";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  const me = await requireRole("admin");
  const users = await listUsers();
  return (
    <>
      <DashboardHeader title="Users" sub="Who can sign in, and what they can do" />
      <Card>
        <CardHeader>
          <CardTitle>Newest first</CardTitle>
          <InviteStaff />
        </CardHeader>
        <Table label="Users">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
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
                  {user.emailVerified ? <Badge tone="ok">Active</Badge> : <Badge tone="wait">{user.role === "patient" ? "Email not confirmed" : "Invited"}</Badge>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </>
  );
}
