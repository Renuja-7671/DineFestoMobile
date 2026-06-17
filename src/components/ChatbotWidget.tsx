import React, {useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTheme} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  ChatMessage,
  getChatbotStatus,
  sendChatMessage,
} from '../services/chatbotService';

const GREETING =
  'Hi! I use live DineFesto data. Ask about the menu, your orders, or your reservations.';

const buildHistory = (messages: ChatMessage[]) =>
  messages
    .filter(msg => msg.role === 'user' || msg.role === 'assistant')
    .map(msg => ({role: msg.role, content: msg.content}));

const ChatbotWidget = () => {
  const {colors} = useTheme();
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    setStatusLoading(true);
    setStatusMessage(null);
    setError('');

    getChatbotStatus()
      .then(status => {
        setEnabled(status.enabled);
        if (!status.enabled) {
          setStatusMessage(
            'Chat assistant is not configured on the server. Add GEMINI_API_KEY to the backend environment.',
          );
        }
      })
      .catch(err => {
        setEnabled(false);
        setStatusMessage(err.message || 'Unable to connect to chat assistant.');
      })
      .finally(() => {
        setStatusLoading(false);
      });
  }, [open]);

  useEffect(() => {
    if (messages.length > 0) {
      listRef.current?.scrollToEnd({animated: true});
    }
  }, [messages, loading]);

  const handleOpen = () => {
    setOpen(true);
    if (messages.length === 0) {
      setMessages([{role: 'assistant', content: GREETING}]);
    }
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading || !enabled) {
      return;
    }

    const userMessage: ChatMessage = {role: 'user', content: trimmed};
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const history = buildHistory(nextMessages.slice(0, -1));
      const data = await sendChatMessage(trimmed, history);
      setMessages(prev => [...prev, {role: 'assistant', content: data.reply}]);
    } catch (err: any) {
      setError(err.message || 'Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <TouchableOpacity
          style={[styles.fab, {backgroundColor: colors.primary}]}
          activeOpacity={0.85}
          onPress={handleOpen}
          accessibilityLabel="Open chat assistant">
          <Icon name="robot-happy-outline" size={28} color="#fff" />
        </TouchableOpacity>
      )}

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}>
          <View style={styles.modalCard}>
            <View style={[styles.header, {backgroundColor: colors.primary}]}>
              <View style={styles.headerTitleWrap}>
                <Icon name="robot-happy-outline" size={22} color="#fff" />
                <View>
                  <Text style={styles.headerTitle}>DineFesto Assistant</Text>
                  <Text style={styles.headerSubtitle}>Powered by Gemini</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Icon name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {statusLoading && (
              <View style={styles.statusLoadingRow}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={styles.statusLoadingText}>Checking assistant...</Text>
              </View>
            )}

            {!statusLoading && !!statusMessage && (
              <View style={styles.warningBox}>
                <Text style={styles.warningText}>{statusMessage}</Text>
              </View>
            )}

            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(_, index) => `message-${index}`}
              contentContainerStyle={styles.messagesContent}
              keyboardShouldPersistTaps="handled"
              renderItem={({item}) => (
                <View
                  style={[
                    styles.messageBubble,
                    item.role === 'user' ? styles.userBubble : styles.assistantBubble,
                    item.role === 'user' && {backgroundColor: colors.primary},
                  ]}>
                  <Text
                    style={[
                      styles.messageText,
                      item.role === 'user' ? styles.userText : styles.assistantText,
                    ]}>
                    {item.content}
                  </Text>
                </View>
              )}
              ListFooterComponent={
                <>
                  {loading && (
                    <View style={styles.loadingRow}>
                      <ActivityIndicator size="small" color={colors.primary} />
                      <Text style={styles.loadingText}>Thinking...</Text>
                    </View>
                  )}
                  {!!error && (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  )}
                </>
              }
            />

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                placeholder={enabled ? 'Ask me anything...' : 'Assistant unavailable'}
                placeholderTextColor="#999"
                value={input}
                onChangeText={setInput}
                editable={!loading && enabled && !statusLoading}
                multiline
                returnKeyType="send"
                blurOnSubmit={false}
                onSubmitEditing={handleSend}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  {backgroundColor: colors.primary},
                  (!input.trim() || loading || !enabled || statusLoading) &&
                    styles.sendButtonDisabled,
                ]}
                onPress={handleSend}
                disabled={!input.trim() || loading || !enabled || statusLoading}>
                <Icon name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 88,
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalCard: {
    height: '78%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
  },
  statusLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
    marginTop: 12,
    padding: 10,
  },
  statusLoadingText: {
    color: '#666',
    fontSize: 13,
  },
  warningBox: {
    backgroundColor: '#FFF4E5',
    margin: 12,
    padding: 10,
    borderRadius: 10,
  },
  warningText: {
    color: '#8A6100',
    fontSize: 13,
  },
  messagesContent: {
    padding: 16,
    paddingBottom: 8,
    flexGrow: 1,
  },
  messageBubble: {
    maxWidth: '85%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: '#fff',
  },
  assistantText: {
    color: '#111827',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  loadingText: {
    color: '#666',
    fontSize: 13,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default ChatbotWidget;
