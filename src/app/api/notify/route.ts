import { NextResponse } from 'next/server';
import webpush from 'web-push';
import { getServiceSupabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const { userId, title, body, url = '/', broadcast = false } = await req.json();

    const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    const priv = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT || 'mailto:admin@tivoshop.com';

    if (!pub || !priv || pub.includes('your-vapid')) {
      return NextResponse.json({ status: 'skipped', reason: 'VAPID keys not configured yet' });
    }

    webpush.setVapidDetails(subject, pub, priv);
    const db = getServiceSupabase();

    let query = db.from('push_subscriptions').select('*');
    if (!broadcast && userId) {
      query = query.eq('user_id', userId);
    }

    const { data: subs } = await query;
    const payload = JSON.stringify({ title, body, url });

    await Promise.allSettled(
      (subs || []).map((s: any) =>
        webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          payload
        )
      )
    );

    return NextResponse.json({ status: 'sent', count: subs?.length || 0 });
  } catch (err: any) {
    return NextResponse.json({ message: err.message }, { status: 500 });
  }
}
