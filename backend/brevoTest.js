const nodemailer = require('nodemailer');

// ВСТАВЬ СВОИ SMTP ДАННЫЕ!
const transporter = nodemailer.createTransport({
  host: 'smtp-relay.brevo.com',
  port: 587,
  secure: false, // TLS
  auth: {
    user: 'funcatcherslv@gmail.com', // ← логин от Brevo (email)
    pass: 's5zbcg3jtRKBLThw'     // ← пароль (SMTP Key, не обычный пароль!)
  }
});

async function sendTest() {
  try {
    await transporter.sendMail({
      from: '"FunCatchers" <funcatcherslv@gmail.com>', // отправитель
      to: 'funcatcherslv@gmail.com', // получатель
      subject: '📨 Brevo работает!',
      text: 'Если ты видишь это — значит Brevo работает! 🎉',
      html: '<b>🚀 Письмо доставлено через Brevo SMTP!</b>'
    });

    console.log('✅ Письмо успешно отправлено через Brevo!');
  } catch (error) {
    console.error('❌ Ошибка при отправке:', error);
  }
}

sendTest();
