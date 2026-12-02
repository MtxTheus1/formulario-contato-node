require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function isEmailValid(email) {
  if (!email || email.length > 254) return false;
  if (!emailRegex.test(email)) return false;

  const parts = email.split('@');
  if (parts[0].length > 64) return false;

  const domainParts = parts[1].split('.');
  if (domainParts.length < 2) return false;
  return !domainParts.some(part => part.length > 63);
}

app.use(express.static('public'));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'contactform.html'));
});

async function verifyRecaptcha(token) {
  const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;

  if (!recaptchaSecret) {
    return true;
  }

  const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${recaptchaSecret}&response=${token}`;
  const response = await fetch(recaptchaUrl, { method: 'POST' });
  const result = await response.json();

  return result.success;
}

app.post('/send-email', async (req, res) => {
  const { name, email, subject, message, 'g-recaptcha-response': recaptchaToken } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({
      status: 'error',
      message: 'Campos obrigatorios faltando!'
    });
  }

  if (process.env.RECAPTCHA_SECRET_KEY) {
    if (!recaptchaToken) {
      return res.status(400).json({
        status: 'error',
        message: 'Campos obrigatorios faltando!'
      });
    }

    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
    if (!isRecaptchaValid) {
      return res.status(400).json({
        status: 'error',
        message: 'Verificacao do reCAPTCHA falhou. Por favor, tente novamente.'
      });
    }
  }

  if (!isEmailValid(email)) {
    return res.status(400).json({
      status: 'error',
      message: 'Email nao e valido. Por favor, tente novamente!'
    });
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_TO,
    replyTo: email,
    subject,
    text: `De: ${name}\nEmail: ${email}\n\n${message}`
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.log('Erro:', error);
      return res.status(500).json({
        status: 'error',
        message: 'Falha ao enviar email devido a erro no servidor.'
      });
    }

    console.log('Email enviado: ' + info.response);
    return res.status(200).json({
      status: 'success',
      message: 'Email enviado com sucesso'
    });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor funcionando na porta ${PORT}`);
});
