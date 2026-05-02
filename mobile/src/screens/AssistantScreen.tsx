import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';
import { Send } from 'lucide-react-native';
import { sendChatMessage } from '../api';

export default function AssistantScreen() {
  const [messages, setMessages] = useState([
    { id: '1', role: 'assistant', text: 'Good morning. Last night around 03:14 your heart rate spiked briefly while you were sleeping. This can happen occasionally and is not always dangerous, but since we’ve seen a few in the last week, I suggest staying hydrated and taking it easy during your morning commute.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    const userMsg = { id: Date.now().toString(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendChatMessage(text);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: res.reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', text: "I'm having trouble connecting to my server." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView style={styles.flex1} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>AI Assistant</Text>
        </View>

        <ScrollView contentContainerStyle={styles.chatContent}>
          {messages.map(msg => (
            <View key={msg.id} style={msg.role === 'assistant' ? styles.bubbleAssistant : styles.bubbleUser}>
              <Text style={msg.role === 'assistant' ? styles.textAssistant : styles.textUser}>
                {msg.text}
              </Text>
            </View>
          ))}
          {loading && (
            <View style={styles.bubbleAssistant}>
               <ActivityIndicator size="small" color={theme.colors.black} />
            </View>
          )}
        </ScrollView>

        <View style={styles.inputArea}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggestionsRow}>
            <TouchableOpacity style={styles.suggestionChip} onPress={() => handleSend("Explain today in simple words")}><Text style={styles.suggestionText}>Explain today in simple words</Text></TouchableOpacity>
            <TouchableOpacity style={styles.suggestionChip} onPress={() => handleSend("What should I watch out for this week?")}><Text style={styles.suggestionText}>What should I watch out for this week?</Text></TouchableOpacity>
            <TouchableOpacity style={styles.suggestionChip} onPress={() => handleSend("Is it safe to exercise today?")}><Text style={styles.suggestionText}>Is it safe to exercise today?</Text></TouchableOpacity>
          </ScrollView>
          <View style={styles.inputRow}>
            <TextInput 
              style={styles.input} 
              placeholder="Ask about your health insights..." 
              placeholderTextColor={theme.colors.gray400}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => handleSend(input)}
            />
            <TouchableOpacity style={styles.sendButton} onPress={() => handleSend(input)} disabled={loading}>
              <Send size={20} color={theme.colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  flex1: { flex: 1 },
  header: { padding: theme.spacing.lg, borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  headerTitle: { ...(theme.typography.h2 as object), color: theme.colors.text },
  chatContent: { padding: theme.spacing.lg, paddingBottom: theme.spacing.xl },
  bubbleAssistant: { alignSelf: 'flex-start', maxWidth: '90%', marginBottom: theme.spacing.lg },
  bubbleUser: { alignSelf: 'flex-end', maxWidth: '85%', marginBottom: theme.spacing.lg, backgroundColor: theme.colors.surface, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border },
  textAssistant: { ...(theme.typography.body as object), color: theme.colors.text, lineHeight: 26 },
  textUser: { ...(theme.typography.body as object), color: theme.colors.text },
  inputArea: { borderTopWidth: 1, borderTopColor: theme.colors.border, padding: theme.spacing.md, backgroundColor: theme.colors.background },
  suggestionsRow: { gap: theme.spacing.sm, marginBottom: theme.spacing.md, paddingBottom: theme.spacing.xs },
  suggestionChip: { borderWidth: 1, borderColor: theme.colors.borderDark, borderRadius: theme.borderRadius.full, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.sm, marginRight: 8 },
  suggestionText: { ...(theme.typography.small as object), color: theme.colors.text },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  input: { flex: 1, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.sm, paddingHorizontal: theme.spacing.md, paddingVertical: theme.spacing.md, ...(theme.typography.body as object), color: theme.colors.text },
  sendButton: { backgroundColor: theme.colors.black, padding: theme.spacing.md, borderRadius: theme.borderRadius.sm }
});
