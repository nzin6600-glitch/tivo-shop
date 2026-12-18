import { NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      buyer_id,
      seller_id,
      game,
      game_id,
      zone_id,
      item_key,
      item_title,
      amount_mmk,
      payment_method,
    } = body;

    if (!buyer_id || !game || !game_id || !item_key) {
      return NextResponse.json({ message: 'Missing required top-up fields' }, { status: 400 });
    }

    const db = getServiceSupabase();
    const orderNumber = `TIVO-${Date.now()}`;

    // 1. Insert pending order
    const { data: order, error: orderErr } = await db
      .from('orders')
      .insert({
        order_number: orderNumber,
        buyer_id,
        seller_id: seller_id || null,
        order_type: 'topup',
        game,
        game_id,
        zone_id: zone_id || '',
        item_key,
        item_title: item_title || item_key,
        amount_mmk,
        payment_method,
        status: 'processing',
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    // 2. Call Official Reseller Partner API (Smile.One / Razer Gold / Partner)
    const resellerUrl = process.env.RESELLER_API_URL;
    const resellerKey = process.env.RESELLER_API_KEY;
    let resellerTxId = `DIRECT-${Date.now()}`;

    if (resellerUrl && resellerKey && !resellerKey.includes('your-reseller')) {
      const apiRes = await fetch(resellerUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resellerKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          game,
          userid: game_id,
          zoneid: zone_id || '',
          product: item_key,
          order_id: orderNumber,
        }),
      });
      const apiData = await apiRes.json();
      if (!apiRes.ok) {
        await db.from('orders').update({ status: 'failed' }).eq('id', order.id);
        return NextResponse.json(
          { message: apiData.message || 'Reseller API delivery failed' },
          { status: 502 }
        );
      }
      resellerTxId = apiData.tx_id || resellerTxId;
    }

    // 3. Complete order & auto-deduct Seller wallet if applicable
    await db
      .from('orders')
      .update({ status: 'completed', reseller_tx_id: resellerTxId })
      .eq('id', order.id);

    if (seller_id) {
      const { data: seller } = await db
        .from('sellers')
        .select('wallet_balance')
        .eq('id', seller_id)
        .single();
      if (seller) {
        const nextBalance = Number(seller.wallet_balance) - Number(amount_mmk);
        await db.from('sellers').update({ wallet_balance: nextBalance }).eq('id', seller_id);
        await db.from('wallet_transactions').insert({
          seller_id,
          amount: -Number(amount_mmk),
          tx_type: 'deduct_topup',
          order_id: order.id,
          note: `Auto-delivery ${orderNumber}`,
        });
      }
    }

    return NextResponse.json({
      status: 'completed',
      orderNumber,
      resellerTxId,
    });
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Server error' }, { status: 500 });
  }
}
