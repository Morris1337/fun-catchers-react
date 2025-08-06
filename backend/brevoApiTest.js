const SibApiV3Sdk = require('sib-api-v3-sdk');

const client = SibApiV3Sdk.ApiClient.instance;
const apiKey = client.authentications['api-key'];
apiKey.apiKey = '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';

const apiInstance = new SibApiV3Sdk.TransactionalEmailsApi();

const sendSmtpEmail = {
  sender: { name: 'FunCatchers', email: 'funcatcherslv@gmail.com' }, // должен быть подтверждён!
  to: [{ email: 'ТВОЙ_EMAIL@gmail.com', name: 'Тест' }],
  subject: '🚀 Brevo API работает!',
  htmlContent: '<html><body><h1>Успешно!</h1><p>Brevo API письмо доставлено!</p></body></html>'
};

apiInstance.sendTransacEmail(sendSmtpEmail).then(
  function(data) {
    console.log('✅ Письмо отправлено через Brevo API. Response:', data);
  },
  function(error) {
    console.error('❌ Ошибка при отправке через API:', error.response.body);
  }
);
