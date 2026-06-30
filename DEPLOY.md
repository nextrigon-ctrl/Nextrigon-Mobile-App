# Deploy NEXTRIGON Mobile

## Pré-requisitos
- Node.js 20+
- Expo CLI: `npm install -g expo`
- EAS CLI: `npm install -g eas-cli`
- Conta em https://expo.dev
- Conta Apple Developer (iOS)
- Conta Google Play Console (Android)

## 1. Configurar variáveis de ambiente

Edite `.env.local`:
```
EXPO_PUBLIC_API_URL=https://SEU-DOMINIO.easypanel.host
```

> O backend Next.js fica rodando no EasyPanel como está — o app mobile só consome a API.

## 2. Instalar dependências

```bash
npm install
```

## 3. Rodar em desenvolvimento

```bash
# Android
npx expo start --android

# iOS (somente Mac)
npx expo start --ios

# QR Code (Expo Go no celular)
npx expo start
```

## 4. Build para produção (EAS Build)

### Primeiro build — configurar projeto EAS:
```bash
eas login
eas build:configure
```
Isso gera o `projectId` no `app.json`.

### Build Android (APK/AAB):
```bash
# APK para testes internos
eas build --platform android --profile preview

# AAB para Play Store
eas build --platform android --profile production
```

### Build iOS (IPA):
```bash
eas build --platform ios --profile production
```

## 5. Publicar nas stores

### Google Play Store:
```bash
eas submit --platform android
```

### Apple App Store:
```bash
eas submit --platform ios
```

## 6. Updates OTA (sem novo build)

Para atualizar o JS sem publicar novo build:
```bash
eas update --branch production --message "Descrição da update"
```

## Relação com EasyPanel

- O backend Next.js (`NEXTRIGON-net`) fica no EasyPanel como está
- O app mobile chama a mesma API: `/api/auth`, `/api/perfil`, `/api/projetos`, `/api/chat`, etc.
- Só mude `EXPO_PUBLIC_API_URL` para apontar para o domínio do EasyPanel
- Não é necessário deploy do mobile no EasyPanel — ele vai para as lojas
