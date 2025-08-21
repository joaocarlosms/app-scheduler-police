import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ScrollView,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { MaterialCommunityIcons } from '@expo/vector-icons'; // Using MaterialCommunityIcons
import Button from '../../components/common/Button';

// Mock de dados de escalas (simulando dados do backend)
const mockEscalas = {
  '2025-08-21': {
    data: '2025-08-21',
    instrucao: 'Revisão de procedimentos operacionais',
    uniformePelotao: '5º A',
    pmAssignments: {
      '1': { pmId: '1', pmNome: 'Sgt Silva', vtr: '8901', tipo: 'servico' },
      '2': { pmId: '2', pmNome: 'Cb Santos', vtr: '8901', tipo: 'servico' },
      '3': { pmId: '3', pmNome: 'Sd Costa', vtr: '8902', tipo: 'servico' },
      '4': { pmId: '4', pmNome: 'Sd Oliveira', vtr: '8902', tipo: 'servico' },
      '5': { pmId: '5', pmNome: 'Cb Lima', tipo: 'disposicao', disposicaoTipo: 'matutina' },
      '6': { pmId: '6', pmNome: 'Sd Pereira', tipo: 'afastamento', afastamentoTipo: 'ferias' }
    }
  },
  '2025-08-22': {
    data: '2025-08-22',
    instrucao: 'Treinamento tático',
    uniformePelotao: '5º A',
    pmAssignments: {
      '1': { pmId: '1', pmNome: 'Sgt Pereira', vtr: '8903', tipo: 'servico' },
      '2': { pmId: '2', pmNome: 'Cb Lima', vtr: '8903', tipo: 'servico' },
      '7': { pmId: '7', pmNome: 'Ten Silva', tipo: 'disposicao', disposicaoTipo: 'EM' }
    }
  }
};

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

  const onDayPress = (day) => {
    setSelectedDate(day.dateString);
    const escalaData = mockEscalas[day.dateString];
    setSelectedEscala(escalaData);
  };

  const handleExport = () => {
    if (!selectedEscala) {
      alert('Não há escala para exportar nesta data');
      return;
    }
    console.log('Exportar escala:', selectedDate);
    alert('Funcionalidade de exportar em desenvolvimento');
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
    ...Object.keys(mockEscalas).reduce((acc, date) => ({
      ...acc,
      [date]: {
        marked: true,
        dotColor: Colors.selectedDayBackground
      }
    }), {})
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
    Object.entries(selectedEscala.pmAssignments).forEach(([pmId, assignment]) => {
      if (assignment?.vtr) {
        if (!vtrGroups[assignment.vtr]) {
          vtrGroups[assignment.vtr] = [];
        }
        vtrGroups[assignment.vtr].push(assignment);
      }
    });

    return Object.entries(vtrGroups).map(([vtr, assignments]) => (
      <View key={vtr} style={styles.vtrGroup}>
        <Text style={styles.vtrTitle}>#{vtr}</Text>
        {assignments.map((assignment) => (
          <Text key={assignment.pmId} style={styles.pmText}>{assignment.pmNome}</Text>
        ))}
      </View>
    ));
  };

  const renderDisposicao = () => {
    if (!selectedEscala) return null;

    const disposicoes = [
      { title: 'A disposição da matutina:', pms: [] },
      { title: 'A disposição da vespertina:', pms: [] },
      { title: 'A disposição da noturna:', pms: [] },
      { title: 'A disposição da Base AEP:', pms: [] },
      { title: 'A disposição do EM:', pms: [] },
      { title: 'A disposição em Missão:', pms: [] },
    ];

    Object.values(selectedEscala.pmAssignments)
      .filter(assignment => assignment?.tipo === 'disposicao')
      .forEach(assignment => {
        const index = disposicoes.findIndex(d => 
          d.title.toLowerCase().includes(assignment.disposicaoTipo?.toLowerCase() || ''));
        if (index !== -1) {
          disposicoes[index].pms.push(assignment);
        }
      });

    return disposicoes.map((disposicao, index) => (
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
    if (!selectedEscala) return null;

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

    Object.values(selectedEscala.pmAssignments)
      .filter(assignment => assignment?.tipo === 'afastamento')
      .forEach(assignment => {
        const index = afastamentos.findIndex(a => 
          a.title.toLowerCase().includes(assignment.afastamentoTipo?.toLowerCase() || ''));
        if (index !== -1) {
          afastamentos[index].pms.push(assignment);
        } else {
          afastamentos[afastamentos.length - 1].pms.push(assignment);
        }
      });

    return afastamentos.map((afastamento, index) => (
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
    if (!selectedEscala) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhuma escala cadastrada para esta data</Text>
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
          <Text style={styles.infoText}>Uniforme: {selectedEscala.uniformePelotao}</Text>
          <Text style={styles.infoText}>Instrução: {selectedEscala.instrucao}</Text>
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
          title="EXPORTAR"
          onPress={handleExport}
          style={[styles.actionButton, { backgroundColor: Colors.buttonExportBackground }]}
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Metrics.spacingLarge,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 16,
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
