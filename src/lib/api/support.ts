/**
 * Contact form. Same as the website's lib/api/support.ts: the backend has no contact endpoint yet,
 * so this only creates a ticket number on the device. Wire it to a real endpoint when the website gets one.
 */
export interface ContactInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export async function submitContact(input: ContactInput): Promise<{ ticketId: string }> {
  void input;
  await new Promise((r) => setTimeout(r, 300));
  return { ticketId: `GX-${Math.random().toString(36).slice(2, 9)}`.toUpperCase() };
}
