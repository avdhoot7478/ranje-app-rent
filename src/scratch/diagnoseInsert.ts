import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ydowhcspsskisiwjjsqe.supabase.co';
const supabaseAnonKey = 'sb_publishable_R8t2vzXm-CAkUAB9wM4VwA_FgQR9aPu';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const testProp = {
  id: `prop-test-undef-${Date.now()}`,
  title: 'Test Room Undefined Check',
  category: '1RK',
  rent: 3200,
  deposit: 5000,
  location: 'Ranje Gaon Center',
  landmark: 'Ranje Gaon Center',
  nearestCompany: 'Khed Shivapur Industrial Estate',
  distanceKm: 1,
  latitude: 18.2917,
  longitude: 73.8447,
  photos: ['https://example.com/test.jpg'],
  ownerName: 'Test Owner',
  ownerPhone: '9876543210',
  ownerUserId: 'test-user-id',
  waterSupply: '24 Hours Supply',
  genderPref: 'Any',
  amenities: [
    'Attached Bathroom',
    '24 Hours Supply',
    'Bike Parking'
  ],
  isAvailable: true,
  isVerified: true,
  isApproved: false, // Testing isApproved: false
  nightShiftFriendly: true,
  cotBasisAvailable: false,
  cotRentPerMonth: undefined, // Checking if undefined causes failure in select/insert
  created_at: new Date().toISOString().split('T')[0],
  description: 'Test Description',
  viewsCount: 0
};

async function testInsert() {
  console.log('--- INSERT TEST 2 START ---');
  try {
    const { data, error } = await supabase
      .from('properties')
      .insert([testProp])
      .select();

    if (error) {
      console.error('Insert 2 failed with error:', error);
    } else {
      console.log('Insert 2 succeeded! Inserted data:', data);
    }
  } catch (err) {
    console.error('Unhandled script error:', err);
  }
  console.log('--- INSERT TEST 2 END ---');
}

testInsert();
