/** Made-up people for the tests. None of them is real, and neither is the password. */
export const PASSWORD = "three words here";
export const people = {
  patient: { name: "Ayesha Karim", phone: "01712345678", email: "ayesha@example.com" },
  doctor: { name: "Dr. Farhana Islam", phone: "01812345678", email: "farhana@example.com" },
  desk: { name: "Nadia Islam", phone: "01912345678", email: "nadia@example.com" },
  admin: { name: "Kamal Hossain", phone: "01612345678", email: "kamal@example.com" },
} as const;

export const form = (fields: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
};
