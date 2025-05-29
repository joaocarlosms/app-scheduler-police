import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const Button = ({
  title,
  onPress,
  type = 'primary',
  style,
  textStyle,
  disabled = false,
  loading = false,
}) => {
  const getBackgroundColor = () => {
    if (disabled || loading) {
      switch (type) {
        case 'success':
          return Colors.success + '80'; // Add alpha for disabled state
        case 'danger':
          return Colors.danger + '80';
        case 'primary':
        default:
          return Colors.primaryDark + '80';
      }
    }
    switch (type) {
      case 'success':
        return Colors.success;
      case 'danger':
        return Colors.danger;
      case 'primary':
      default:
        return Colors.primaryDark;
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'success':
        return Colors.textOnSuccess;
      case 'danger':
        return Colors.textOnDanger;
      case 'primary':
      default:
        return Colors.textOnPrimary;
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: getBackgroundColor() },
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }, textStyle]}>
          {title.toUpperCase()}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    height: Metrics.buttonHeight,
    borderRadius: Metrics.cornerRadiusMedium,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Metrics.spacingMedium,
    width: '100%',
    marginVertical: Metrics.spacingSmall,
  },
  text: {
    fontSize: 14, // Adjust as needed
    fontWeight: 'bold',
    // fontFamily: Fonts.FontBold, // Add custom font later
  },
});

export default Button;

