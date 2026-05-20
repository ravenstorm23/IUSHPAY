import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';

interface Props {
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
  weight?: 'regular' | 'semibold' | 'bold' | 'black';
}

export default function AppText({ children, style, weight = 'regular' }: Props) {
  const fontFamily = {
    regular:  'Poppins_400Regular',
    semibold: 'Poppins_600SemiBold',
    bold:     'Poppins_700Bold',
    black:    'Poppins_900Black',
  }[weight];

  return (
    <Text style={[{ fontFamily }, style]}>
      {children}
    </Text>
  );
}