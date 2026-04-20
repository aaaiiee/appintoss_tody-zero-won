import { requireUser } from '../_lib/auth-middleware';
import { webAdapter } from '../_lib/adapter';
import { supabase } from '../_lib/supabase';
import { computeNextStreak } from '../_lib/streak';
import { applyExemption } from '../_lib/exemption';
import { computeLevel } from '../_lib/character';

function todayKST(): string {
  const now = new Date();
  const kst = new Date(now.getTime() + 9 * 3600 * 1000);
  return kst.toISOString().slice(0, 10);
}

async function handler(req: Request): Promise<Response> {
  try {
    const userId = await requireUser(req);
    const sb = supabase();

    if (req.method === 'GET') {
      const url = new URL(req.url);
      const month = url.searchParams.get('month') ?? todayKST().slice(0, 7);
      const start = `${month}-01`;
      const end = `${month}-31`;
      const { data } = await sb
        .from('checkins')
        .select('*')
        .eq('user_id', userId)
        .gte('date', start)
        .lte('date', end)
        .order('date');
      return Response.json(data);
    }

    if (req.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });

    const body = (await req.json()) as {
      photoUrl?: string;
      diary?: string;
      useExemption?: boolean;
    };
    const today = todayKST();

    const { data: user } = await sb.from('users').select('*').eq('id', userId).single();
    if (!user) return new Response('Not Found', { status: 404 });

    let status: 'success' | 'exemption' = 'success';
    let nextStreak = computeNextStreak({
      lastDate: user.last_checkin_date,
      current: user.current_streak,
      today,
    });
    let nextTickets = user.exemption_tickets;

    if (body.useExemption) {
      const r = applyExemption({
        tickets: user.exemption_tickets,
        currentStreak: user.current_streak,
      });
      if (r.status === 'failed')
        return new Response('No exemption ticket', { status: 400 });
      status = 'exemption';
      nextStreak = r.streak + (user.last_checkin_date === today ? 0 : 1);
      nextTickets = r.tickets;
    }

    const ins = await sb.from('checkins').insert({
      user_id: userId,
      date: today,
      status,
      photo_url: body.photoUrl ?? null,
      diary: body.diary ?? null,
    });
    if (ins.error?.code === '23505')
      return new Response('Already checked in', { status: 409 });
    if (ins.error) throw ins.error;

    const lvl = computeLevel(nextStreak);

    await sb
      .from('users')
      .update({
        current_streak: nextStreak,
        longest_streak: Math.max(user.longest_streak, nextStreak),
        last_checkin_date: today,
        exemption_tickets: nextTickets,
        character_level: lvl.level,
        character_name: lvl.name,
        total_points: user.total_points + 1,
        updated_at: new Date().toISOString(),
      })
      .eq('id', userId);

    await sb
      .from('point_transactions')
      .insert({ user_id: userId, amount: 1, source: 'daily_success' });

    return Response.json({
      status,
      streak: nextStreak,
      level: lvl,
      pointsEarned: 1,
    });
  } catch (e) {
    if (e instanceof Response) return e;
    throw e;
  }
}

export default webAdapter(handler);
