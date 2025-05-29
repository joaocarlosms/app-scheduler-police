# Estrutura do Projeto React Native

## Visão Geral da Arquitetura
O projeto será desenvolvido utilizando React Native com Expo, focando em uma estrutura organizada e escalável. A arquitetura seguirá padrões comuns no ecossistema React, priorizando a reutilização de componentes e a separação de responsabilidades.

## Estrutura de Pastas

A estrutura de pastas principal será organizada da seguinte forma:

```
react_native_app/
├── assets/             # Recursos estáticos (imagens, fontes)
│   ├── fonts/
│   └── images/
├── src/
│   ├── components/     # Componentes reutilizáveis da UI
│   │   ├── common/       # Componentes genéricos (Button, TextInput, Card, etc.)
│   │   └── layout/       # Componentes de layout (Header, Container, etc.)
│   ├── navigation/     # Configuração da navegação (React Navigation)
│   │   ├── AppNavigator.js
│   │   └── stacks/       # Definição das pilhas de navegação (Auth, Main, etc.)
│   ├── screens/        # Telas do aplicativo
│   │   ├── Auth/
│   │   │   └── LoginScreen.js
│   │   ├── Home/
│   │   │   └── HomeScreen.js
│   │   ├── Escala/
│   │   │   ├── PreencherEscalaScreen.js
│   │   │   └── EscalaListScreen.js
│   │   ├── Pelotao/
│   │   │   ├── PelotaoListScreen.js
│   │   │   └── CadastrarPelotaoScreen.js
│   │   ├── Patio/
│   │   │   ├── PatioListScreen.js
│   │   │   └── CadastrarPatioScreen.js
│   │   ├── Viatura/
│   │   │   ├── ViaturaListScreen.js
│   │   │   └── CadastrarViaturaScreen.js
│   │   ├── Missao/
│   │   │   ├── MissaoListScreen.js
│   │   │   └── CadastrarMissaoScreen.js
│   │   ├── Afastamento/
│   │   │   ├── AfastamentoListScreen.js
│   │   │   └── CadastrarAfastamentoScreen.js
│   ├── services/       # Lógica de comunicação com API (futuro)
│   ├── store/          # Gerenciamento de estado (e.g., Context API, Redux)
│   │   ├── contexts/
│   │   └── reducers/
│   ├── theme/          # Definições de tema (cores, fontes, dimensões)
│   │   ├── colors.js
│   │   ├── dimensions.js
│   │   └── fonts.js
│   └── utils/          # Funções utilitárias
│       ├── helpers.js
│       └── validation.js
├── App.js              # Ponto de entrada principal do aplicativo
├── babel.config.js
├── package.json
└── ...                 # Outros arquivos de configuração (Expo, etc.)
```

## Gerenciamento de Estado

- **Abordagem Inicial**: Utilizaremos a **Context API** do React para gerenciar estados globais simples, como informações do usuário autenticado.
- **Escalabilidade**: Para estados mais complexos ou em caso de crescimento do aplicativo, podemos considerar a migração para bibliotecas como Redux Toolkit ou Zustand.

## Navegação

- **Biblioteca**: **React Navigation** será utilizada para gerenciar toda a navegação do aplicativo.
- **Estrutura**: 
    - **Stack Navigator**: Para fluxos como Autenticação (Login) e fluxos internos de cada funcionalidade (Lista -> Detalhe/Cadastro).
    - **Bottom Tab Navigator** ou **Drawer Navigator**: Poderia ser considerado para a navegação principal na tela Home, dependendo da complexidade final, mas o design atual sugere botões diretos na Home, simplificando para um Stack principal.
    - A navegação será centralizada na pasta `src/navigation`.

## Estilização

- **Abordagem**: Utilizaremos a API **`StyleSheet`** nativa do React Native para criar e organizar os estilos.
- **Tema**: As definições de cores, fontes e dimensões serão centralizadas na pasta `src/theme` para garantir consistência visual.
- **Componentes Estilizados**: Para componentes mais complexos ou reutilizáveis, encapsularemos os estilos dentro dos próprios arquivos de componente.

## Componentes Reutilizáveis

- A pasta `src/components` será dedicada a componentes de UI reutilizáveis, como:
    - `Button`: Botões customizados (Primary, Success, Danger).
    - `TextInput`: Campos de entrada padronizados.
    - `Card`: Componente para exibir itens em listas.
    - `Header`: Componente para a barra de navegação superior (se não usar o header padrão do React Navigation).
    - `LoadingIndicator`: Indicador de carregamento.
    - `ErrorMessage`: Componente para exibir mensagens de erro.

## Tratamento de Dados

- **Inicialmente**: Os dados serão mockados diretamente nos componentes ou em arquivos utilitários para permitir o desenvolvimento da UI.
- **Futuramente**: A pasta `src/services` será criada para encapsular a lógica de comunicação com uma API backend (usando `fetch` ou bibliotecas como `axios`).

## Bibliotecas Principais

- `react-native`: Framework base.
- `expo`: Para facilitar o desenvolvimento e build.
- `@react-navigation/native`
- `@react-navigation/stack`
- `react-native-vector-icons`: Para ícones (se necessário).
- `react-native-calendars`: Para a tela de visualização de escala.
- `react-native-date-picker`: Para seleção de datas nos formulários.

## Fluxo de Desenvolvimento

1. Configurar o projeto React Native com Expo.
2. Definir o tema (cores, fontes, dimensões).
3. Implementar a estrutura de navegação básica com React Navigation.
4. Desenvolver componentes reutilizáveis (Button, TextInput, Card, etc.).
5. Implementar as telas, começando pela autenticação (Login) e Home.
6. Implementar as telas de listagem e formulários para cada funcionalidade (Escala, Pelotão, etc.).
7. Integrar componentes específicos (Calendário, DatePicker).
8. Realizar testes visuais e funcionais.
9. Refatorar e otimizar o código.
