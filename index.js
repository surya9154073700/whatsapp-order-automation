//node index.js
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { google } = require('googleapis');

const SHEET_ID = '1ltp5kzzyWIamjtZm3N2GIvHxcTG_kK2cPKwcpPIJI-U';

const auth = new google.auth.GoogleAuth({
    keyFile: 'credentials.json',
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
});

const sheets = google.sheets({
    version: 'v4',
    auth
});

const client = new Client({
    authStrategy: new LocalAuth({
        clientId: "main-session"
    }),
    puppeteer: {
        executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        headless: false
    }
});

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('WhatsApp is Ready!');
});

client.on('message_create', async message => {

    // Ignore your own messages
    if (message.fromMe) return;

    const text = message.body.toLowerCase();

    // Order keywords
    const foodKeywords = [
        'biryani',
        'dosa',
        'idli',
        'meals',
        'shawarma',
        'fried rice',
        'plate',
        'parcel',
        'order',
        'bajji',
        'sambar',
        'chutney'
    ];

    // Check if order message
    const isOrder = foodKeywords.some(word =>
        text.includes(word)
    );

    if (!isOrder) return;

    console.log('Order Message:', message.body);

    // Contact Details
    const contact = await message.getContact();

    const name = contact.pushname || 'Unknown';

    // Proper phone number
    const phone = contact.id.user;

    // Proper date & time separation
    const now = new Date();

    const date = now.toLocaleDateString('en-IN');

    const time = now.toLocaleTimeString('en-IN');

    try {

        await sheets.spreadsheets.values.append({
            spreadsheetId: SHEET_ID,
            range: 'Sheet1!A:E',
            valueInputOption: 'USER_ENTERED',
            resource: {
                values: [[
                    date,
                    time,
                    name,
                    phone,
                    message.body
                ]]
            }
        });

        console.log('Saved to Google Sheets');

    } catch (error) {

        console.log(
            'Google Sheets Error:',
            error.message
        );

    }

});

client.initialize();