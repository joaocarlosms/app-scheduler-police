import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Button from '../../components/common/Button';
import StandardTextInput from '../../components/common/TextInput';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const CadastrarPelotaoScreen = ({ navigation }) => {
  const [nome, setNome] = useState('');
  const [graduacao, setGraduacao] = useState('');
  const [loading, setLoading] = useState('');
  const[status, setStatus] = useState('');

  const handleSave = () => {
    setLoading(true);
    console.log('Saving Pelotao:', { nome, graduacao, status });
    setTimeout(() => {
      setLoading(false);
      navigation.goBack();
    }, 1500);
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>Cadastrar novo Pelotão:</Text>

          <StandardTextInput
            label="Nome"
            value={nome}
            onChangeText={setNome}
            placeholder="Informe o nome do PM"
          />

          <StandardTextInput
            label="Graduacao"
            value={graduacao}
            onChangeText={setGraduacao}
            placeholder="Informe a graduação do PM"
          />

          //COLOCAR UMA LIST OPTIONS PARA SELECIONAR SE ESTA
          //À DISPOSIÇÃO OU AFASTADO, SE TIVER A DISPOSICAO ADD NORMAL
          //SE N TIVE ABRE UMA LIST OPTIONS APOS ESSA DE CIMA COM TODOS OS 
          //AFASTAMENTOS CADASTRADOS, NO QUAL VOCE PODE SELECIONAR A DATA
          //EM QUE ESSE PM FICARA OFF, ELE FICARA DE FORMA TEMPORARIA.
          <StandardTextInput
            label="Status"
            value={status ? "À disposição" : "Ferias"}
            onChangeText={setStatus}
            placeholder="Informe o nome do responsável"
          />

          <View style={styles.buttonContainer}>
            <Button
              title="Cancelar"
              onPress={handleCancel}
              type="danger"
              style={styles.button}
              disabled={loading}
            />
            <Button
              title="Salvar"
              onPress={handleSave}
              type="success"
              style={styles.button}
              loading={loading}
              disabled={loading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: Metrics.spacingLarge,
    paddingVertical: Metrics.spacingMedium,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingLarge,
    marginTop: Metrics.spacingSmall,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Metrics.spacingLarge,
    marginBottom: Metrics.spacingMedium,
  },
  button: {
    flex: 1,
    marginHorizontal: Metrics.spacingSmall,
  },
});

export default CadastrarPelotaoScreen;

