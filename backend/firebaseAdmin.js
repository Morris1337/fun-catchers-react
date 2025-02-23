const admin = require('firebase-admin');
const serviceAccount = require('./firebase-service-account.json'); // Замените на ваш файл конфигурации Firebase

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

module.exports = admin;
