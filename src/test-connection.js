require('dotenv').config();

console.log('===========================================');
console.log('🔍 Testing Supabase Connection...');
console.log('===========================================\n');

console.log('Environment Variables:');
console.log('✓ SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Set' : '❌ Missing');
console.log('✓ SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Set (length: ' + process.env.SUPABASE_SERVICE_ROLE_KEY.length + ')' : '❌ Missing');
console.log('✓ SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅ Set (length: ' + process.env.SUPABASE_ANON_KEY.length + ')' : '❌ Missing');
console.log('\n===========================================\n');

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env file!\n');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  try {
    console.log('🔄 Connecting to Supabase...\n');
    
    // Test 1: Check platforms table
    const { data: platforms, error: platformError } = await supabase
      .from('platforms')
      .select('*')
      .limit(1);
    
    if (platformError) {
      console.error('❌ Failed to query platforms:', platformError.message);
      return;
    }
    
    console.log('✅ Platforms table accessible!');
    console.log('   Found', platforms?.length || 0, 'platform(s)\n');
    
    // Test 2: Check products table
    const { data: products, error: productError } = await supabase
      .from('products')
      .select('count')
      .limit(1);
    
    if (productError) {
      console.error('❌ Failed to query products:', productError.message);
      return;
    }
    
    console.log('✅ Products table accessible!\n');
    
    // Test 3: Try to insert a test user
    console.log('🔄 Testing user insertion...\n');
    
    const testEmail = 'test_' + Date.now() + '@example.com';
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert({
        email: testEmail,
        password_hash: 'test123',
        full_name: 'Test User'
      })
      .select()
      .single();
    
    if (userError) {
      console.error('❌ Failed to create test user:', userError.message);
      console.error('   Code:', userError.code);
      console.error('   Details:', userError.details);
      return;
    }
    
    console.log('✅ Test user created successfully!');
    console.log('   ID:', userData.id);
    console.log('   Email:', userData.email);
    
    // Clean up test user
    await supabase
      .from('users')
      .delete()
      .eq('id', userData.id);
    
    console.log('✅ Test user deleted (cleanup)\n');
    
    console.log('===========================================');
    console.log('🎉 ALL TESTS PASSED!');
    console.log('===========================================');
    console.log('✅ Supabase connection is working perfectly!');
    console.log('✅ Your backend is ready to use!');
    console.log('===========================================\n');
    
  } catch (err) {
    console.error('\n❌ CONNECTION ERROR:\n');
    console.error('Error:', err.message);
    
    if (err.message.includes('fetch failed')) {
      console.log('\n🔥 NETWORK ERROR DETECTED!\n');
      console.log('This usually means:');
      console.log('1. ❌ No internet connection');
      console.log('2. ❌ Firewall blocking Supabase');
      console.log('3. ❌ VPN interfering');
      console.log('4. ❌ Corporate proxy blocking');
      console.log('\nQuick fixes to try:');
      console.log('• Disable VPN and try again');
      console.log('• Check Windows Firewall settings');
      console.log('• Try mobile hotspot');
      console.log('• Contact your network admin\n');
    } else if (err.message.includes('Invalid API key')) {
      console.log('\n🔥 AUTHENTICATION ERROR!\n');
      console.log('Your Supabase keys might be wrong.');
      console.log('Go to: https://supabase.com/dashboard/project/yzbbdeplfwzlvmynwsca/settings/api');
      console.log('And verify your keys in .env file\n');
    }
  }
}

testConnection();