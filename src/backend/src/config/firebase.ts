import admin from 'firebase-admin';
import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Initialize Firebase Admin
let serviceAccount;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try multiple locations for serviceAccountKey.json
const possiblePaths = [
  // From src/backend running directory
  path.resolve(process.cwd(), 'serviceAccountKey.json'),
  // From project root
  path.resolve(process.cwd(), '..', '..', 'serviceAccountKey.json'),
  // Relative to this file
  path.resolve(__dirname, '..', '..', 'serviceAccountKey.json'),
];

let keyFound = false;

for (const keyPath of possiblePaths) {
  try {
    if (existsSync(keyPath)) {
      console.log(`✓ Found serviceAccountKey.json at: ${keyPath}`);
      const keyData = readFileSync(keyPath, 'utf-8');
      serviceAccount = JSON.parse(keyData);
      keyFound = true;
      break;
    }
  } catch (error) {
    console.log(`✗ Could not load from ${keyPath}`);
  }
}

if (!keyFound) {
  console.log('⚠️  serviceAccountKey.json not found, using environment variables');
  // Fallback to environment variables
  serviceAccount = {
    type: 'service_account',
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: 'https://accounts.google.com/o/oauth2/auth',
    token_uri: 'https://oauth2.googleapis.com/token',
    auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
  };
}

if (!serviceAccount.project_id) {
  throw new Error('FIREBASE_PROJECT_ID not found in serviceAccountKey.json or environment variables');
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
  projectId: process.env.FIREBASE_PROJECT_ID,
});

export const db = admin.firestore();
export const auth = admin.auth();
export default admin;
