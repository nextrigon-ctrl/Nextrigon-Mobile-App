# NEXTRIGON Mobile

App mobile da plataforma **NEXTRIGON** — rede profissional para advogados focada em colaboração, parcerias e crescimento dentro das regras da OAB.

---

## Stack

| Tecnologia | Versão |
|---|---|
| Expo | ~53.0.0 |
| React Native | 0.79.6 |
| React | 19.0.0 |
| TypeScript | ~5.8.3 |
| expo-router | ~5.1.11 |
| NativeWind | ^4.1.23 |
| better-auth | ^1.6.22 |

---

## Funcionalidades

- **Match** — sistema de swipe para conectar advogados compatíveis por área, estado e disponibilidade
- **Chat** — mensagens em tempo real entre advogados conectados
- **Perfil** — bio, áreas de atuação, verificação OAB, foto
- **Projetos** — criação e gestão de oportunidades de colaboração
- **Autenticação** — login com e-mail/senha e Google OAuth via better-auth
- **Planos** — integração com Mercado Pago (Pix e assinatura recorrente)
- **Verificação OAB** — consulta ao CNA-OAB para validar registro

---

## Arquitetura

```
app/
├── _layout.tsx              ← root layout + auth guard
├── index.tsx                ← splash / entry
├── onboarding.tsx
├── (auth)/                  ← telas públicas
│   ├── login.tsx
│   ├── register.tsx
│   └── forgot-password.tsx
└── (app)/                   ← telas autenticadas
    ├── match.tsx
    ├── verificacao.tsx
    ├── chat/
    │   ├── index.tsx
    │   └── [id].tsx
    └── perfil/
        ├── index.tsx
        └── editar.tsx

lib/
├── auth-client.ts           ← cliente better-auth (aponta para NEXTRIGON-net)
└── chat-data.ts

components/
└── ui.tsx                   ← componentes compartilhados
```

---

## Integração com o Backend

O app consome a API do **NEXTRIGON-net** (Next.js no EasyPanel). Configure a URL no `.env.local`:

```env
EXPO_PUBLIC_API_URL=https://nextrigon.187.77.246.32.sslip.io
```

Endpoints utilizados:
- `/api/auth/*` — autenticação via better-auth
- `/api/auth/mobile-google` — OAuth Google (redirect para navegador)
- `/api/mobile-callback` — callback do OAuth Google
- `/api/perfil` — dados do perfil
- `/api/match` — swipe e matches
- `/api/chat/*` — conversas e mensagens
- `/api/projetos` — projetos de colaboração
- `/api/mercadopago/*` — pagamentos

---

## Desenvolvimento local

```bash
# Instalar dependências
npm install

# Rodar (QR Code para Expo Go)
npx expo start

# Android (emulador ou device)
npx expo start --android

# iOS (somente Mac com Xcode)
npx expo start --ios
```

---

## Build e Deploy (EAS Build)

### Pré-requisitos
```bash
npm install -g eas-cli
eas login
```

### Android — APK para testes internos
```bash
eas build --platform android --profile preview
```

### Android — AAB para Play Store
```bash
eas build --platform android --profile production
```

### iOS — IPA para App Store
```bash
eas build --platform ios --profile production
```

### Publicar nas stores
```bash
# Google Play
eas submit --platform android

# App Store
eas submit --platform ios
```

### Updates OTA (sem novo build)
```bash
eas update --branch production --message "Descrição"
```

---

## EAS Project

- **Project ID:** `2ed4c0e1-69a1-4001-b2b5-1ce6f19fcf1e`
- **Owner:** `nextrigons-organization`
- **Bundle ID:** `com.nextrigon.app`
- **Dashboard:** https://expo.dev/accounts/nextrigons-organization/projects/nextrigon

---

## Repositórios relacionados

| Repo | Descrição |
|---|---|
| [NEXTRIGON-net](https://github.com/devprofilescomercial-bi/NEXTRIGON-net) | Backend + Web App (Next.js, EasyPanel) |
| [NEXTRIGON-mobile](https://github.com/devprofilescomercial-bi/NEXTRIGON-mobile) | Este repositório — App mobile (Expo + RN) |
