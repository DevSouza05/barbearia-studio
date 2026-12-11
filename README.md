# Barbearia Studio

Site de barbearia com experiência de scroll, agendamento (serviço + barbeiro + horário livre) e painel de gestão.

## Rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

- Agendar: `/agendar`
- Painel: `/admin`

A senha do painel fica só em `.env.local` (`ADMIN_PASSWORD`). Copie `.env.example` e preencha. Nunca commite esse arquivo.

## Agendamentos

Os agendamentos são registrados em `data/db.json` pelo servidor. Clientes podem criar reservas na página `/agendar`, os horários ocupados são compartilhados entre dispositivos e o painel `/admin` pode confirmar, concluir ou cancelar cada reserva.

As alterações de serviços ainda são salvas no `localStorage` deste navegador.

## Testes

Esta aplicação inclui uma rotina de testes com `vitest` para verificar a leitura e mutação do banco de dados de desenvolvimento.

- Instale dependências (se ainda não instalou):

```bash
npm install
```

- Rode a suíte de testes:

```bash
npm test
```

Observações:
- Os testes estão em `src/__tests__/` e usam um diretório temporário — não alteram `data/db.json`.
- O runner configurado é o `vitest` (arquivo `vitest.config.ts`).

Se quiser que eu adicione testes para os endpoints da API ou integrações de UI, eu posso criar em seguida.

## Notificações WhatsApp

Para enviar uma notificação ao barbeiro quando um novo agendamento for criado, configure as variáveis de ambiente no arquivo `.env.local`:

- `WHATSAPP_PHONE_NUMBER_ID` — o ID do número (WhatsApp Cloud API / Meta).
- `WHATSAPP_ACCESS_TOKEN` — token de acesso (Bearer) obtido no Painel Meta.
- `DEFAULT_BARBER_WHATSAPP_NUMBER` — número do barbeiro em formato internacional (ex.: `5511999998888`).

Observações:
- Se cada barbeiro tiver um campo `contactPhone` em `data/db.json`, esse número será usado em prioridade.
- A notificação é enviada de forma assíncrona pelo servidor e uma falha no envio não bloqueia a criação do agendamento.

## Varredura do app (detectar erros)

Adicione dependências e rode o scanner para verificar por erros de build/sintaxe nos arquivos do diretório `src/`:

```bash
npm install
npm run scan:app
```

O script `scan:app` tenta compilar cada arquivo com `esbuild` e reporta arquivos com erro e a mensagem/posição do problema. Se houver erros, o processo sai com código 2.

Use `npm run check:ci` para executar `tsc --noEmit`, o scanner e a suíte de testes sequencialmente.


