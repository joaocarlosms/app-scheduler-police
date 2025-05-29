import React from 'react';
import { View, TextInput, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const StandardTextInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  error,
  style,
  inputStyle,
  ...props
}) => {
  return (
    <View style={[styles.container, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={[styles.input, error ? styles.inputError : {}, inputStyle]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textHint}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        {...props}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Metrics.spacingMedium,
  },
  label: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: Metrics.spacingXSmall,
    // fontFamily: Fonts.FontRegular, // Add custom font later
  },
  input: {
    height: Metrics.inputHeight,
    backgroundColor: Colors.inputBackground,
    borderRadius: Metrics.cornerRadiusMedium,
    paddingHorizontal: Metrics.spacingMedium,
    fontSize: 14,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.inputBackground, // Default border color
    // fontFamily: Fonts.FontRegular, // Add custom font later
  },
  inputError: {
    borderColor: Colors.danger, // Highlight border on error
  },
  errorText: {
    color: Colors.danger,
    fontSize: 12,
    marginTop: Metrics.spacingXSmall,
    // fontFamily: Fonts.FontRegular, // Add custom font later
  },
});

export default StandardTextInput;

