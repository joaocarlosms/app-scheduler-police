import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Metrics = {
  screenWidth: width,
  screenHeight: height,

  spacingXSmall: 4,
  spacingSmall: 12,
  spacingMedium: 16,
  spacingLarge: 24,
  spacingXLarge: 50,

  cornerRadiusSmall: 4,
  cornerRadiusMedium: 8,
  cornerRadiusLarge: 16,

  elevationSmall: 2,
  elevationMedium: 4,
  elevationLarge: 8,

  buttonHeight: 48,
  inputHeight: 50,
};

