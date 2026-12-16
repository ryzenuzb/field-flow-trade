import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    );

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      throw new Error('Unauthorized');
    }

    const [{ data: isFarmer }, { data: accountProfile }] = await Promise.all([
      supabaseClient.rpc('has_role', { _user_id: user.id, _role: 'farmer' }),
      supabaseClient.from('profiles').select('is_blocked').eq('user_id', user.id).maybeSingle(),
    ]);
    if (isFarmer === true) {
      return new Response(JSON.stringify({ success: false, error: 'Fermerlar bozordan buyurtma bera olmaydi' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403,
      });
    }
    if (accountProfile?.is_blocked === true) {
      return new Response(JSON.stringify({ success: false, error: 'Bloklangan hisob buyurtma bera olmaydi' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403,
      });
    }

    const { product_id, quantity } = await req.json();
    if (!product_id || !Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
      return new Response(JSON.stringify({ success: false, error: "Noto'g'ri mahsulot yoki miqdor" }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400,
      });
    }

    // Get product details
    const { data: product, error: productError } = await supabaseClient
      .from('products')
      .select('*')
      .eq('id', product_id)
      .eq('is_active', true)
      .is('deleted_at', null)
      .single();

    if (productError || !product) {
      throw new Error('Product not found');
    }

    if (product.seller_id === user.id) {
      return new Response(JSON.stringify({ success: false, error: "O'z mahsulotingizni sotib ololmaysiz" }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403,
      });
    }

    // Check stock
    if (product.stock_quantity < quantity) {
      throw new Error('Insufficient stock');
    }

    // Calculate total price
    const total_price = product.price * quantity;

    // Create order
    const { data: order, error: orderError } = await supabaseClient
      .from('orders')
      .insert({
        buyer_id: user.id,
        product_id,
        quantity,
        total_price,
        status: 'pending',
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Update product stock
    const { error: updateError } = await supabaseClient
      .from('products')
      .update({ stock_quantity: product.stock_quantity - quantity })
      .eq('id', product_id);

    if (updateError) throw updateError;

    console.log(`Order created: ${order.id} for user ${user.id}`);

    return new Response(
      JSON.stringify({ success: true, order }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    );
  } catch (error) {
    console.error('Error creating order:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    );
  }
});