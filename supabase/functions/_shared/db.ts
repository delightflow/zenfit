// Supabase 내부 env (Edge Function에 자동 주입)로 REST insert. 실패해도 본 흐름은 막지 않는다.
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

export async function insertRow(table: string, row: Record<string, unknown>): Promise<boolean> {
  if (!SUPABASE_URL || !SERVICE_KEY) return false;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
      method: 'POST',
      headers: {
        apikey: SERVICE_KEY,
        Authorization: `Bearer ${SERVICE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal,resolution=ignore-duplicates',
      },
      body: JSON.stringify(row),
    });
    if (!res.ok) console.error('insert failed', table, res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error('insert error', table, e);
    return false;
  }
}
