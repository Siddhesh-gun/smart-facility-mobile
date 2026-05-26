import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Modal,
  Animated,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

// Mock chat messages
const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "support",
    user: "Sarah Ahmed",
    avatar: "SA",
    message: "Hello! Welcome to Azzizi Support. How can I help you today?",
    timestamp: new Date(Date.now() - 300000).toISOString(),
    status: "read"
  },
  {
    id: 2,
    sender: "system",
    message: "You are now connected with Sarah from Customer Support",
    timestamp: new Date(Date.now() - 295000).toISOString()
  }
];

// Quick responses
const QUICK_RESPONSES = [
  "I need help with my bill",
  "My meter is not working",
  "I want to raise a dispute",
  "How to pay my bill?",
  "Move-out process",
  "Reconnection request"
];

// Chat statistics
const CHAT_STATS = {
  totalChats: 12,
  averageResponseTime: "2 minutes",
  satisfaction: "98%",
  onlineAgents: 3
};

// Simple Alert Component
const SweetAlert = ({ show, type, title, message, onClose }) => {
  if (!show) return null;
  
  const bgColor = type === "success" ? "bg-green-50" : type === "error" ? "bg-red-50" : "bg-blue-50";
  const borderColor = type === "success" ? "border-green-500" : type === "error" ? "border-red-500" : "border-blue-500";
  const iconName = type === "success" ? "checkmark-circle" : type === "error" ? "close-circle" : "information-circle";
  const iconColor = type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6";
  
  return (
    <View className={`absolute top-12 left-4 right-4 z-50 ${bgColor} border-l-4 ${borderColor} p-4 rounded-lg shadow-lg`}>
      <View className="flex-row items-start">
        <Ionicons name={iconName} size={20} color={iconColor} className="mr-3" />
        <View className="flex-1">
          <Text className={`font-semibold ${type === "success" ? "text-green-800" : type === "error" ? "text-red-800" : "text-blue-800"}`}>
            {title}
          </Text>
          <Text className={`text-sm mt-1 ${type === "success" ? "text-green-700" : type === "error" ? "text-red-700" : "text-blue-700"}`}>
            {message}
          </Text>
        </View>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={16} color="#6b7280" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Button Component
const Button = ({ children, variant = "primary", size = "md", iconName, onPress, className = "" }) => {
  const bgColor = variant === "primary" ? "bg-blue-600" : variant === "danger" ? "bg-red-600" : "bg-gray-200";
  const textColor = variant === "primary" || variant === "danger" ? "text-white" : "text-gray-700";
  const padding = size === "sm" ? "px-3 py-1.5" : "px-4 py-2";
  
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-row items-center ${padding} rounded-lg ${bgColor} ${className}`}
      activeOpacity={0.85}
    >
      {iconName && <Ionicons name={iconName} size={size === "sm" ? 14 : 16} color={variant === "primary" ? "white" : "#374151"} className="mr-2" />}
      <Text className={`${textColor} ${size === "sm" ? "text-xs" : "text-sm"}`}>{children}</Text>
    </TouchableOpacity>
  );
};

const LiveChat = () => {
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatStatus, setChatStatus] = useState("connected");
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showQuickResponses, setShowQuickResponses] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [alert, setAlert] = useState({ show: false, type: "success", title: "", message: "" });
  const [showRating, setShowRating] = useState(false);
  const scrollViewRef = useRef(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Simulate typing indicator
  useEffect(() => {
    const typingTimer = setTimeout(() => {
      setIsTyping(false);
    }, 2000);
    return () => clearTimeout(typingTimer);
  }, [isTyping]);

  const showAlertMessage = (type, title, message) => {
    setAlert({ show: true, type, title, message });
    setTimeout(() => setAlert({ ...alert, show: false }), 3000);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message = {
      id: messages.length + 1,
      sender: "customer",
      user: "You",
      avatar: "JD",
      message: newMessage,
      timestamp: new Date().toISOString(),
      status: "sent"
    };

    setMessages([...messages, message]);
    setNewMessage("");

    // Simulate support response
    setTimeout(() => {
      const response = {
        id: messages.length + 2,
        sender: "support",
        user: "Sarah Ahmed",
        avatar: "SA",
        message: "Thank you for your message. I'm looking into your query and will respond shortly.",
        timestamp: new Date().toISOString(),
        status: "sent"
      };
      setMessages(prev => [...prev, response]);
      scrollToBottom();
    }, 2000);
  };

  const handleQuickResponse = (response) => {
    setNewMessage(response);
    setShowQuickResponses(false);
  };

  const handleEndChat = () => {
    setChatStatus("disconnected");
    setShowRating(true);
    showAlertMessage("success", "Chat Ended", "Thank you for chatting with us. Please rate your experience.");
  };

  const handleRateChat = (rating) => {
    setShowRating(false);
    showAlertMessage("success", "Thank You!", `You rated this chat ${rating} stars. We appreciate your feedback.`);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMessageStatusIcon = (status) => {
    switch(status) {
      case 'sent': return <Ionicons name="checkmark" size={12} color="#9ca3af" />;
      case 'delivered': return <Ionicons name="checkmark-done" size={12} color="#9ca3af" />;
      case 'read': return <Ionicons name="checkmark-done" size={12} color="#3b82f6" />;
      default: return null;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <SweetAlert 
        show={alert.show} 
        type={alert.type} 
        title={alert.title} 
        message={alert.message} 
        onClose={() => setAlert({ ...alert, show: false })}
      />

      {/* Header */}
      <View className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Ionicons name="chatbubbles" size={24} color="#3b82f6" className="mr-2" />
            <View>
              <Text className="text-xl font-bold text-gray-900 dark:text-white">Live Chat Support</Text>
              <Text className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                Chat with our support team for immediate assistance
              </Text>
            </View>
          </View>

          {/* Chat Controls */}
          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => setIsFullScreen(!isFullScreen)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800"
            >
              <Ionicons name={isFullScreen ? "contract" : "expand"} size={18} color="#6b7280" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setIsMuted(!isMuted)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800"
            >
              <Ionicons name={isMuted ? "volume-mute" : "volume-high"} size={18} color="#6b7280" />
            </TouchableOpacity>
            <Button variant="danger" size="sm" onPress={handleEndChat}>
              End Chat
            </Button>
          </View>
        </View>
      </View>

      {/* Chat Statistics */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-6 pt-4">
        <View className="flex-row gap-3">
          <View className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-3 min-w-[100px]">
            <View className="flex-row items-center gap-2">
              <Ionicons name="chatbubbles" size={16} color="#3b82f6" />
              <Text className="text-xs text-gray-600 dark:text-gray-400">Total Chats</Text>
            </View>
            <Text className="text-lg font-bold text-gray-900 dark:text-white mt-1">{CHAT_STATS.totalChats}</Text>
          </View>
          <View className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-3 min-w-[100px]">
            <View className="flex-row items-center gap-2">
              <Ionicons name="time" size={16} color="#10b981" />
              <Text className="text-xs text-gray-600 dark:text-gray-400">Avg Response</Text>
            </View>
            <Text className="text-lg font-bold text-gray-900 dark:text-white mt-1">{CHAT_STATS.averageResponseTime}</Text>
          </View>
          <View className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-3 min-w-[100px]">
            <View className="flex-row items-center gap-2">
              <Ionicons name="star" size={16} color="#eab308" />
              <Text className="text-xs text-gray-600 dark:text-gray-400">Satisfaction</Text>
            </View>
            <Text className="text-lg font-bold text-gray-900 dark:text-white mt-1">{CHAT_STATS.satisfaction}</Text>
          </View>
          <View className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-3 min-w-[100px]">
            <View className="flex-row items-center gap-2">
              <Ionicons name="people" size={16} color="#8b5cf6" />
              <Text className="text-xs text-gray-600 dark:text-gray-400">Online Agents</Text>
            </View>
            <Text className="text-lg font-bold text-gray-900 dark:text-white mt-1">{CHAT_STATS.onlineAgents}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Main Chat Area */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1 px-6 pt-4"
      >
        <View className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-900">
          {/* Chat Header */}
          <View className="p-4 border-b border-gray-200 dark:border-gray-700 flex-row items-center justify-between bg-gray-50 dark:bg-gray-800">
            <View className="flex-row items-center gap-3">
              <View className="relative">
                <View className="w-10 h-10 rounded-full bg-blue-500 items-center justify-center">
                  <Text className="text-white font-semibold">SA</Text>
                </View>
                <View className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
              </View>
              <View>
                <Text className="text-sm font-semibold text-gray-900 dark:text-white">Sarah Ahmed</Text>
                <View className="flex-row items-center gap-2 mt-0.5">
                  <Text className="text-xs text-gray-600 dark:text-gray-400">Support Agent</Text>
                  <Text className="text-xs text-green-500">● Online</Text>
                </View>
              </View>
            </View>
            <View className="flex-row items-center gap-2">
              <TouchableOpacity 
                onPress={() => showAlertMessage("info", "Voice Call", "Starting voice call...")}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
              >
                <Ionicons name="call" size={16} color="#6b7280" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => showAlertMessage("info", "Video Call", "Starting video call...")}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
              >
                <Ionicons name="videocam" size={16} color="#6b7280" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Messages Area */}
          <ScrollView 
            ref={scrollViewRef}
            className="flex-1 p-4"
            showsVerticalScrollIndicator={false}
          >
            {/* System Message */}
            <View className="items-center mb-4">
              <Text className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                Chat started at {new Date().toLocaleTimeString()}
              </Text>
            </View>

            {messages.map((message) => (
              <View
                key={message.id}
                className={`mb-4 ${message.sender === 'customer' ? 'items-end' : message.sender === 'system' ? 'items-center' : 'items-start'}`}
              >
                {message.sender === 'system' ? (
                  <Text className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                    {message.message}
                  </Text>
                ) : (
                  <View className={`flex-row gap-2 max-w-[80%] ${message.sender === 'customer' ? 'flex-row-reverse' : ''}`}>
                    {message.sender !== 'customer' && (
                      <View className="w-8 h-8 rounded-full bg-blue-500 items-center justify-center">
                        <Text className="text-white text-xs font-semibold">{message.avatar}</Text>
                      </View>
                    )}
                    <View>
                      {message.sender !== 'customer' && (
                        <Text className="text-xs mb-1 ml-1 text-gray-600 dark:text-gray-400">
                          {message.user}
                        </Text>
                      )}
                      <View
                        className={`p-3 rounded-lg ${
                          message.sender === 'customer'
                            ? 'bg-blue-500 rounded-br-none'
                            : 'bg-gray-100 dark:bg-gray-800 rounded-bl-none'
                        }`}
                      >
                        <Text className={`text-sm ${message.sender === 'customer' ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                          {message.message}
                        </Text>
                      </View>
                      <View className={`flex-row items-center gap-1 mt-1 ${message.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                        <Text className="text-xs text-gray-500 dark:text-gray-500">
                          {formatTime(message.timestamp)}
                        </Text>
                        {message.sender === 'customer' && message.status && (
                          getMessageStatusIcon(message.status)
                        )}
                      </View>
                    </View>
                  </View>
                )}
              </View>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <View className="flex-row items-start gap-2 mb-4">
                <View className="w-8 h-8 rounded-full bg-blue-500 items-center justify-center">
                  <Text className="text-white text-xs font-semibold">SA</Text>
                </View>
                <View className="p-3 rounded-lg bg-gray-100 dark:bg-gray-800">
                  <View className="flex-row gap-1">
                    <View className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" />
                    <View className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.2s' }} />
                    <View className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0.4s' }} />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>

          {/* Message Input */}
          <View className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            {/* Quick Responses */}
            {showQuickResponses && (
              <View className="mb-3 p-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
                <Text className="text-xs font-medium mb-2 text-gray-900 dark:text-white">Quick Responses</Text>
                <View className="flex-row flex-wrap gap-2">
                  {QUICK_RESPONSES.map((response, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={() => handleQuickResponse(response)}
                      className="px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                    >
                      <Text className="text-xs text-gray-700 dark:text-gray-300">{response}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={() => setShowQuickResponses(!showQuickResponses)}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
              >
                <Ionicons name="chatbubble-ellipses" size={20} color="#6b7280" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => showAlertMessage("info", "Attach File", "File attachment feature coming soon")}
                className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700"
              >
                <Ionicons name="attach" size={20} color="#6b7280" />
              </TouchableOpacity>
              <TextInput
                value={newMessage}
                onChangeText={(text) => {
                  setNewMessage(text);
                  setIsTyping(true);
                }}
                placeholder="Type your message..."
                placeholderTextColor="#9ca3af"
                className="flex-1 px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                multiline
              />
              <TouchableOpacity
                onPress={handleSendMessage}
                disabled={!newMessage.trim()}
                className={`p-2 rounded-lg ${newMessage.trim() ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-700'}`}
              >
                <Ionicons name="send" size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Chat Rating Modal */}
        <Modal
          visible={showRating}
          transparent
          animationType="fade"
          onRequestClose={() => setShowRating(false)}
        >
          <TouchableOpacity 
            className="flex-1 bg-black/50 items-center justify-center"
            activeOpacity={1}
            onPress={() => setShowRating(false)}
          >
            <View className="bg-white dark:bg-gray-900 rounded-lg p-6 mx-6 w-80">
              <Text className="text-lg font-semibold text-center text-gray-900 dark:text-white mb-4">
                How was your chat experience?
              </Text>
              <View className="flex-row justify-center gap-3">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <TouchableOpacity
                    key={rating}
                    onPress={() => handleRateChat(rating)}
                    className="p-2"
                  >
                    <Ionicons 
                      name="star" 
                      size={32} 
                      color={rating <= 3 ? "#d1d5db" : "#eab308"} 
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <TouchableOpacity
                onPress={() => setShowRating(false)}
                className="mt-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-800"
              >
                <Text className="text-center text-gray-700 dark:text-gray-300">Close</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </KeyboardAvoidingView>

      {/* Chat Tips */}
      <View className="px-6 pt-4 pb-6">
        <View className="p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
          <View className="flex-row items-start gap-2">
            <Ionicons name="help-circle" size={20} color="#2563eb" />
            <View className="flex-1">
              <Text className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-1">Chat Tips</Text>
              <View className="space-y-1">
                <Text className="text-xs text-blue-600 dark:text-blue-300">• Average response time is less than 2 minutes</Text>
                <Text className="text-xs text-blue-600 dark:text-blue-300">• You can attach images, PDFs, and documents up to 5MB</Text>
                <Text className="text-xs text-blue-600 dark:text-blue-300">• Use quick responses for common questions</Text>
                <Text className="text-xs text-blue-600 dark:text-blue-300">• Chat history is saved for your reference</Text>
                <Text className="text-xs text-blue-600 dark:text-blue-300">• Rate your chat experience to help us improve</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default LiveChat;