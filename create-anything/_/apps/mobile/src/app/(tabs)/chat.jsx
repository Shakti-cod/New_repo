import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Send, Bot, User as UserIcon } from 'lucide-react-native';
import {
  useFonts,
  InstrumentSans_500Medium,
} from '@expo-google-fonts/instrument-sans';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { useTheme } from '../../utils/theme';
import useHandleStreamResponse from '../../utils/useHandleStreamResponse';

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [streamingMessage, setStreamingMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef(null);
  
  const userId = 'demo-user-001';

  const [fontsLoaded] = useFonts({
    InstrumentSans_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const handleFinish = useCallback((message) => {
    setMessages(prev => [...prev, { role: 'assistant', content: message }]);
    setStreamingMessage('');
    setLoading(false);
  }, []);

  const handleStreamResponse = useHandleStreamResponse({ 
    onChunk: setStreamingMessage, 
    onFinish: handleFinish 
  });

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages, streamingMessage]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      // Get chat context from backend
      const contextResponse = await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, message: userMessage })
      });

      if (!contextResponse.ok) {
        throw new Error('Failed to get chat context');
      }

      const { messages: contextMessages } = await contextResponse.json();

      // Stream AI response
      const aiResponse = await fetch('/integrations/chat-gpt/conversationgpt4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: contextMessages,
          stream: true
        })
      });

      if (!aiResponse.ok) {
        throw new Error('AI request failed');
      }

      handleStreamResponse(aiResponse);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [
        ...prev,
        { 
          role: 'assistant', 
          content: 'Sorry, I encountered an error. Please try again.' 
        }
      ]);
      setLoading(false);
    }
  };

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.text} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={{ flex: 1, paddingTop: insets.top }}>
        <StatusBar style={isDark ? 'light' : 'dark'} />

        {/* Header */}
        <View style={{ paddingHorizontal: 16, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
          <Text
            style={{
              fontFamily: 'InstrumentSans_500Medium',
              fontSize: 32,
              color: colors.text,
              marginBottom: 8,
            }}
          >
            AI Health Companion
          </Text>
          <Text
            style={{
              fontFamily: 'Inter_400Regular',
              fontSize: 14,
              color: colors.textSecondary,
            }}
          >
            Ask me anything about your health
          </Text>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ 
            padding: 16,
            paddingBottom: 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 && !streamingMessage && (
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: colors.cardPrimary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <Bot size={40} color="#FFFFFF" />
              </View>
              <Text
                style={{
                  fontFamily: 'Inter_600SemiBold',
                  fontSize: 18,
                  color: colors.text,
                  textAlign: 'center',
                  marginBottom: 8,
                }}
              >
                Welcome to your AI Health Companion
              </Text>
              <Text
                style={{
                  fontFamily: 'Inter_400Regular',
                  fontSize: 14,
                  color: colors.textSecondary,
                  textAlign: 'center',
                  lineHeight: 20,
                  paddingHorizontal: 32,
                }}
              >
                I can help you understand your medical reports, answer health questions, and provide personalized insights
              </Text>
            </View>
          )}

          {messages.map((message, index) => (
            <View
              key={index}
              style={{
                marginBottom: 16,
                alignItems: message.role === 'user' ? 'flex-end' : 'flex-start',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', maxWidth: '85%' }}>
                {message.role === 'assistant' && (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: colors.cardPrimary,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginRight: 8,
                    }}
                  >
                    <Bot size={18} color="#FFFFFF" />
                  </View>
                )}
                <View
                  style={{
                    backgroundColor: message.role === 'user' ? colors.primaryButton : colors.surface,
                    borderRadius: 16,
                    padding: 12,
                    flex: 1,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: 'Inter_400Regular',
                      fontSize: 15,
                      color: message.role === 'user' ? colors.primaryButtonText : colors.text,
                      lineHeight: 22,
                    }}
                  >
                    {message.content}
                  </Text>
                </View>
                {message.role === 'user' && (
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      backgroundColor: colors.surfaceSecondary,
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginLeft: 8,
                    }}
                  >
                    <UserIcon size={18} color={colors.text} />
                  </View>
                )}
              </View>
            </View>
          ))}

          {streamingMessage && (
            <View style={{ marginBottom: 16, alignItems: 'flex-start' }}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', maxWidth: '85%' }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: colors.cardPrimary,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}
                >
                  <Bot size={18} color="#FFFFFF" />
                </View>
                <View
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 16,
                    padding: 12,
                    flex: 1,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: 'Inter_400Regular',
                      fontSize: 15,
                      color: colors.text,
                      lineHeight: 22,
                    }}
                  >
                    {streamingMessage}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {loading && !streamingMessage && (
            <View style={{ alignItems: 'flex-start', marginBottom: 16 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: colors.cardPrimary,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 8,
                  }}
                >
                  <Bot size={18} color="#FFFFFF" />
                </View>
                <View
                  style={{
                    backgroundColor: colors.surface,
                    borderRadius: 16,
                    padding: 12,
                  }}
                >
                  <ActivityIndicator size="small" color={colors.text} />
                </View>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: insets.bottom + 12,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.background,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.surface,
              borderRadius: 24,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <TextInput
              style={{
                flex: 1,
                fontFamily: 'Inter_400Regular',
                fontSize: 16,
                color: colors.text,
                paddingVertical: 8,
              }}
              placeholder="Ask about your health..."
              placeholderTextColor={colors.textTertiary}
              value={inputMessage}
              onChangeText={setInputMessage}
              multiline
              maxLength={500}
              editable={!loading}
            />
            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={!inputMessage.trim() || loading}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: inputMessage.trim() && !loading ? colors.primaryButton : colors.surfaceSecondary,
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: 8,
              }}
            >
              <Send size={18} color={inputMessage.trim() && !loading ? colors.primaryButtonText : colors.textTertiary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
