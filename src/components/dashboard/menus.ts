import {
  Building2, CalendarDays, Clock, Columns3, CreditCard, FileCheck, FileText, History, House, List, type LucideIcon,
  Plus, SlidersHorizontal, Star, Stethoscope, Undo2, User, Users,
} from "lucide-react";

export type Role = "patient" | "doctor" | "desk" | "admin";
export type MenuItem = { label: string; href: string; icon: LucideIcon; gap?: boolean };

export const roleNames: Record<Role, string> = {
  patient: "Patient",
  doctor: "Doctor",
  desk: "Front desk",
  admin: "Admin",
};

/** The phone bar has room for five. A longer menu shows its first four there and puts the rest under "More". */
export const menus: Record<Role, MenuItem[]> = {
  patient: [
    { label: "Home", href: "/patient", icon: House },
    { label: "Visits", href: "/patient/visits", icon: List },
    { label: "Prescriptions", href: "/patient/prescriptions", icon: FileText },
    { label: "Family", href: "/patient/family", icon: Users },
    { label: "Settings", href: "/patient/settings", icon: SlidersHorizontal },
  ],
  doctor: [
    { label: "Today", href: "/doctor", icon: CalendarDays },
    { label: "Week", href: "/doctor/week", icon: Columns3 },
    { label: "Hours", href: "/doctor/hours", icon: Clock },
    { label: "Patients", href: "/doctor/patients", icon: Users },
    { label: "Earnings", href: "/doctor/earnings", icon: CreditCard },
    { label: "Profile", href: "/doctor/profile", icon: User },
  ],
  desk: [
    { label: "Today", href: "/desk", icon: CalendarDays },
    { label: "New booking", href: "/desk/new", icon: Plus },
  ],
  admin: [
    { label: "Today", href: "/admin", icon: CalendarDays },
    { label: "Visits", href: "/admin/visits", icon: List },
    { label: "Doctors", href: "/admin/doctors", icon: Stethoscope },
    { label: "Payments", href: "/admin/payments", icon: CreditCard },
    { label: "Refunds", href: "/admin/refunds", icon: Undo2 },
    { label: "Applications", href: "/admin/applications", icon: FileCheck, gap: true },
    { label: "Reviews", href: "/admin/reviews", icon: Star },
    { label: "Users", href: "/admin/users", icon: Users, gap: true },
    { label: "Specialties", href: "/admin/specialties", icon: Building2 },
    { label: "Settings", href: "/admin/settings", icon: SlidersHorizontal },
    { label: "Audit log", href: "/admin/log", icon: History },
  ],
};
