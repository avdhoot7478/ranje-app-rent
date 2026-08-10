import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ydowhcspsskisiwjjsqe.supabase.co';
const supabaseAnonKey = 'sb_publishable_R8t2vzXm-CAkUAB9wM4VwA_FgQR9aPu';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log('--- DIAGNOSTIC START ---');
  try {
    const { data: properties, error: propError } = await supabase
      .from('properties')
      .select('*');

    if (propError) {
      console.error('Error fetching properties:', propError);
    } else {
      console.log(`Successfully fetched properties. Count: ${properties?.length || 0}`);
      console.log('Properties data:', JSON.stringify(properties, null, 2));
    }
  } catch (err) {
    console.error('Unhandled execution error:', err);
  }
  console.log('--- DIAGNOSTIC END ---');
}

test();
