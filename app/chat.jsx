import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { ChevronLeft, Send, Paperclip, MoreVertical, CheckCheck } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

export default function ChatSupport() {
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [chatLog, setChatLog] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello Abhijeet! Welcome to Rajyug Support. How can we help you with RIOS today?',
      time: '10:05 AM'
    },
    {
      id: 2,
      sender: 'user',
      text: 'I am having an issue with the CCTV Surveillance module showing offline cameras.',
      time: '10:07 AM'
    },
    {
      id: 3,
      sender: 'bot',
      text: 'I understand. Let me check the system status for your sector. Please hold on.',
      time: '10:07 AM'
    }
  ]);

  const sendMessage = () => {
    if (message.trim().length === 0) return;
    
    const newMsg = {
      id: Date.now(),
      sender: 'user',
      text: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatLog([...chatLog, newMsg]);
    setMessage('');
    
    // Simulate bot response
    setTimeout(() => {
      setChatLog(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'bot',
        text: 'An engineer has been notified about this network issue. Is there anything else you need help with?',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1500);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-[#020617]"
    >
      {/* Header */}
      <View className="flex-row items-center justify-between px-5 pt-14 pb-4 bg-[#0a0f1c] border-b border-[#1e293b]">
        <View className="flex-row items-center">
          <Pressable 
            onPress={() => router.back()}
            className="w-10 h-10 rounded-full bg-[#1e293b] items-center justify-center mr-3"
          >
            <ChevronLeft size={20} color="#e2e8f0" />
          </Pressable>
          <View className="flex-row items-center relative">
            <View className="w-10 h-10 rounded-full border border-[#3b82f6]/30 items-center justify-center bg-[#1e3a8a]/20 overflow-hidden mr-3">
              <Image 
                source={require('../assets/images/rios_india.png')} 
                style={{ width: 24, height: 24, resizeMode: 'contain' }}
              />
            </View>
            <View className="absolute bottom-0 right-3 w-3 h-3 bg-[#22c55e] rounded-full border-2 border-[#0a0f1c]" />
            <View>
              <Text className="text-white font-bold text-base">Rajyug Support</Text>
              <Text className="text-[#22c55e] text-[10px] font-bold">Online</Text>
            </View>
          </View>
        </View>
        <Pressable>
          <MoreVertical size={20} color="#94a3b8" />
        </Pressable>
      </View>

      {/* Chat Area */}
      <ScrollView 
        className="flex-1 px-4" 
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 20 }}
      >
        <Text className="text-center text-[#475569] text-[10px] font-bold tracking-widest mb-6">TODAY</Text>
        
        {chatLog.map((msg) => (
          <View 
            key={msg.id} 
            className={`mb-4 max-w-[80%] ${msg.sender === 'user' ? 'self-end' : 'self-start'}`}
          >
            <View 
              className={`p-3 rounded-2xl ${
                msg.sender === 'user' 
                  ? 'bg-[#1e3a8a] rounded-br-sm' 
                  : 'bg-[#1e293b] rounded-bl-sm border border-[#334155]'
              }`}
            >
              <Text className="text-[#f1f5f9] text-[13px] leading-5">{msg.text}</Text>
            </View>
            <View className={`flex-row items-center mt-1 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <Text className="text-[#64748b] text-[9px] mr-1">{msg.time}</Text>
              {msg.sender === 'user' && <CheckCheck size={12} color="#3b82f6" />}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Input Area */}
      <View className="px-4 py-3 bg-[#0a0f1c] border-t border-[#1e293b] flex-row items-center mb-6">
        <Pressable className="w-10 h-10 items-center justify-center mr-2">
          <Paperclip size={20} color="#94a3b8" />
        </Pressable>
        
        <View className="flex-1 bg-[#0f172a] border border-[#1e293b] rounded-full px-4 py-2.5 mr-2">
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Type your issue..."
            placeholderTextColor="#64748b"
            className="text-white text-sm"
            multiline
            maxLength={200}
          />
        </View>

        <Pressable 
          onPress={sendMessage}
          className={`w-11 h-11 rounded-full items-center justify-center ${message.trim().length > 0 ? 'bg-[#3b82f6]' : 'bg-[#1e3a8a]/50'}`}
        >
          <Send size={18} color={message.trim().length > 0 ? '#ffffff' : '#94a3b8'} style={{ marginLeft: 2 }} />
        </Pressable>
      </View>

    </KeyboardAvoidingView>
  );
}
