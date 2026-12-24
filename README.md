# GAIN FOX

Plataforma de educação em trading construída com Next.js. A interface inicial inclui landing page, programa de módulos, páginas de login e cadastro.

## Executar localmente

1. Instale Node.js 20 ou superior.
2. `npm install`
3. Copie `.env.example` para `.env.local` e preencha as credenciais do Supabase.
4. `npm run dev`

## Antes de produção

- Configurar Supabase Auth, tabelas de perfis/matrículas e políticas RLS.
- Implementar aprovação administrativa após confirmação do provedor de pagamento via webhook verificado.
- Configurar envio de e-mail transacional e painel administrativo protegido por função.
- Configurar domínio, hospedagem e variáveis de ambiente.

**Importante:** os formulários nesta primeira versão são apenas interface. Não armazenam contas nem processam pagamentos até a integração de backend ser concluída. Nunca confiar em comprovante enviado pelo aluno como confirmação de pagamento.
