import { StyleSheet } from 'react-native';
import { Colors, Spacing, FontSize, BorderRadius } from '../constants/theme';

export const quizStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background, alignItems: 'center' },
  frame: { flex: 1, width: '100%', maxWidth: 480 },
  primaryBtn: {
    backgroundColor: Colors.primary, borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md, alignItems: 'center', justifyContent: 'center', minHeight: 54,
  },
  primaryBtnText: { color: Colors.background, fontSize: FontSize.md, fontWeight: '800' },
  btnDisabled: { opacity: 0.4 },
  finePrint: { color: Colors.textMuted, fontSize: FontSize.xs, textAlign: 'center', marginTop: Spacing.sm, lineHeight: 18 },
  errorText: { color: Colors.danger, fontSize: FontSize.sm, marginTop: Spacing.sm, textAlign: 'center' },
});
