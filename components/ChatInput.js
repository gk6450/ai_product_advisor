import React, { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Platform } from 'react-native';

export default function ChatInput({ onSend }) {
  const [text, setText] = useState('');
  const inputRef = useRef(null);

  const handleSend = () => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
  };

  return (
    <View style={styles.container}>
      <TextInput
        ref={inputRef}
        placeholder="Describe your needs"
        value={text}
        onChangeText={setText}
        style={styles.input}
        multiline
        returnKeyType="send"
        blurOnSubmit={false}
        onSubmitEditing={() => {
          handleSend();
        }}
      />
      <TouchableOpacity onPress={handleSend} style={styles.button} activeOpacity={0.85}>
        <Text style={styles.btnText}>Send</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 140,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 24,
    fontSize: 15
  },
  button: {
    marginLeft: 10,
    backgroundColor: '#0f172a',
    borderRadius: 24,
    height: 44,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  btnText: { color: '#fff', fontWeight: '700' }
});
