import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const PreviewEscalaScreen = ({ route, navigation }) => {
  const { escalaData } = route.params;
  const { data, instrucao, uniformePelotao, pmAssignments } = escalaData;

  const formatDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR');
  };

  const renderSection = (title, content) => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {content}
    </View>
  );

  const renderEmServico = () => {
    const vtrGroups = {};
    Object.entries(pmAssignments).forEach(([pmId, assignment]) => {
      if (assignment?.vtr) {
        if (!vtrGroups[assignment.vtr]) {
          vtrGroups[assignment.vtr] = [];
        }
        vtrGroups[assignment.vtr].push(assignment);
      }
    });

    return Object.entries(vtrGroups).map(([vtr, assignments], index) => (
      <View key={vtr} style={styles.vtrGroup}>
        <Text style={styles.vtrTitle}>#{vtr}</Text>
        {assignments.map((assignment, idx) => (
          <Text key={idx} style={styles.pmText}>{assignment.pmNome}</Text>
        ))}
      </View>
    ));
  };

  const renderDisposicao = () => {
    const disposicoes = [
      { title: 'A disposição da matutina:', pms: [] },
      { title: 'A disposição da vespertina:', pms: [] },
      { title: 'A disposição da noturna:', pms: [] },
      { title: 'A disposição da Base AEP:', pms: [] },
      { title: 'A disposição do EM:', pms: [] },
      { title: 'A disposição em Missão:', pms: [] },
    ];

    Object.entries(pmAssignments)
      .filter(([_, assignment]) => assignment?.tipo === 'disposicao')
      .forEach(([_, assignment]) => {
        // Por enquanto, vamos adicionar todos na primeira categoria
        // Você pode adicionar um campo 'tipoDisposicao' no assignment depois
        disposicoes[0].pms.push(assignment);
      });

    return (
      <>
        {disposicoes.map((disposicao, index) => (
          <View key={index} style={styles.disposicaoGroup}>
            <Text style={styles.disposicaoTitle}>{disposicao.title}</Text>
            {disposicao.pms.length > 0 ? (
              disposicao.pms.map((pm) => (
                <Text key={pm.pmId} style={styles.pmText}>{pm.pmNome}</Text>
              ))
            ) : (
              <Text style={styles.emptyText}>Nenhum PM</Text>
            )}
          </View>
        ))}
      </>
    );
  };

  const renderAfastamentos = () => {
    const afastamentos = [
      { title: 'FÉRIAS:', pms: [] },
      { title: 'LP:', pms: [] },
      { title: 'Compensação Mensal:', pms: [] },
      { title: 'DS:', pms: [] },
      { title: 'Convalescença médica:', pms: [] },
      { title: 'LTS:', pms: [] },
      { title: 'Doação de sangue:', pms: [] },
      { title: 'Curso:', pms: [] },
      { title: 'EAP:', pms: [] },
      { title: 'PAAPM:', pms: [] },
      { title: 'Outros em Geral:', pms: [] },
    ];

    return (
      <>
        {afastamentos.map((afastamento, index) => (
          <View key={index} style={styles.afastamentoGroup}>
            <Text style={styles.disposicaoTitle}>{afastamento.title}</Text>
            {afastamento.pms.length > 0 ? (
              afastamento.pms.map((pm) => (
                <Text key={pm.pmId} style={styles.pmText}>{pm.pmNome}</Text>
              ))
            ) : (
              <Text style={styles.emptyText}>Nenhum PM</Text>
            )}
          </View>
        ))}
      </>
    );
  };

  const renderCompensacaoHoras = () => {
    return (
      <View style={styles.compensacaoGroup}>
        <Text style={styles.compensacaoTitle}>Missão de Patrulhamento:</Text>
        <Text style={styles.compensacaoText}>Nenhum</Text>
      </View>
    );
  };

  const renderMapaForca = () => {
    const efetivo = [
      { categoria: 'VTR', quantidade: '03' },
      { categoria: 'Oficial', quantidade: '02' },
      { categoria: 'Subten/Sgt', quantidade: '02' },
      { categoria: 'Cb/Sd', quantidade: '02' },
    ];

    return (
      <View style={styles.mapaForcaContainer}>
        {efetivo.map((item, index) => (
          <View key={index} style={styles.mapaForcaItem}>
            <Text style={styles.mapaForcaQuantidade}>{item.quantidade}</Text>
            <Text style={styles.mapaForcaCategoria}>- {item.categoria}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>RESENHA DE SERVIÇO</Text>
          <Text style={styles.subTitle}>1a CAEP - 1º PEL AEP</Text>
          <Text style={styles.dateText}>Data: {formatDate(data)}</Text>
          <Text style={styles.infoText}>Turno: 07h00 às 19h00</Text>
          <Text style={styles.infoText}>Uniforme: {uniformePelotao}</Text>
          <Text style={styles.infoText}>Instrução: {instrucao}</Text>
        </View>

        {renderSection('Em Serviço:', 
          <View style={styles.emServicoContainer}>
            {renderEmServico()}
          </View>
        )}

        {renderSection('À disposição:', 
          <View style={styles.disposicaoContainer}>
            {renderDisposicao()}
          </View>
        )}

        {renderSection('Afastamentos:', 
          <View style={styles.afastamentosContainer}>
            {renderAfastamentos()}
          </View>
        )}

        {renderSection('Compensação de horas:', 
          <View style={styles.compensacaoContainer}>
            {renderCompensacaoHoras()}
          </View>
        )}

        {renderSection('Mapa Força:', 
          <View style={styles.mapaForcaWrapper}>
            {renderMapaForca()}
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.editButton]}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>EDITAR</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.confirmButton]}
            onPress={() => {
              // Aqui você pode implementar a lógica para salvar definitivamente a escala
              navigation.navigate('Home');
            }}
          >
            <Text style={styles.buttonText}>CONFIRMAR</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
    padding: Metrics.spacingLarge,
  },
  header: {
    alignItems: 'center',
    marginBottom: Metrics.spacingLarge,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    marginBottom: 4,
  },
  section: {
    marginBottom: Metrics.spacingLarge,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  emServicoContainer: {
    gap: Metrics.spacingMedium,
  },
  vtrGroup: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  vtrTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  pmText: {
    fontSize: 14,
    marginBottom: 4,
  },
  disposicaoContainer: {
    gap: Metrics.spacingMedium,
  },
  disposicaoGroup: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  disposicaoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  afastamentosContainer: {
    gap: Metrics.spacingMedium,
  },
  afastamentoGroup: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  compensacaoContainer: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  compensacaoGroup: {
    marginBottom: 8,
  },
  compensacaoTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  compensacaoText: {
    fontSize: 14,
    color: '#666',
  },
  mapaForcaWrapper: {
    backgroundColor: '#fff',
    padding: Metrics.spacingMedium,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  mapaForcaContainer: {
    gap: 8,
  },
  mapaForcaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mapaForcaQuantidade: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  mapaForcaCategoria: {
    fontSize: 14,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: Metrics.spacingMedium,
    marginTop: Metrics.spacingLarge,
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: Colors.warning || '#ffc107',
  },
  confirmButton: {
    backgroundColor: Colors.success || '#28a745',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PreviewEscalaScreen;
