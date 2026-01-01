import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import ProductCard from './ProductCard';

const SCREEN_WIDTH = Dimensions.get('window').width;
const MAX_WIDTH = Math.min(SCREEN_WIDTH * 0.82, 720);

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const isTyping = message.text === '__typing__';

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View style={[styles.bubbleWrap, { maxWidth: MAX_WIDTH }]}>
        {isTyping ? (
          <View style={styles.typingBubble}>
            <Text style={styles.typingText}>• • •</Text>
          </View>
        ) : message.product ? (
          <View style={styles.productContainer}>
            <ProductCard product={message.product} />
            {message.text ? <Text style={styles.reasons}>{message.text}</Text> : null}
            {message.timestamp ? (
              <Text style={styles.timestamp}>{new Date(message.timestamp).toLocaleString()}</Text>
            ) : null}
          </View>
        ) : (
          <View style={[styles.textBubble, isUser ? styles.userBubble : styles.assistBubble]}>
            <Text style={[styles.text, isUser ? styles.textUser : styles.textAssist]}>
              {message.text}
            </Text>
            <View style={styles.metaRow}>
              {message.timestamp ? (
                <Text style={styles.timestampSmall}>
                  {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              ) : null}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    marginVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  rowUser: { justifyContent: 'flex-end' },
  rowAssistant: { justifyContent: 'flex-start' },
  bubbleWrap: {
    flexShrink: 1,
    minWidth: 0
  },
  textBubble: {
    padding: 10,
    borderRadius: 12
  },
  userBubble: {
    backgroundColor: '#0f172a'
  },
  assistBubble: {
    backgroundColor: '#fff',
    borderWidth: 0.5,
    borderColor: '#e6e7eb'
  },
  text: {
    fontSize: 15
  },
  textUser: { color: '#fff' },
  textAssist: { color: '#111' },
  typingBubble: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#fff'
  },
  typingText: { fontSize: 18, color: '#9ca3af' },
  productContainer: {
    paddingVertical: 4
  },
  reasons: {
    marginTop: 8,
    color: '#374151'
  },
  timestamp: {
    marginTop: 8,
    fontSize: 11,
    color: '#6b7280'
  },
  timestampSmall: {
    fontSize: 11,
    color: '#6b7280'
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 6
  }
});
