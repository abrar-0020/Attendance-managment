import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from "react-native";

export type TextProps = RNTextProps & {
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
};

// Apple-style type: use the platform system font (SF on iOS, Roboto on
// Android) with real font weights instead of the old Manrope family.
// Old Manrope-* fontFamily values in styles are mapped to weights here,
// so no screen code had to change for the font swap.
export function Text(props: TextProps) {
  const { style, weight, ...otherProps } = props;

  let fontWeight: any = '400';
  if (weight === 'medium') fontWeight = '500';
  else if (weight === 'semibold') fontWeight = '600';
  else if (weight === 'bold') fontWeight = '700';

  let finalStyle: any = {};
  if (style) {
    const flatStyle = StyleSheet.flatten(style);
    const { fontWeight: incomingWeight, fontFamily: incomingFontFamily, ...restStyle } = flatStyle as any;
    finalStyle = restStyle;

    if (incomingFontFamily && !incomingFontFamily.startsWith('Manrope')) {
      finalStyle = { fontFamily: incomingFontFamily, ...finalStyle };
    } else if (incomingFontFamily) {
      if (incomingFontFamily.includes('Bold')) fontWeight = '700';
      else if (incomingFontFamily.includes('SemiBold')) fontWeight = '600';
      else if (incomingFontFamily.includes('Medium')) fontWeight = '500';
    }

    if (!weight && incomingWeight) {
      fontWeight = incomingWeight;
    }
  }

  return <RNText style={[{ fontWeight }, finalStyle]} {...otherProps} />;
}
