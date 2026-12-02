const contactForm = document.querySelector('.contact-form');
const name = document.getElementById('name');
const email = document.getElementById('email');
const subject = document.getElementById('subject');
const message = document.getElementById('message');

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const recaptchaElement = document.querySelector('.g-recaptcha');
  const recaptchaConfigured = recaptchaElement && recaptchaElement.dataset.sitekey !== 'SUA_SITE_KEY';
  const recaptchaToken = recaptchaConfigured ? grecaptcha.getResponse() : '';

  if (!recaptchaToken) {
    if (recaptchaConfigured) {
      alert('Por favor, complete o reCAPTCHA');
      return;
    }
  }

  const formData = {
    name: name.value,
    email: email.value,
    subject: subject.value,
    message: message.value,
    'g-recaptcha-response': recaptchaToken
  };

  try {
    const response = await fetch('/send-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    const result = await response.json();

    if (!response.ok) {
      alert(`Falha ao enviar mensagem: ${result.message}`);
      if (recaptchaConfigured) {
        grecaptcha.reset();
      }
      return;
    }

    if (result.status === 'success') {
      alert('Email enviado');
      name.value = '';
      email.value = '';
      subject.value = '';
      message.value = '';
      if (recaptchaConfigured) {
        grecaptcha.reset();
      }
    } else {
      alert('Falha na operacao: ' + result.message);
      if (recaptchaConfigured) {
        grecaptcha.reset();
      }
    }
  } catch (error) {
    console.error('Erro:', error);
    alert('Erro de rede ou nao foi possivel conectar ao servidor');
  }
});
