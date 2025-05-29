import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Calendar, LocaleConfig } from 'react-native-calendars';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons'; // Using Ionicons and MaterialCommunityIcons
import Button from '../../components/common/Button'; // Assuming a common Button component exists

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
      // Default to today's date in YYYY-MM-DD format
      const today = new Date();
      return today.toISOString().split('T')[0]; 
  });

  const onDayPress = (day) => {
    console.log('Selected day', day);
    setSelectedDate(day.dateString);
    // Here you would typically fetch the service details for the selected date
  };

  const handleResenha = () => {
    console.log(`Abrir Resenha de Serviço para: ${selectedDate}`);
    // navigation.navigate('ResenhaServico', { date: selectedDate });
  };

  const handleExport = () => {
    console.log(`Exportar escala para: ${selectedDate}`);
    // Add export logic here (e.g., generate PDF, share, etc.)
    alert('Funcionalidade de exportar ainda não implementada.');
  };

  const handleCancel = () => {
    console.log('Cancelar ação');
    navigation.goBack(); // Or navigate somewhere else
  };

  // Create the markedDates object for the Calendar
  const markedDates = {
    [selectedDate]: {
      selected: true,
      selectedColor: Colors.selectedDayBackground,
      selectedTextColor: Colors.selectedDayText,
    },
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Escala de Serviço:</Text>

        <Calendar
          style={styles.calendar}
          current={selectedDate} // Control the current visible month via selectedDate or a separate state
          onDayPress={onDayPress}
          markedDates={markedDates}
          monthFormat={'MMM yyyy'} // Format month/year display
          onMonthChange={(month) => {
            console.log('Month changed', month);
            // You might want to update the view or fetch data for the new month
          }}
          hideExtraDays={true}
          firstDay={0} // Sunday as the first day of the week
          enableSwipeMonths={true}
          theme={{
            backgroundColor: Colors.calendarBackground,
            calendarBackground: Colors.calendarBackground,
            textSectionTitleColor: Colors.dayHeaderTextColor,
            selectedDayBackgroundColor: Colors.selectedDayBackground,
            selectedDayTextColor: Colors.selectedDayText,
            todayTextColor: Colors.todayText,
            dayTextColor: Colors.textPrimary,
            textDisabledColor: '#d9e1e8', // Color for days outside the month
            dotColor: Colors.primary, // Example color for event dots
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
            'stylesheet.calendar.header': { // Custom styles for header
                week: {
                    marginTop: Platform.OS === 'ios' ? 6 : 2,
                    flexDirection: 'row',
                    justifyContent: 'space-around'
                }
            }
          }}
        />

        <View style={styles.serviceSection}>
          <Text style={styles.sectionTitle}>Serviço dessa data:</Text>
          <TouchableOpacity style={styles.resenhaButton} onPress={handleResenha}>
            <MaterialCommunityIcons 
                name="text-box-outline" // Icon similar to prototype
                size={20} 
                color={Colors.resenhaButtonIcon} 
                style={styles.resenhaIcon}
            />
            <Text style={styles.resenhaButtonText}>RESENHA DE SERVIÇO</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomButtonsContainer}>
          {/* Assuming Button component accepts style overrides and type/color props */}
          <Button
            title="EXPORTAR"
            onPress={handleExport}
            style={[styles.actionButton, { backgroundColor: Colors.buttonExportBackground }]}
            textStyle={styles.actionButtonText}
            // Add icon prop if your Button component supports it
            // leftIcon={<Ionicons name="download-outline" size={20} color={Colors.buttonText} />} 
          />
          <Button
            title="CANCELAR"
            onPress={handleCancel}
            style={[styles.actionButton, { backgroundColor: Colors.buttonCancelBackground }]}
            textStyle={styles.actionButtonText}
          />
        </View>
      </View>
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
    paddingHorizontal: Metrics.spacingMedium,
    paddingTop: Metrics.spacingMedium,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingMedium,
  },
  calendar: {
    borderWidth: Metrics.borderWidth,
    borderColor: '#E0E0E0', // Light border for the calendar
    borderRadius: Metrics.cornerRadiusMedium,
    marginBottom: Metrics.spacingLarge,
    // Height adjustment might be needed depending on content
  },
  serviceSection: {
    marginBottom: Metrics.spacingLarge,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.textPrimary,
    marginBottom: Metrics.spacingMedium,
  },
  resenhaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.resenhaButtonBackground,
    borderWidth: Metrics.borderWidth,
    borderColor: Colors.resenhaButtonBorder,
    borderRadius: Metrics.cornerRadiusSmall,
    paddingVertical: Metrics.spacingMedium,
    paddingHorizontal: Metrics.spacingMedium,
    justifyContent: 'center',
  },
  resenhaIcon: {
      marginRight: Metrics.spacingSmall,
  },
  resenhaButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.resenhaButtonText,
  },
  bottomButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Metrics.spacingSmall, // Slight horizontal padding for buttons
    marginTop: 'auto', // Push buttons to the bottom
    paddingBottom: Metrics.spacingMedium, // Padding at the very bottom
  },
  actionButton: {
    flex: 1, // Make buttons take equal width
    marginHorizontal: Metrics.spacingSmall,
    borderRadius: Metrics.cornerRadiusMedium,
    height: Metrics.buttonHeight,
    justifyContent: 'center', // Center text vertically
    alignItems: 'center', // Center text horizontally
  },
  actionButtonText: {
    color: Colors.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default EscalaServicoScreen;
