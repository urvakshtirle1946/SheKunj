import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronDown } from 'lucide-react-native';
import { theme } from '../theme/theme';

interface HeaderProps {
  currentPerson: string;
  onPressSwitcher: () => void;
}

export const Header = ({ currentPerson, onPressSwitcher }: HeaderProps) => {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SHEKUNJ</Text>
      <TouchableOpacity style={styles.switcher} onPress={onPressSwitcher}>
        <Text style={styles.personText}>{currentPerson}</Text>
        <ChevronDown size={14} color={theme.colors.black} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.background,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  logo: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
    color: theme.colors.black,
  },
  switcher: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  personText: {
    ...(theme.typography.captionMedium as object),
    marginRight: 4,
    color: theme.colors.black,
  },
});
