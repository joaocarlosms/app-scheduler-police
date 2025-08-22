# 🚀 Guia de Build e Distribuição - App Scheduler Police

## 📋 Preparação para Build

### 1. **Primeiro, atualize o app.config.js para produção:**

```javascript
export default {
  expo: {
    name: "Sistema de Agendamento PM",
    slug: "app-scheduler-police",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff"
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.policamail.scheduler"
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff"
      },
      package: "com.policamail.scheduler",
      versionCode: 1
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    extra: {
      // Suas variáveis de ambiente aqui
      firebaseApiKey: process.env.FIREBASE_API_KEY,
      // ... resto das variáveis
    }
  }
}
```

## 🏗️ **Opção 1: EAS Build (Recomendado)**

### Setup Inicial:
```bash
# 1. Instalar EAS CLI (se não conseguir, use npx)
npm install -g eas-cli

# OU usar npx sempre:
npx eas-cli

# 2. Configurar projeto
npx eas build:configure

# 3. Fazer login (já fez)
npx eas login
```

### Builds de Produção:

```bash
# 🤖 Android APK (para instalar diretamente)
npx eas build --platform android --profile preview

# 🤖 Android AAB (para Google Play Store)
npx eas build --platform android --profile production

# 🍎 iOS (para App Store)
npx eas build --platform ios --profile production

# 📱 Build para ambas as plataformas
npx eas build --platform all
```

## 📦 **Opção 2: Expo Build (Legado - Mais Simples)**

```bash
# 🤖 Android APK
npx expo build:android -t apk

# 🤖 Android Bundle (Play Store)
npx expo build:android -t app-bundle

# 🍎 iOS
npx expo build:ios
```

## 📲 **Distribuição para Usuários**

### **Para Testes (APK Android):**
1. Gere APK com: `npx eas build --platform android --profile preview`
2. Baixe o arquivo APK
3. Envie via WhatsApp, email ou Google Drive
4. Usuário instala diretamente no Android

### **Para Produção:**

#### **🤖 Google Play Store:**
1. Gere AAB: `npx eas build --platform android --profile production`
2. Crie conta Google Play Console
3. Faça upload do AAB
4. Configure listagem da loja
5. Publique

#### **🍎 App Store:**
1. Gere IPA: `npx eas build --platform ios --profile production`
2. Crie conta Apple Developer
3. Use Xcode ou Application Loader
4. Configure App Store Connect
5. Publique

## 🔧 **Configuração de Perfis de Build**

Crie arquivo `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.4.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  },
  "submit": {
    "production": {}
  }
}
```

## 🚀 **Comandos Úteis**

```bash
# Ver status dos builds
npx eas build:list

# Ver detalhes de um build
npx eas build:view [BUILD_ID]

# Cancelar build
npx eas build:cancel [BUILD_ID]

# Upload para lojas
npx eas submit --platform android
npx eas submit --platform ios
```

## 📝 **Checklist Antes do Build**

- [ ] Testar aplicativo completamente no Expo Go
- [ ] Atualizar versão no app.config.js
- [ ] Verificar ícones e splash screen
- [ ] Testar Firebase em produção
- [ ] Verificar todas as funcionalidades
- [ ] Configurar variáveis de ambiente
- [ ] Remover console.logs desnecessários

## 🔒 **Segurança**

- ✅ Variáveis no .env (não commitadas)
- ✅ Firebase Rules configuradas
- ✅ Autenticação obrigatória
- ✅ Validação de dados

## 📊 **Monitoramento**

Depois do build, você pode:
- Ver analytics no Expo Dashboard
- Monitorar crashes
- Atualizar OTA (Over-The-Air) sem novo build

## 🆘 **Troubleshooting**

### Erro de Node.js:
- Instale Node.js 20+ ou use Docker
- Use GitHub Actions para builds

### Erro de certificados:
- Configure automatic signing no EAS
- Use certificados gerenciados pelo Expo

### Erro de build:
- Verifique logs detalhados
- Use `--clear-cache` se necessário
