# Análise das Telas do Protótipo (React Native)

## Visão Geral
Esta análise detalha as telas e componentes do protótipo do Figma, focando na implementação utilizando React Native. O objetivo é mapear os requisitos visuais e funcionais para guiar o desenvolvimento.

## Telas Identificadas

### 1. Tela-inicial
- **Descrição**: Tela de splash/apresentação inicial.
- **Componentes**: Imagem (logo), Texto.
- **React Native**: `<View>`, `<Image>`, `<Text>`.

### 2. Tela-login
- **Descrição**: Tela de autenticação do usuário.
- **Componentes**: Título ("Realizar Login:"), Campo de entrada (usuário), Campo de entrada (senha), Botão ("LOGIN"), Texto clicável ("Esqueceu a senha?").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>` (para botão e link), `<Image>` (opcional para logo).

### 3. Tela-Home
- **Descrição**: Tela principal após o login, com acesso às funcionalidades.
- **Componentes**: Barra superior (header) com título e ícones, Botões de navegação ("CRIAR ESCALA DE SERVIÇO", "VISUALIZAR ESCALAS", etc.).
- **React Native**: `<View>`, `<Text>`, `<TouchableOpacity>`, Biblioteca de navegação (e.g., React Navigation para header e navegação).

### 4. Tela-PreencherEscala
- **Descrição**: Formulário para criar/editar uma escala de serviço.
- **Componentes**: Barra superior, Título ("Preencher Serviço:"), Campos de entrada/seleção (Tipo, Local, Data, Hora, Responsável), Botões ("Cancelar", "Salvar").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>`, Componentes de seleção (e.g., Picker, DatePicker).

### 5. Mini-tela dos dados
- **Descrição**: Visualização compacta de dados (possivelmente um modal ou card).
- **Componentes**: Título, Campos de texto, Botões de ação.
- **React Native**: `<View>`, `<Text>`, `<TouchableOpacity>`, `<Modal>` (se for modal).

### 6. Tela-Afastamento
- **Descrição**: Formulário para registrar afastamentos.
- **Componentes**: Barra superior, Título, Campos de entrada (Nome, Motivo, Datas), Botões ("Cancelar", "Salvar").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>`, `<DatePicker>`.

### 7. Tela-Escala-Serviço
- **Descrição**: Visualização detalhada da escala, possivelmente com calendário.
- **Componentes**: Barra superior, Título, Visualização de dados (lista ou calendário), Botões de ação.
- **React Native**: `<View>`, `<Text>`, `<TouchableOpacity>`, Componente de calendário (e.g., `react-native-calendars`).

### 8. Tela-Pelotão
- **Descrição**: Lista de pelotões cadastrados.
- **Componentes**: Barra superior, Título ("Escala de Pelotões"), Lista de itens (cards), Botão flutuante (FAB) para adicionar.
- **React Native**: `<View>`, `<Text>`, `<FlatList>`, `<TouchableOpacity>` (para itens e FAB), `<Card>` (componente customizado).

### 9. Tela-Pátio
- **Descrição**: Lista de pátios cadastrados.
- **Componentes**: Barra superior, Título ("Escala do Pátio"), Lista de itens (cards), Botão flutuante (FAB) para adicionar.
- **React Native**: `<View>`, `<Text>`, `<FlatList>`, `<TouchableOpacity>`, `<Card>`.

### 10. Tela-CadPelotao
- **Descrição**: Formulário para cadastrar novo pelotão.
- **Componentes**: Barra superior, Título, Campos de entrada (Nome, Código, Responsável), Botões ("Cancelar", "Salvar").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>`.

### 11. Tela-CadVTR
- **Descrição**: Formulário para cadastrar nova viatura.
- **Componentes**: Barra superior, Título, Campos de entrada (Prefixo, Tipo), Botões ("Cancelar", "Salvar").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>`.

### 12. Tela-CadMissao
- **Descrição**: Formulário para cadastrar nova missão.
- **Componentes**: Barra superior, Título, Campos de entrada (Nome, Datas, Descrição), Botões ("Cancelar", "Salvar").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>`, `<DatePicker>`.

### 13. Tela-CadAfastamento
- **Descrição**: Formulário para cadastrar novo afastamento.
- **Componentes**: Barra superior, Título, Campos de entrada (Nome, Motivo, Datas), Botões ("Cancelar", "Salvar").
- **React Native**: `<View>`, `<Text>`, `<TextInput>`, `<TouchableOpacity>`, `<DatePicker>`.

## Componentes Comuns (React Native)

- **Header**: Componente reutilizável para a barra superior, usando React Navigation ou um componente customizado.
- **Button**: Componente `<TouchableOpacity>` estilizado para botões primários (azul escuro), sucesso (verde) e perigo (vermelho).
- **TextInput**: Componente `<TextInput>` estilizado com fundo cinza claro e bordas arredondadas.
- **Card**: Componente `<View>` estilizado para exibir itens em listas.
- **FAB**: Botão flutuante para ações de adição.
- **List**: Componente `<FlatList>` para exibir listas de dados.

## Estilo e Tema

- **Cores**: Definir a paleta de cores (azul escuro, verde, vermelho, cinzas, branco) em um arquivo de tema.
- **Fontes**: Utilizar fontes padrão do sistema ou importar fontes customizadas (e.g., Roboto).
- **Espaçamento**: Definir constantes para margens e paddings.
- **React Native**: Utilizar `StyleSheet` para definir estilos de forma organizada.

## Navegação

- **Biblioteca**: Utilizar React Navigation para gerenciar a pilha de navegação e transições entre telas.
- **Fluxos**: Mapear os fluxos principais:
    - Login -> Home
    - Home -> Telas de Listagem (Pelotão, Pátio, VTR, etc.)
    - Telas de Listagem -> Telas de Detalhe/Cadastro
    - Telas de Cadastro -> Retorno para Listagem

## Observações Adicionais
- O design é funcional e direto, adequado para um aplicativo de gerenciamento.
- A implementação em React Native deve focar na criação de componentes reutilizáveis para manter a consistência e facilitar a manutenção.
- Considerar o uso de bibliotecas adicionais para componentes específicos como calendários e seletores de data/hora.
