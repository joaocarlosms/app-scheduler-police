import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Using MaterialCommunityIcons
import Button from '../../components/common/Button';
import { EscalaService } from '../../services/EscalaService';
import { ExportService } from '../../services/ExportService';

const Colors = {
  background: '#FFFF', // Approximate background from prototype
  textPrimary: '#333333',
  textSecondary: '#555555',
  calendarBackground: '#FFFFFF',
  selectedDayBackground: '#333333',
  selectedDayText: '#FFFFFF',
  todayText: '#007AFF', // Example color for today's date
  arrowColor: '#333333',
  monthTextColor: '#333333',
  dayHeaderTextColor: '#888888',
  buttonExportBackground: '#1E7E34', // Green for Export
  buttonCancelBackground: '#A62C2C', // Red for Cancel
  buttonText: '#FFFFFF',
  resenhaButtonBackground: '#FFFFFF',
  resenhaButtonBorder: '#333333',
  resenhaButtonText: '#333333',
  resenhaButtonIcon: '#333333',
};

const Metrics = {
  spacingSmall: 8,
  spacingMedium: 16,
  spacingLarge: 24,
  cornerRadiusSmall: 4,
  cornerRadiusMedium: 8,
  borderWidth: 1,
  buttonHeight: 48,
};

LocaleConfig.locales['pt-br'] = {
  monthNames: [
    'Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
  ],
  monthNamesShort: ['Jan.','Fev.','Mar','Abr','Mai','Jun','Jul.','Ago','Set.','Out.','Nov.','Dez.'],
  dayNames: ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],
  dayNamesShort: ['Dom','Seg','Ter','Qua','Qui','Sex','Sab'],
  today: 'Hoje'
};
LocaleConfig.defaultLocale = 'pt-br';

