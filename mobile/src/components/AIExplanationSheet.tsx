import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { X } from 'lucide-react-native';
import { theme } from '../theme/theme';

interface AIExplanationSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  explanation: string;
}

export const AIExplanationSheet = ({ visible, onClose, title, explanation }: AIExplanationSheetProps) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>AI Insight</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={theme.colors.black} />
            </TouchableOpacity>
          </View>
          
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.subtitle}>{title}</Text>
            <Text style={styles.explanationText}>{explanation}</Text>
            
            <View style={styles.dataCard}>
              <Text style={styles.cardLabel}>Confidence Score</Text>
              <Text style={styles.cardValue}>94%</Text>
            </View>

            <TouchableOpacity style={styles.actionButton} onPress={onClose}>
              <Text style={styles.actionText}>Understood</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    minHeight: '60%',
    maxHeight: '80%',
    paddingBottom: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  title: {
    ...(theme.typography.h3 as object),
    color: theme.colors.black,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    padding: theme.spacing.lg,
  },
  subtitle: {
    ...(theme.typography.h2 as object),
    marginBottom: theme.spacing.md,
    color: theme.colors.black,
  },
  explanationText: {
    ...(theme.typography.body as object),
    color: theme.colors.textSecondary,
    lineHeight: 26,
    marginBottom: theme.spacing.xl,
  },
  dataCard: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.xl,
  },
  cardLabel: {
    ...(theme.typography.small as object),
    marginBottom: 4,
  },
  cardValue: {
    ...(theme.typography.h3 as object),
    color: theme.colors.black,
  },
  actionButton: {
    backgroundColor: theme.colors.black,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
  },
  actionText: {
    ...(theme.typography.bodyMedium as object),
    color: theme.colors.white,
  },
});
