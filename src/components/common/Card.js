import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';
import { Metrics } from '../../theme/dimensions';

const Card = ({ children, style }) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Metrics.cornerRadiusMedium,
    padding: Metrics.spacingMedium,
    marginVertical: Metrics.spacingSmall,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.20,
    shadowRadius: 1.41,
    elevation: Metrics.elevationSmall, // Elevation for Android
  },
});

export default Card;

