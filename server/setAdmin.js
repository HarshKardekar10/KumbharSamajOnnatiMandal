// This is a secure, one-time use script to make a user an admin.
// It is run directly from your computer's terminal.

const admin = require('firebase-admin');
const serviceAccount = require('./config/serviceAccountKey.json');

// Initialize a temporary Firebase connection
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const auth = admin.auth();
const email = process.argv[2]; // This gets the email you type in the terminal

if (!email) {
  console.error('ERROR: Please provide an email address as an argument.');
  console.log('Usage: node setAdmin.js your-email@example.com');
  process.exit(1);
}

const makeAdmin = async () => {
  try {
    console.log(`Searching for user: ${email}...`);
    const user = await auth.getUserByEmail(email);

    // This is the command to set the admin flag
    await auth.setCustomUserClaims(user.uid, { isAdmin: true });

    console.log(`\n✅ SUCCESS!`);
    console.log(`The user ${user.email} (UID: ${user.uid}) has been granted admin privileges.`);
    console.log('You can now log in on the website to see your admin features.');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ ERROR: Could not set admin claim.');
    console.error(error.message);
    process.exit(1);
  }
};

makeAdmin();