import { createClient } from '@supabase/supabase-js';
import http from 'http';
import https from 'https';

const supabaseUrl = 'https://ydowhcspsskisiwjjsqe.supabase.co';
const supabaseAnonKey = 'sb_publishable_R8t2vzXm-CAkUAB9wM4VwA_FgQR9aPu';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkStorageFiles() {
  console.log('--- STORAGE DIAGNOSTIC START ---');
  try {
    // List folders in bucket
    const { data: folders, error: listError } = await supabase.storage
      .from('room-photos')
      .list();

    if (listError) {
      console.error('Error listing bucket files:', listError);
      return;
    }

    console.log(`Found ${folders?.length || 0} items in root of room-photos:`);
    console.log(JSON.stringify(folders, null, 2));

    // For each folder, list files inside it
    if (folders) {
      for (const item of folders) {
        if (item.id === null) {
          // It's a directory
          const dirName = item.name;
          const { data: files, error: filesError } = await supabase.storage
            .from('room-photos')
            .list(dirName);

          if (filesError) {
            console.error(`Error listing folder ${dirName}:`, filesError);
            continue;
          }

          console.log(`Folder "${dirName}" contains:`);
          for (const file of files || []) {
            const filePath = `${dirName}/${file.name}`;
            const { data } = supabase.storage
              .from('room-photos')
              .getPublicUrl(filePath);

            console.log(`- File: ${file.name}`);
            console.log(`  Public URL: ${data.publicUrl}`);

            // Test if the URL is accessible
            await testUrlAccessibility(data.publicUrl);
          }
        }
      }
    }
  } catch (err) {
    console.error('Diagnostic error:', err);
  }
  console.log('--- STORAGE DIAGNOSTIC END ---');
}

function testUrlAccessibility(url: string): Promise<void> {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      console.log(`  HTTP GET Status: ${res.statusCode} (${res.statusMessage})`);
      resolve();
    }).on('error', (err) => {
      console.error(`  HTTP GET Error:`, err.message);
      resolve();
    });
  });
}

checkStorageFiles();
