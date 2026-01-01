// App.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Animated,
  Keyboard,
  Platform,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  KeyboardAvoidingView,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import ChatInput from './components/ChatInput';
import MessageBubble from './components/MessageBubble';
import PRODUCT_CATALOG from './data/productCatalog';
import { buildPrompt } from './utils/aiPrompt';
import { sendAIRequest } from './utils/api';
import { appendLog, exportLog } from './utils/log';

function parseWakeCommand(text) {
  if (!text) return null;
  const t = text.trim().toLowerCase();
  const re =
    /^(?:open)\s+product\s*[-:\s]*([0-9]+)(?:\s*[-–—]\s*([0-9]+))?\s*$/i;
  const m = t.match(re);
  if (!m) return null;
  const start = parseInt(m[1], 10);
  const end = m[2] ? parseInt(m[2], 10) : null;
  if (end !== null) {
    if (end < start) return { type: 'display-range', start: end, end: start };
    return { type: 'display-range', start, end };
  }
  return { type: 'display-single', index: start };
}

function safeProductLabel(product) {
  if (!product) return 'unknown';
  return product.name ?? product.brand ?? `#${product.idIndex ?? '?'}`;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}

function AppContent() { 
  const insets = useSafeAreaInsets();

  const [messages, setMessages] = useState([
    {
      id: 'm_system_1',
      role: 'assistant',
      text: 'Hi — describe what you need and I will recommend products.',
      timestamp: new Date().toISOString(),
      status: 'read',
    },
  ]);
  const [loading, setLoading] = useState(false);

  const flatRef = useRef(null);
  
  const [inputHeight, setInputHeight] = useState(72);

  /* keep list scrolled to bottom when messages change */
  useEffect(() => {
    if (flatRef.current) {
      setTimeout(() => 
          flatRef.current.scrollToEnd({ animated: true }), 60);
    }
  }, [messages]);
  

  const appendMessage = (msg) => setMessages((m) => [...m, msg]);

  const updateLastUserStatusToRead = () => {
    setMessages((m) => {
      const copy = [...m];
      for (let i = copy.length - 1; i >= 0; i--) {
        if (copy[i].role === 'user') {
          copy[i] = { ...copy[i], status: 'read' };
          break;
        }
      }
      return copy;
    });
  };

  /* handle wake-word display commands */
  const handleWakeCommand = async (cmd) => {
    setMessages((m) => m.filter((x) => x.text !== '__typing__'));

    if (cmd.type === 'display-single') {
      const idx = cmd.index;
      if (idx < 0 || idx >= PRODUCT_CATALOG.length) {
        const errMsg = {
          id: `a_invalid_${Date.now()}`,
          role: 'assistant',
          text: `I couldn't find product at index ${idx}. Valid indices are 0..${
            PRODUCT_CATALOG.length - 1
          }.`,
          timestamp: new Date().toISOString(),
          status: 'delivered',
        };
        appendMessage(errMsg);
        await appendLog({
          role: 'assistant',
          text: errMsg.text,
          timestamp: errMsg.timestamp,
        });
        Keyboard.dismiss();
        return;
      }

      const product = PRODUCT_CATALOG[idx];
      const recMsg = {
        id: `rec_p${idx}_${Date.now()}`,
        role: 'assistant',
        text: `Displaying product index ${idx}.`,
        product,
        timestamp: new Date().toISOString(),
        status: 'delivered',
      };
      appendMessage(recMsg);

      await appendLog({
        role: 'assistant',
        text: `DISPLAY_CMD product ${idx}: ${safeProductLabel(product)}`,
        timestamp: recMsg.timestamp,
        product,
      });

      Keyboard.dismiss();
      return;
    }

    if (cmd.type === 'display-range') {
      const { start, end } = cmd;
      const safeStart = Math.max(0, start);
      const safeEnd = Math.min(end, PRODUCT_CATALOG.length - 1);
      if (safeStart > safeEnd) {
        const errMsg = {
          id: `a_invalid_range_${Date.now()}`,
          role: 'assistant',
          text: `Invalid range ${start}-${end}. Valid indices are 0..${
            PRODUCT_CATALOG.length - 1
          }.`,
          timestamp: new Date().toISOString(),
          status: 'delivered',
        };
        appendMessage(errMsg);
        await appendLog({
          role: 'assistant',
          text: errMsg.text,
          timestamp: errMsg.timestamp,
        });
        Keyboard.dismiss();
        return;
      }

      for (let i = safeStart; i <= safeEnd; i++) {
        const product = PRODUCT_CATALOG[i];
        const recMsg = {
          id: `rec_p${i}_${Date.now()}_${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          role: 'assistant',
          text: `Displaying product index ${i}.`,
          product,
          timestamp: new Date().toISOString(),
          status: 'delivered',
        };
        appendMessage(recMsg);

        await appendLog({
          role: 'assistant',
          text: `DISPLAY_CMD product ${i}: ${safeProductLabel(product)}`,
          timestamp: recMsg.timestamp,
          product,
        });
      }

      Keyboard.dismiss();
      return;
    }
  };

  /* main send handler (wake-word detection + AI flow) */
  const onSend = async (text) => {
    if (!text || text.trim() === '') return;
    const timestamp = new Date().toISOString();
    const userMsg = {
      id: `user_${Date.now()}`,
      role: 'user',
      text,
      timestamp,
      status: 'sent',
    };

    appendMessage(userMsg);
    await appendLog({ role: 'user', text, timestamp });

    // Wake-word handling
    const cmd = parseWakeCommand(text);
    if (cmd) {
      await handleWakeCommand(cmd);
      return;
    }

    // AI flow
    appendMessage({
      id: `typ_${Date.now()}`,
      role: 'assistant',
      text: '__typing__',
      timestamp: new Date().toISOString(),
    });

    setLoading(true);
    const prompt = buildPrompt(text, PRODUCT_CATALOG);

    try {
      const aiResult = await sendAIRequest(prompt, PRODUCT_CATALOG);

      // remove typing indicator
      setMessages((m) => m.filter((x) => x.text !== '__typing__'));

      if (!aiResult || !aiResult.recommendations) {
        const errMsg = {
          id: `a_err_${Date.now()}`,
          role: 'assistant',
          text: 'Sorry — I could not get recommendations from the AI. Check configuration.',
          timestamp: new Date().toISOString(),
          status: 'delivered',
        };
        appendMessage(errMsg);
        await appendLog({
          role: 'assistant',
          text: errMsg.text,
          timestamp: errMsg.timestamp,
          raw: aiResult?.raw ?? null,
        });
        Keyboard.dismiss();
        setLoading(false);
        return;
      }

      updateLastUserStatusToRead();

      const explanationText =
        aiResult.explanation || 'Here are the top recommendations:';
      const explMsg = {
        id: `a_expl_${Date.now()}`,
        role: 'assistant',
        text: explanationText,
        timestamp: new Date().toISOString(),
        status: 'delivered',
      };
      appendMessage(explMsg);
      await appendLog({
        role: 'assistant',
        text: explanationText,
        timestamp: explMsg.timestamp,
        raw: aiResult.raw ?? null,
      });

      for (const r of aiResult.recommendations) {
        const product = r.product ?? null;
        const recMsg = {
          id: `rec_${String(r.id)}_${Date.now()}`,
          role: 'assistant',
          text: r.reasons || '',
          product,
          score: r.score ?? null,
          timestamp: new Date().toISOString(),
          status: 'delivered'
        };
        appendMessage(recMsg);

        await appendLog({
          role: 'assistant',
          text: `[RECOMMENDATION] ${
            product ? safeProductLabel(product) : String(r.id)
          } — reasons: ${recMsg.text}`,
          timestamp: recMsg.timestamp,
          product,
          raw: recMsg.raw,
        });
      }

      // close keyboard after results are appended
      Keyboard.dismiss();
    } catch (err) {
      setMessages((m) => m.filter((x) => x.text !== '__typing__'));
      console.error('AI error', err);
      const errMsg = {
        id: `a_err_${Date.now()}`,
        role: 'assistant',
        text: 'There was an error contacting the AI. Check your GEMINI_API_KEY and endpoint.',
        timestamp: new Date().toISOString(),
        status: 'delivered',
      };
      appendMessage(errMsg);
      await appendLog({
        role: 'assistant',
        text: errMsg.text,
        timestamp: errMsg.timestamp,
      });
      Keyboard.dismiss();
    } finally {
      setLoading(false);
    }
  };

  const handleExportLog = async () => {
    try {
      await exportLog();
    } catch (e) {
      console.warn('Export failed', e);
    }
  };

  return (
    <>
      <StatusBar translucent={false} backgroundColor="#fff" barStyle="dark-content" />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View
          style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
          <View>
            <Text style={styles.headerTitle}>AI Product Advisor</Text>
            <Text style={styles.headerSubtitle}>Chat with the recommender</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={handleExportLog} style={styles.headerButton}>
              <Text style={styles.headerButtonText}>Export Log</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Main container with KeyboardAvoidingView */}
        <KeyboardAvoidingView 
          style={styles.mainContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 36}
        >
          
          <View style={styles.messagesArea}>
            <FlatList
              ref={flatRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <MessageBubble message={item} />}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              contentContainerStyle={{
                padding: 12,
                paddingBottom: inputHeight + 16,
              }}
            />
          </View>

          {/* Input container - now positioned normally */}
          <View
            style={[
              styles.inputContainer,
              { paddingBottom: insets.bottom > 0 ? insets.bottom : 12 }
            ]}>
            <View
              onLayout={(e) => {
                const h = e.nativeEvent.layout.height;
                if (h && h !== inputHeight) setInputHeight(h);
              }}
              style={styles.inputInner}>
              {loading ? (
                <View style={styles.loadingWrap}>
                  <ActivityIndicator size="small" />
                </View>
              ) : null}
              <ChatInput onSend={onSend} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f4f6' },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10,
    elevation: 3
  },
  headerTitle: { fontSize: 18, fontWeight: '700' },
  headerSubtitle: { color: '#6b7280', fontSize: 12 },
  headerButton: {
    backgroundColor: '#111827',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8
  },
  headerButtonText: { color: '#fff', fontWeight: '600' },
  mainContainer: {
    flex: 1,
  },
  messagesArea: { 
    flex: 1 
  },
  inputContainer: {
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  inputInner: {
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: '#fff'
  },
  loadingWrap: {
    marginBottom: 6,
    paddingHorizontal: 6
  }
});