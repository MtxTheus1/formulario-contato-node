# Formulario de Contato Node.js

Formulario de contato desenvolvido com Node.js, Express, Nodemailer, validacao de email e Google reCAPTCHA.

## Requisitos

- Node.js 18 ou superior
- Credenciais SMTP do Mailtrap
- Chaves do Google reCAPTCHA

## Instalacao

```bash
npm install
```

Crie o arquivo `.env` a partir de `.env.example` e preencha as credenciais SMTP, os emails e a chave secreta do reCAPTCHA.

No arquivo `public/contactform.html`, substitua a chave publica de testes pela chave do site do reCAPTCHA obtida no Google.

## Desenvolvimento

```bash
npm run dev
```

## Execucao

```bash
npm start
```

Acesse `http://localhost:3000/`.
