// node arm64-srv/k8s/vault-warden/password-reset/admin-token-reset.js
// needs node 24 and above

const crypto = require('node:crypto');
const { promisify } = require('node:util');

const argon2 = promisify(crypto.argon2);

// Base64 without padding, as used in the PHC string format
const toBase64NoPad = (buf) => buf.toString('base64').replace(/=+$/, '');

// Generate a random password using a cryptographically secure source
const generatePassword = (length = 20) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()-_=+';
    let password = '';
    for (let i = 0; i < length; i++) {
        password += chars[crypto.randomInt(chars.length)];
    }
    return password;
};

(async () => {
    const password = generatePassword(20);
    const salt = crypto.randomBytes(16); // a fresh random salt for every hash

    const tag = await argon2('argon2id', {
        message: password,
        nonce: salt,       // the salt
        parallelism: 4,    // p
        memory: 65540,     // m, in KiB
        passes: 3,         // t
        tagLength: 32      // output length in bytes
    });

    const hash = `$argon2id$v=19$m=65540,t=3,p=4$${toBase64NoPad(salt)}$${toBase64NoPad(tag)}`;

    console.log('Password:          ', password);
    console.log('Hash:              ', hash);
    console.log('Hash (raw, base64):', tag.toString('base64'));
    console.log('Hash string (base64):', Buffer.from(hash).toString('base64'));
})();