"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogActions, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field, Input, Select, Switch, Textarea, Tick } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const visits = [
  ["07", "Hasina Parvin", "11:20 am", "wait", "Payment pending", "Tk 1,200"],
  ["08", "Mizan Rahman", "11:40 am", "solid", "With doctor", "Tk 900"],
  ["09", "Rehana Begum", "12:00 pm", "info", "Booked", "Tk 900"],
  ["10", "Tanvir Alam", "12:20 pm", "off", "Didn’t come", "Tk 1,000"],
] as const;

/** Every part we have so far, with sample words. */
export function Parts() {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle>Buttons</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2.5">
          <Button>Hold this time</Button>
          <Button variant="sky">Book a visit</Button>
          <Button variant="outline">See the profile</Button>
          <Button variant="danger">Cancel visit</Button>
          <Button busy>Saving</Button>
          <Button disabled>Fully booked</Button>
          <Button size="md">Medium</Button>
          <Button size="sm" variant="outline">Check in</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Dialog and badges</CardTitle></CardHeader>
        <CardContent className="grid justify-items-start gap-4">
          <Dialog>
            <DialogTrigger asChild><Button variant="danger" size="md">Cancel visit</Button></DialogTrigger>
            <DialogContent
              title="Cancel this visit?"
              description="It’s more than six hours away, so you get the full Tk 900 back. It takes 5 to 10 working days."
            >
              <DialogActions>
                <DialogClose asChild><Button variant="outline" size="md">Keep it</Button></DialogClose>
                <DialogClose asChild><Button variant="danger" size="md">Cancel visit</Button></DialogClose>
              </DialogActions>
            </DialogContent>
          </Dialog>
          <div className="flex flex-wrap gap-2">
            <Badge>Booked</Badge>
            <Badge tone="wait">Payment pending</Badge>
            <Badge tone="bad">Waiting</Badge>
            <Badge tone="solid">With doctor</Badge>
            <Badge tone="ok">Seen</Badge>
            <Badge tone="off">Expired</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Form</CardTitle></CardHeader>
        <CardContent>
          <form className="grid gap-4">
            <Field label="Full name"><Input name="name" placeholder="Rehana Begum" autoComplete="off" /></Field>
            <Field label="Mobile number" error="Enter all 11 digits, starting with 01.">
              <Input name="phone" type="tel" defaultValue="01712" />
            </Field>
            <Field label="Who is it for?">
              <Select name="who"><option>Me</option><option>My father</option></Select>
            </Field>
            <Field label="What should the doctor know?" optional hint="Only the doctor reads this.">
              <Textarea name="note" />
            </Field>
            <Tick name="terms">I’ve read the terms</Tick>
            <Tick name="pay" type="radio" defaultChecked>Pay at the desk</Tick>
            <Switch name="remind" defaultChecked>Remind me the evening before</Switch>
            <Field label="Email"><Input disabled value="rehana@example.com" readOnly /></Field>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        <Notice tone="bad" title="The payment didn’t go through">Nothing was charged. Try again, or pay at the desk.</Notice>
        <Notice tone="wait" title="We hold this time for 10 minutes" />
        <Notice tone="ok" title="Your email is confirmed" />
        <Notice title="The clinic is closed on Friday morning">Doctors sit from 4 pm.</Notice>
        <Card>
          <CardHeader><CardTitle>Table</CardTitle><span className="text-muted-foreground">Sample people</span></CardHeader>
          <Table label="Today’s visits">
            <TableHeader>
              <TableRow><TableHead>Serial</TableHead><TableHead>Patient</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead><TableHead num>Fee</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {visits.map(([serial, name, time, tone, status, fee]) => (
                <TableRow key={serial}>
                  <TableCell>{serial}</TableCell>
                  <TableCell className="font-semibold">{name}</TableCell>
                  <TableCell>{time}</TableCell>
                  <TableCell><Badge tone={tone}>{status}</Badge></TableCell>
                  <TableCell num>{fee}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