const EscalaServicoScreen = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [selectedEscala, setSelectedEscala] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [escalasDisponiveis, setEscalasDisponiveis] = useState({});

  // Carregar escalas disponíveis quando a tela carregar
  useEffect(() => {
    carregarEscalasDisponiveis();
    
    // Listener para recarregar quando a tela ganhar foco
    const unsubscribe = navigation.addListener('focus', () => {
      console.log('🔄 Tela de visualização ganhou foco - Recarregando escalas...');
      carregarEscalasDisponiveis();
    });

    return unsubscribe;
  }, [navigation]);

  // Carregar escala quando data selecionada mudar
  useEffect(() => {
    carregarEscalaDaData(selectedDate);
  }, [selectedDate]);

  const carregarEscalasDisponiveis = async () => {
    try {
      console.log('📋 Carregando lista de escalas disponíveis...');
      
      // Simplificar: não carregar lista de escalas para marcação no calendário
      // Isso evita problemas de índices do Firebase
      // O usuário pode clicar em qualquer data e verificar se há escala
      console.log('✅ Calendário carregado - clique em uma data para verificar se há escala');
      
    } catch (error) {
      console.error('❌ Erro ao carregar escalas disponíveis:', error);
      // Continuar sem marcar datas no calendário
    }
  };

  const carregarEscalaDaData = async (data) => {
    try {
      setLoading(true);
      console.log(`🔍 Carregando escala para ${data}...`);
      
      const escala = await EscalaService.buscarEscalaPorData(data);
      setSelectedEscala(escala);
      
      if (escala) {
        console.log('✅ Escala carregada:', escala.id);
      } else {
        console.log('📭 Nenhuma escala encontrada para esta data');
      }
      
    } catch (error) {
      console.error('❌ Erro ao carregar escala:', error);
      Alert.alert('Erro', 'Não foi possível carregar a escala desta data.');
    } finally {
      setLoading(false);
    }
  };

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
  };

  const handleExport = async () => {
    if (!selectedEscala) {
      Alert.alert('Aviso', 'Não há escala para exportar nesta data');
      return;
    }
    
    try {
      console.log('📄 Iniciando exportação da escala:', selectedDate);
      setExporting(true);
      
      // Exportar usando o serviço
      await ExportService.exportarEscalaPDF(selectedEscala);
      
    } catch (error) {
      console.error('❌ Erro na exportação:', error);
      Alert.alert(
        'Erro',
        'Não foi possível exportar a escala. Tente novamente.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setExporting(false);
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  // Create the markedDates object for the Calendar
  const markedDates = {
    [selectedDate]: {
      selected: true,
      selectedColor: Colors.selectedDayBackground,
      selectedTextColor: Colors.selectedDayText,
    },
    // Não marcar outras datas para evitar queries complexas no Firebase
    // O usuário pode clicar em qualquer data para verificar se há escala
  };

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
    if (!selectedEscala) return null;

    const vtrGroups = {};
    
    // Organizar PMs por VTR a partir dos assignments
    Object.entries(selectedEscala.pmAssignments || {}).forEach(([pmId, assignment]) => {
      if (assignment?.vtr && assignment?.tipo === 'servico') {
        if (!vtrGroups[assignment.vtr]) {
          vtrGroups[assignment.vtr] = [];
        }
        
        // Buscar dados do PM na lista de selecionados
        const pmData = selectedEscala.pmsSelecionados?.find(pm => pm.id === pmId);
        if (pmData) {
          vtrGroups[assignment.vtr].push({
            ...assignment,
            pmNome: `${pmData.posto || pmData.postoGraduacao} ${pmData.nome}`
          });
        }
      }
    });

    if (Object.keys(vtrGroups).length === 0) {
      return <Text style={styles.emptyText}>Nenhum PM em serviço</Text>;
    }

    return Object.entries(vtrGroups).map(([vtr, assignments]) => (
      <View key={vtr} style={styles.vtrGroup}>
        <Text style={styles.vtrTitle}>#{vtr}</Text>
        {assignments.map((assignment, index) => (
          <Text key={index} style={styles.pmText}>{assignment.pmNome}</Text>
        ))}
      </View>
    ));
  };

  const renderDisposicao = () => {
    if (!selectedEscala) return null;

    const disposicaoTypes = {
      'Matutina': { title: 'A disposição da matutina:', pms: [] },
      'Vespertina': { title: 'A disposição da vespertina:', pms: [] },
      'Noturna': { title: 'A disposição da noturna:', pms: [] },
      'Base AEP': { title: 'A disposição da Base AEP:', pms: [] },
      'EM': { title: 'A disposição do EM:', pms: [] },
      'Em Missão': { title: 'A disposição em Missão:', pms: [] },
    };

    // Buscar PMs à disposição a partir dos assignments e tipos de disposição
    Object.entries(selectedEscala.pmAssignments || {}).forEach(([pmId, assignment]) => {
      if (assignment?.tipo === 'disposicao') {
        const tipoDisposicao = selectedEscala.pmDisposicaoTypes?.[pmId];
        const pmData = selectedEscala.pmsSelecionados?.find(pm => pm.id === pmId);
        
        if (tipoDisposicao && pmData && disposicaoTypes[tipoDisposicao]) {
          disposicaoTypes[tipoDisposicao].pms.push({
            pmId,
            pmNome: `${pmData.posto || pmData.postoGraduacao} ${pmData.nome}`
          });
        }
      }
    });

    return Object.values(disposicaoTypes).map((disposicao, index) => (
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
    ));
  };

  const renderAfastamentos = () => {
    if (!selectedEscala || !selectedEscala.pmsAfastados) return null;

    const tiposAfastamento = {
      'FERIAS': { title: 'FÉRIAS:', pms: [] },
      'LP': { title: 'LP:', pms: [] },
      'COMPENSACAO_MENSAL': { title: 'Compensação Mensal:', pms: [] },
      'DS': { title: 'DS:', pms: [] },
      'CONVALESCENCA_MEDICA': { title: 'Convalescença médica:', pms: [] },
      'LTS': { title: 'LTS:', pms: [] },
      'DOACAO_SANGUE': { title: 'Doação de sangue:', pms: [] },
      'CURSO': { title: 'Curso:', pms: [] },
      'EAP': { title: 'EAP:', pms: [] },
      'PAAPM': { title: 'PAAPM:', pms: [] },
      'OUTROS': { title: 'Outros em Geral:', pms: [] },
    };

    // Função para mapear tipo específico de afastamento para categoria
    const mapearTipoAfastamentoParaCategoria = (tipoAfastamento) => {
      if (!tipoAfastamento) return 'OUTROS';
      
      const tipoNormalizado = tipoAfastamento.toUpperCase()
        .replace(/[ÀÁÂÃÄÅ]/g, 'A')
        .replace(/[ÉÈÊË]/g, 'E')
        .replace(/[ÍÌÎÏ]/g, 'I')
        .replace(/[ÓÒÔÕÖ]/g, 'O')
        .replace(/[ÚÙÛÜ]/g, 'U')
        .replace(/[Ç]/g, 'C')
        .replace(/[\s\-_]/g, '_');

      if (tipoNormalizado.includes('FERIAS')) return 'FERIAS';
      if (tipoNormalizado.includes('LP') || tipoNormalizado.includes('LICENCA_PREMIO')) return 'LP';
      if (tipoNormalizado.includes('COMPENSACAO') || tipoNormalizado.includes('MENSAL')) return 'COMPENSACAO_MENSAL';
      if (tipoNormalizado.includes('DS') || tipoNormalizado.includes('DISPENSA_SERVICO')) return 'DS';
      if (tipoNormalizado.includes('CONVALESCENCA') || tipoNormalizado.includes('MEDICA') || 
          tipoNormalizado.includes('LICENCA_MEDICA')) return 'CONVALESCENCA_MEDICA';
      if (tipoNormalizado.includes('LTS') || tipoNormalizado.includes('LICENCA_TRATAMENTO_SAUDE') ||
          tipoNormalizado.includes('TRATAMENTO_SAUDE')) return 'LTS';
      if (tipoNormalizado.includes('DOACAO') || tipoNormalizado.includes('SANGUE')) return 'DOACAO_SANGUE';
      if (tipoNormalizado.includes('CURSO') || tipoNormalizado.includes('CAPACITACAO') ||
          tipoNormalizado.includes('TREINAMENTO')) return 'CURSO';
      if (tipoNormalizado.includes('EAP') || tipoNormalizado.includes('ESCOLAR')) return 'EAP';
      if (tipoNormalizado.includes('PAAPM')) return 'PAAPM';
      
      return 'OUTROS';
    };

    // Função para mapear status genérico (fallback)
    const mapearStatusParaTipo = (status) => {
      if (!status) return 'OUTROS';
      
      const statusNormalizado = status.toUpperCase()
        .replace(/[ÀÁÂÃÄÅ]/g, 'A')
        .replace(/[ÉÈÊË]/g, 'E')
        .replace(/[ÍÌÎÏ]/g, 'I')
        .replace(/[ÓÒÔÕÖ]/g, 'O')
        .replace(/[ÚÙÛÜ]/g, 'U')
        .replace(/[Ç]/g, 'C')
        .replace(/[\s\-_]/g, '_');

      if (statusNormalizado.includes('FERIAS')) return 'FERIAS';
      if (statusNormalizado === 'LP' || statusNormalizado.includes('LP')) return 'LP';
      if (statusNormalizado.includes('COMPENSACAO') || statusNormalizado.includes('MENSAL')) return 'COMPENSACAO_MENSAL';
      if (statusNormalizado === 'DS' || statusNormalizado.includes('DS')) return 'DS';
      if (statusNormalizado.includes('CONVALESCENCA') || statusNormalizado.includes('MEDICA')) return 'CONVALESCENCA_MEDICA';
      if (statusNormalizado === 'LTS' || statusNormalizado.includes('LTS') || 
          statusNormalizado.includes('LICENCA_TRATAMENTO_SAUDE') ||
          statusNormalizado.includes('LICENCA_TRATAMENTO') ||
          statusNormalizado.includes('TRATAMENTO_SAUDE')) return 'LTS';
      if (statusNormalizado.includes('DOACAO') || statusNormalizado.includes('SANGUE')) return 'DOACAO_SANGUE';
      if (statusNormalizado.includes('CURSO')) return 'CURSO';
      if (statusNormalizado.includes('EAP')) return 'EAP';
      if (statusNormalizado.includes('PAAPM')) return 'PAAPM';
      
      return 'OUTROS';
    };

    // Distribuir PMs afastados nas categorias apropriadas
    if (selectedEscala.pmsAfastados && selectedEscala.pmsAfastados.length > 0) {
      selectedEscala.pmsAfastados.forEach(pm => {
        let tipoAfastamento = 'OUTROS';
        
        // Priorizar dados específicos de afastamento se disponível
        if (pm.afastamento && pm.afastamento.tipo) {
          tipoAfastamento = mapearTipoAfastamentoParaCategoria(pm.afastamento.tipo);
        } else {
          // Fallback para status genérico
          tipoAfastamento = mapearStatusParaTipo(pm.status);
        }
        
        if (tiposAfastamento[tipoAfastamento]) {
          tiposAfastamento[tipoAfastamento].pms.push({
            pmId: pm.id,
            pmNome: `${pm.posto || pm.postoGraduacao} ${pm.nome}`
          });
        }
      });
    }

    return Object.values(tiposAfastamento).map((afastamento, index) => (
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
    ));
  };

  const renderEscalaDetails = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.selectedDayBackground} />
          <Text style={styles.loadingText}>Carregando escala...</Text>
        </View>
      );
    }

    if (!selectedEscala) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhuma escala cadastrada para esta data</Text>
          <Text style={styles.emptySubtext}>
            Clique em diferentes datas no calendário para verificar se há escalas cadastradas ou crie uma nova escala.
          </Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.escalaContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>RESENHA DE SERVIÇO</Text>
          <Text style={styles.subTitle}>1a CAEP - 1º PEL AEP</Text>
          <Text style={styles.dateText}>Data: {formatDate(selectedEscala.data)}</Text>
          <Text style={styles.infoText}>Turno: 07h00 às 19h00</Text>
          <Text style={styles.infoText}>
            Uniforme: {selectedEscala.uniformePelotao || 'Não informado'}
          </Text>
          <Text style={styles.infoText}>
            Instrução: {selectedEscala.instrucao || 'Não informada'}
          </Text>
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
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Escala de Serviço:</Text>
      
      <Calendar
        style={styles.calendar}
        current={selectedDate}
        onDayPress={onDayPress}
        markedDates={markedDates}
        monthFormat={'MMM yyyy'}
        hideExtraDays={true}
        firstDay={0}
        enableSwipeMonths={true}
        theme={{
          backgroundColor: Colors.calendarBackground,
          calendarBackground: Colors.calendarBackground,
          textSectionTitleColor: Colors.dayHeaderTextColor,
          selectedDayBackgroundColor: Colors.selectedDayBackground,
          selectedDayTextColor: Colors.selectedDayText,
          todayTextColor: Colors.todayText,
          dayTextColor: Colors.textPrimary,
          textDisabledColor: '#d9e1e8',
          dotColor: Colors.primary,
          selectedDotColor: Colors.selectedDayText,
          arrowColor: Colors.arrowColor,
          monthTextColor: Colors.monthTextColor,
          indicatorColor: Colors.textPrimary,
          textDayFontWeight: '300',
          textMonthFontWeight: 'bold',
          textDayHeaderFontWeight: '500',
          textDayFontSize: 16,
          textMonthFontSize: 16,
          textDayHeaderFontSize: 14,
          'stylesheet.calendar.header': {
            week: {
              marginTop: Platform.OS === 'ios' ? 6 : 2,
              flexDirection: 'row',
              justifyContent: 'space-around'
            }
          }
        }}
      />

      {renderEscalaDetails()}

      <View style={styles.bottomButtonsContainer}>
        <Button
          title={exporting ? "EXPORTANDO..." : "EXPORTAR"}
          onPress={handleExport}
          disabled={exporting || !selectedEscala}
          style={[
            styles.actionButton, 
            { 
              backgroundColor: exporting || !selectedEscala ? '#999' : Colors.buttonExportBackground,
              opacity: exporting || !selectedEscala ? 0.7 : 1 
            }
          ]}
          textStyle={styles.actionButtonText}
        />
        <Button
          title="CANCELAR"
          onPress={handleCancel}
          style={[styles.actionButton, { backgroundColor: Colors.buttonCancelBackground }]}
          textStyle={styles.actionButtonText}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Metrics.spacingMedium,
    paddingTop: Metrics.spacingMedium,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingMedium,
  },
  calendar: {
    borderWidth: Metrics.borderWidth,
    borderColor: '#E0E0E0',
    borderRadius: Metrics.cornerRadiusMedium,
    marginBottom: Metrics.spacingLarge,
  },
  escalaContainer: {
    flex: 1,
    padding: Metrics.spacingMedium,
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
  emptyContainer: {
    flex: 1,
    padding: Metrics.spacingLarge,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: Metrics.cornerRadiusMedium,
    marginBottom: Metrics.spacingMedium,
  },
  emptyText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#666',
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Metrics.spacingSmall,
    marginTop: 'auto',
    paddingBottom: Metrics.spacingMedium,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: Metrics.spacingSmall,
    borderRadius: Metrics.cornerRadiusMedium,
    height: Metrics.buttonHeight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: Colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Metrics.spacingMedium,
  },
  buttonExport: {
    backgroundColor: Colors.buttonExportBackground,
    borderRadius: Metrics.cornerRadiusSmall,
    flex: 1,
    marginRight: Metrics.spacingSmall,
  },
  buttonCancel: {
    backgroundColor: Colors.buttonCancelBackground,
    borderRadius: Metrics.cornerRadiusSmall,
    flex: 1,
  },
  buttonTitle: {
    color: Colors.buttonText,
    fontWeight: 'bold',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    padding: Metrics.spacingLarge,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: Metrics.cornerRadiusMedium,
    marginBottom: Metrics.spacingMedium,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },
  escalaContainer: {
    marginTop: Metrics.spacingMedium,
    padding: Metrics.spacingMedium,
    borderRadius: Metrics.cornerRadiusMedium,
    backgroundColor: '#F9F9F9',
    borderWidth: Metrics.borderWidth,
    borderColor: '#E0E0E0',
  },
  servicoItem: {
    marginBottom: Metrics.spacingMedium,
  },
  servicoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Metrics.spacingSmall,
  },
  servicoTipo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
  },
  servicoHorario: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  servicoText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  boldText: {
    fontWeight: 'bold',
  },
  observacoesContainer: {
    marginTop: Metrics.spacingMedium,
  },
  observacoesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingSmall,
  },
  observacoesText: {
    fontSize: 16,
    color: Colors.textPrimary,
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Metrics.spacingMedium,
  },
  actionButton: {
    borderRadius: Metrics.cornerRadiusSmall,
    flex: 1,
    marginHorizontal: Metrics.spacingSmall,
    paddingVertical: Metrics.spacingMedium,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: Colors.buttonText,
    fontWeight: 'bold',
    fontSize: 16,
  }
});

export default EscalaServicoScreen;
