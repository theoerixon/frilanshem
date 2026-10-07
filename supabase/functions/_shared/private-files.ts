// File scopes are derived from stored conversations.
export async function resolveConversation(db: any, code: string) {
  let { data } = await db.from("conversations").select("id, freelancer_id").eq("unique_code", code).maybeSingle();
  if (data) return data;
  const { data: status } = await db.rpc("get_request_by_code", { p_code: code });
  if (!status?.[0]?.conversation_code) return null;
  ({ data } = await db.from("conversations").select("id, freelancer_id").eq("unique_code", status[0].conversation_code).maybeSingle());
  return data;
}
export function attachmentPath(value: unknown): string | null {
  if (typeof value !== "string") return null;
  return /^[a-f0-9-]{36}\/[a-f0-9-]{36}\.(jpg|png|gif|webp|pdf|doc|docx)$/.test(value) ? value : null;
}
export async function signMessages(db: any, messages: any[], code: string) {
  const conversation = await resolveConversation(db, code);
  return await Promise.all(messages.map(async m => {
    const path = attachmentPath(m.attachment_url);
    if (!path || !conversation || !path.startsWith(`${conversation.id}/`)) return { ...m, attachment_url: null };
    const { data } = await db.storage.from("chat-attachments").createSignedUrl(path, 600);
    return { ...m, attachment_url: data?.signedUrl || null };
  }));
}
export async function signAvatar(db: any, value: unknown): Promise<string | null> {
  if (typeof value !== "string") return null;
  const path = value.includes("/avatars/") ? value.split("/avatars/")[1].split("?")[0] : value;
  if (!/^[a-f0-9-]{36}\/avatar\.(png|jpg|jpeg|webp|gif)$/i.test(path)) return null;
  const { data } = await db.storage.from("avatars").createSignedUrl(path, 600);
  return data?.signedUrl || null;
}
