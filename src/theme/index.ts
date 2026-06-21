import {MD3LightTheme} from 'react-native-paper';

export const PRIMARY_COLOR = '#1e3a8a';
export const PRIMARY_RGB = '30, 58, 138';
export const PRIMARY_CONTAINER = '#dbeafe';

export const appTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: PRIMARY_COLOR,
    primaryContainer: PRIMARY_CONTAINER,
    secondary: PRIMARY_COLOR,
  },
};
