// import { Ionicons } from "@expo/vector-icons";
// import { useRouter } from "expo-router";
// import { useState } from "react";
// import { ScrollView, Text, TouchableOpacity, View } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";

// const FAQ_DATA = [
//   {
//     question: "How do I request a move-in?",
//     answer:
//       "You can request a move-in from the Profile section under Move In / Out. Fill in the required details and submit the request.",
//   },
//   {
//     question: "How long does approval take?",
//     answer:
//       "Approval usually takes 24–48 hours. You will be notified once the request is reviewed.",
//   },
//   {
//     question: "Can I cancel my move-out request?",
//     answer:
//       "Yes, you can cancel the request before it gets approved by contacting support.",
//   },
//   {
//     question: "How can I contact support?",
//     answer: "Go to Profile → Help & Support to reach us via call or email.",
//   },
// ];

// export default function FAQScreen() {
//   const router = useRouter();
//   const [openIndex, setOpenIndex] = useState(null);

//   const toggleFAQ = (index) => {
//     setOpenIndex(openIndex === index ? null : index);
//   };

//   return (
//     <SafeAreaView className="flex-1 bg-gray-50">
//       <View className="flex-row items-center px-6 py-4 bg-white border-b border-gray-200">
//         <TouchableOpacity onPress={() => router.back()}>
//           <Ionicons name="chevron-back" size={24} color="#111827" />
//         </TouchableOpacity>
//         <Text className="text-lg font-semibold ml-3">FAQ</Text>
//       </View>
//       <ScrollView className="px-5 pt-6">
//         {FAQ_DATA.map((item, index) => (
//           <View
//             key={index}
//             className="bg-white rounded-2xl border border-gray-200 mb-4 overflow-hidden"
//           >
//             <TouchableOpacity
//               onPress={() => toggleFAQ(index)}
//               className="flex-row justify-between items-center p-4"
//             >
//               <Text className="text-gray-900 font-medium flex-1 pr-2">
//                 {item.question}
//               </Text>
//               <Ionicons
//                 name={openIndex === index ? "chevron-up" : "chevron-down"}
//                 size={20}
//                 color="#6b7280"
//               />
//             </TouchableOpacity>

//             {openIndex === index && (
//               <View className="px-4 pb-4">
//                 <Text className="text-gray-600 leading-6">{item.answer}</Text>
//               </View>
//             )}
//           </View>
//         ))}
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// ==============================================
// 1. FAQ DATA (from your original content)
// ==============================================

const FAQ_CATEGORIES = [
  { id: "all", name: "All Questions", icon: "apps-outline", description: "Browse all FAQs" },
  { id: "general", name: "General", icon: "help-circle-outline", description: "General information about Tempex Billing services" },
  { id: "registration", name: "Registration", icon: "person-outline", description: "How to register and required documents" },
  { id: "portal", name: "Portal Access", icon: "business-outline", description: "Accessing your customer portal and account" },
  { id: "billing", name: "Bills & Billing", icon: "document-text-outline", description: "Bill calculation, charges, and due dates" },
  { id: "payments", name: "Payments", icon: "card-outline", description: "Payment methods, upload proof, and history" },
  { id: "ac", name: "Air Conditioning", icon: "thermometer-outline", description: "Consumption tips and complaints" },
  { id: "moveout", name: "Move-Out Process", icon: "home-outline", description: "Account closure and final settlement" },
  { id: "account", name: "Account Management", icon: "person-circle-outline", description: "Update profile and account information" },
];

// Full FAQ data – add all your original questions here
const FAQ_DATA = {
  general: [
    {
      id: "g1",
      question: "Why should I register with Tempex Billing?",
      answer: "Tempex Billing is a billing and collection service provider responsible for issuing air conditioning bills to property owners or tenants. We collect dues and fees associated with air conditioning services.",
      readMore: "By registering on our client dashboard, you can view and pay your bills, raise complaints, and track your billing history for the unit you own or rent. Registration is mandatory, and failure to register may lead to service disconnection.",
    },
    {
      id: "g2",
      question: "Where can I find the terms and conditions?",
      answer: "We provide a link to view and electronically sign our terms and conditions during the registration process.",
      readMore: "After registration, they can be accessed from your customer profile on the dashboard.",
    },
  ],
  registration: [
    {
      id: "r1",
      question: "How can I register with Tempex Billing?",
      answer: "Visit our online Client Portal and follow these steps: Click 'Register Now' and complete the registration form.",
      readMore: "Upon successful registration, you'll receive a confirmation email. If any information is missing, you may be asked to re-register. A username and password will be sent via email, along with login instructions. Your account will be fully activated within 24 hours.",
    },
    {
      id: "r2",
      question: "What documents are required for registration as an Owner?",
      answer: "If you're an owner, you need to upload: SPA/title deed, Trade License Copy & TRN Certificate (if commercial), Valid Emirates ID, passport copy and Digital Sign on T&C.",
    },
    {
      id: "r3",
      question: "What documents are required for registration as an Agent?",
      answer: "If you're an agent, you need to upload: Title deed, agent's Valid Emirates ID, Owner's and agent's passport copy, attested documents and the signed power of attorney.",
    },
    {
      id: "r4",
      question: "What documents are required for registration as a Tenant?",
      answer: "Individual tenants need to upload: Tenancy contract, Ejari, Valid Emirates ID, tenant's passport copy, Indemnity letter from landlord / POA, and Digital sign on T&C.",
    },
    {
      id: "r5",
      question: "What documents are required for Corporate or Retail Tenants?",
      answer: "Corporate or retail tenants need to upload: Trade license, representative's valid Emirates ID and passport copy, TRN Certificate, signed power of attorney, and Digital signed T&C.",
    },
  ],
  portal: [
    {
      id: "p1",
      question: "How do I access my account?",
      answer: "Visit our website and log in via the 'View and Pay Your Bills' section. You'll need your customer login ID and password, which is sent to your registered email or mobile.",
      readMore: "If you haven't received your login credentials, please check your spam/junk folder.",
    },
    {
      id: "p2",
      question: "How can I retrieve my login details?",
      answer: "Contact us with your unit/account number. After verification, we'll resend your login credentials.",
    },
    {
      id: "p3",
      question: "How do I reset my password?",
      answer: "Go to the portal URL, click 'Forgot Password,' and enter your account number. A reset link will be sent to your registered email.",
    },
    {
      id: "p4",
      question: "How can I update my account information?",
      answer: "Log in to your Customer Portal to update your account details.",
    },
    {
      id: "p5",
      question: "I'm moving to another unit in the same tower. What should I do?",
      answer: "Request a final bill to close your existing account. Then, follow the new registration process for your new unit.",
      readMore: "Security deposits will be refunded after settling outstanding dues. We recommend obtaining a No Objection Certificate (NOC) before deactivating the previous account.",
    },
  ],
  billing: [
    {
      id: "b1",
      question: "How will I receive my bill?",
      answer: "Bills are available on your Customer Dashboard / Portal Account. A summary is also sent via email.",
    },
    {
      id: "b2",
      question: "When are reading dates and bills issued?",
      answer: "Reading will be every 10th – 11th of each month and bills are generally issued within the 7 business days of reading.",
    },
    {
      id: "b3",
      question: "When is the due date?",
      answer: "Due dates will occur within the 14 days from the date of bill issuance.",
    },
    {
      id: "b4",
      question: "Why are late payment fees charged?",
      answer: "Late fees apply if the bill is unpaid by the due date. These charges cover follow-ups and reminders. To avoid such fees, pay your bill within the specified due date.",
    },
    {
      id: "b5",
      question: "What charges are included in the bill?",
      answer: "Your bill may include: Energy consumption charges, Capacity charges, VAT charge, Administrative fees (billing service fee, late payment fees, disconnection, reconnection (one-time), activation (one time), maintenance, NOC, meter verification fee and final bill fees).",
    },
    {
      id: "b6",
      question: "What is consumption?",
      answer: "Consumption is the amount of cooled energy used between billing periods, calculated as (final reading - initial reading) multiplied by the energy rate.",
    },
    {
      id: "b7",
      question: "What is the capacity charge?",
      answer: "This is the cost of operating and maintaining the cooling plant, calculated based on unit area and equipment size.",
    },
    {
      id: "b8",
      question: "What is the security deposit?",
      answer: "A refundable amount collected to cover unpaid dues. A refund is issued upon final bill clearance and submission of a refund application.",
      readMore: "Adjusted only on change of ownership/tenancy. Note: VAT excluded.",
    },
    {
      id: "b9",
      question: "Why is VAT added to the bill?",
      answer: "As per UAE law, a 5% VAT is applied to all services effective January 2018.",
    },
    {
      id: "b10",
      question: "I'm a tenant. What should I be aware of?",
      answer: "Review your tenancy contract and Tempex Billing's terms carefully. Some buildings may hold tenants responsible for capacity or fuel charges under separate agreements with the owner.",
    },
  ],
  payments: [
    {
      id: "pay1",
      question: "How can I pay or view my bills?",
      answer: "Log into the Client Portal and use 'Quick Pay.' You can view and pay bills, and review the breakdown in the billing history tab.",
    },
    {
      id: "pay2",
      question: "What payment options are available?",
      answer: "Online Payment (Credit/Debit Card) through our portal: Select the amount and complete the transaction via our secure payment gateway. You'll receive a confirmation email once the payment is successful.",
      readMore: "Bank Transfer: Transfer funds to the account details in your bill. Submit payment proof on the dashboard, including amount, date, and receipt. Verification may take up to 5 working days. ATM/Cheque Deposit: Deposit into the account shown in your bill. Submit receipts and details via your dashboard. Verification may take up to 5 working days. Note: Service fees may apply for manual verification processes.",
    },
    {
      id: "pay3",
      question: "How do I upload payment proof?",
      answer: "Log into Customer Portal, navigate to the payment section, select the relevant payment method, enter amount, payment date, and upload proof, then submit for verification.",
    },
    {
      id: "pay4",
      question: "How do I view my payment history?",
      answer: "Log into the dashboard and click 'View and Pay Bills' to see your billing and payment history.",
    },
    {
      id: "pay5",
      question: "Can I pay in advance?",
      answer: "Yes. Advance payments are credited to your account and automatically applied to future bills.",
    },
    {
      id: "pay6",
      question: "Is a payment plan available?",
      answer: "Yes, subject to special terms and conditions. Failure to comply with the schedule may result in disconnection of services without prior notice.",
    },
  ],
  ac: [
    {
      id: "ac1",
      question: "Why is my summer bill higher if I use the same thermostat setting as winter?",
      answer: "During summer, your AC works harder to cool due to higher outside temperatures, leading to increased energy usage and higher bills.",
    },
    {
      id: "ac2",
      question: "How can I reduce consumption?",
      answer: "Keep your flat cool by avoiding heat sources like lights and open windows. Maintain the thermostat at 24°C for optimal efficiency. Avoid switching the AC off completely during the day. Use fans and natural ventilation where possible.",
    },
    {
      id: "ac3",
      question: "How do I file a complaint?",
      answer: "Please send complaints via email to the address listed on your bill. Only written complaints sent to the designated tower email will be accepted.",
    },
  ],
  moveout: [
    {
      id: "mo1",
      question: "How do I close my account?",
      answer: "Submit a final bill request from the dashboard. Provide all required details and settle dues to initiate closure and security deposit refund.",
    },
  ],
  account: [
    {
      id: "a1",
      question: "How do I update my account information?",
      answer: "Log in to your Customer Portal to update your account details.",
    },
  ],
};

const POPULAR_QUESTIONS = [
  { id: "pop1", question: "How can I register with Tempex Billing?", category: "registration" },
  { id: "pop2", question: "What documents are required for registration?", category: "registration" },
  { id: "pop3", question: "How can I pay my bill online?", category: "payments" },
  { id: "pop4", question: "When are bills issued and due?", category: "billing" },
  { id: "pop5", question: "How do I close my account?", category: "moveout" },
];

// ==============================================
// 2. MAIN COMPONENT
// ==============================================

export default function FAQ() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  // Filter questions based on category and search
  const getFilteredQuestions = () => {
    let questions = [];
    if (selectedCategory === "all") {
      Object.values(FAQ_DATA).forEach((cat) => questions.push(...cat));
    } else {
      questions = FAQ_DATA[selectedCategory] || [];
    }
    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      questions = questions.filter(
        (q) =>
          q.question.toLowerCase().includes(lower) ||
          q.answer.toLowerCase().includes(lower)
      );
    }
    return questions;
  };

  const filteredQuestions = getFilteredQuestions();

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const expandFirst = () => {
    if (filteredQuestions.length > 0) {
      setExpandedId(filteredQuestions[0].id);
    }
  };

  const collapseAll = () => {
    setExpandedId(null);
  };

  const handleContactSubmit = () => {
    const { name, email, subject, message } = contactForm;
    if (!name || !email || !subject || !message) {
      Alert.alert("Missing Information", "Please fill in all fields.");
      return;
    }
    Alert.alert(
      "Message Sent",
      "Your message has been sent. We'll respond within 24 hours."
    );
    setModalVisible(false);
    setContactForm({ name: "", email: "", subject: "", message: "" });
  };

  // Render category chip (horizontal)
  const renderCategoryChip = ({ item }) => {
    const isSelected = selectedCategory === item.id;
    return (
      <TouchableOpacity
        className={`mr-3 px-5 py-2 rounded-full border ${isSelected
            ? "bg-[#0b4f6c] border-[#0b4f6c]"
            : "bg-white border-gray-200"
          }`}
        onPress={() => {
          setSelectedCategory(item.id);
          setExpandedId(null);
        }}
      >
        <Text
          className={`text-sm font-medium ${isSelected ? "text-white" : "text-gray-700"
            }`}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  // Render popular question item
  const renderPopularItem = ({ item }) => (
    <TouchableOpacity
      className="bg-white rounded-xl p-4 mb-3 flex-row items-center shadow-sm border border-gray-100"
      onPress={() => {
        setSelectedCategory(item.category);
        // Optionally scroll to first question of that category
      }}
    >
      <Ionicons name="flame-outline" size={20} color="#f59e0b" />
      <Text className="text-gray-800 text-sm font-medium ml-3 flex-1">
        {item.question}
      </Text>
      <Ionicons name="chevron-forward-outline" size={18} color="#9ca3af" />
    </TouchableOpacity>
  );

  // Render expandable FAQ item
  const renderFaqItem = ({ item }) => {
    const isExpanded = expandedId === item.id;
    return (
      <View className="mb-4">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => toggleExpand(item.id)}
          className={`bg-white rounded-2xl px-5 py-4 flex-row items-center justify-between shadow-sm ${isExpanded ? "rounded-b-none" : ""
            }`}
        >
          <Text className="text-gray-800 text-base font-medium flex-1 pr-4">
            {item.question}
          </Text>
          <Ionicons
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={20}
            color="#6b7280"
          />
        </TouchableOpacity>

        {isExpanded && (
          <View className="bg-white rounded-b-2xl px-5 pb-5 pt-2 border-t border-gray-100">
            <Text className="text-gray-600 text-sm leading-5">{item.answer}</Text>
            {item.readMore && (
              <View className="mt-3 p-3 bg-gray-50 rounded-xl border-l-4 border-[#0b4f6c]">
                <Text className="text-gray-500 text-xs italic">{item.readMore}</Text>
              </View>
            )}
            <TouchableOpacity
              className="mt-4 self-start flex-row items-center"
              onPress={() => {
                setContactForm((prev) => ({
                  ...prev,
                  subject: `Question: ${item.question}`,
                }));
                setModalVisible(true);
              }}
            >
              <Ionicons name="chatbubble-outline" size={16} color="#0b4f6c" />
              <Text className="text-[#0b4f6c] text-xs font-medium ml-1">
                Need more info
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-[#0F4C5C]">
      {/* Header with back button */}
      <View className="px-6 pt-4 pb-4">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="chevron-back" size={24} color="white" />
          </TouchableOpacity>
          <Text className="text-white text-2xl font-bold">FAQ</Text>
        </View>
      </View>

      {/* White curved content area */}
      <View className="flex-1 bg-gray-100 rounded-t-[32px] px-6 pt-6">
        <ScrollView
          showsVerticalScrollIndicator={false}
          className="flex-1"
        >
          {/* Search bar */}
          <View className="flex-row items-center bg-white rounded-2xl px-4 py-2 mb-5 border border-gray-200">
            <Ionicons name="search-outline" size={20} color="#9ca3af" />
            <TextInput
              className="flex-1 ml-2 text-gray-800 text-base"
              placeholder="Search FAQs..."
              placeholderTextColor="#9ca3af"
              value={searchTerm}
              onChangeText={setSearchTerm}
            />
            {searchTerm !== "" && (
              <TouchableOpacity onPress={() => setSearchTerm("")}>
                <Ionicons name="close-circle" size={18} color="#9ca3af" />
              </TouchableOpacity>
            )}
          </View>

          {/* Categories - horizontal scroll */}
          <Text className="text-gray-800 text-base font-semibold mb-3">
            Categories
          </Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={FAQ_CATEGORIES}
            renderItem={renderCategoryChip}
            keyExtractor={(item) => item.id}
            className="mb-5"
          />

          {/* Popular Questions (only when no search and "all" category) */}
          {!searchTerm && selectedCategory === "all" && (
            <View className="mb-6">
              <Text className="text-gray-800 text-base font-semibold mb-3">
                Popular Questions
              </Text>
              <FlatList
                data={POPULAR_QUESTIONS}
                renderItem={renderPopularItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            </View>
          )}

          {/* Expand / Collapse buttons */}
          {filteredQuestions.length > 0 && (
            <View className="flex-row justify-end mb-4 space-x-3">
              <TouchableOpacity
                onPress={expandFirst}
                className="bg-white px-4 py-2 rounded-full shadow-sm flex-row items-center"
              >
                <Ionicons name="chevron-down-outline" size={16} color="#0b4f6c" />
                <Text className="text-[#0b4f6c] text-xs font-medium ml-1">
                  Expand First
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={collapseAll}
                className="bg-white px-4 py-2 rounded-full shadow-sm flex-row items-center"
              >
                <Ionicons name="chevron-up-outline" size={16} color="#0b4f6c" />
                <Text className="text-[#0b4f6c] text-xs font-medium ml-1">
                  Collapse All
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* FAQ List */}
          {filteredQuestions.length === 0 ? (
            <View className="items-center py-10">
              <Ionicons name="help-circle-outline" size={64} color="#d1d5db" />
              <Text className="text-gray-600 text-base font-semibold mt-4">
                No questions found
              </Text>
              <Text className="text-gray-500 text-sm text-center mt-2">
                Try different keywords or browse categories.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredQuestions}
              renderItem={renderFaqItem}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}

          {/* Contact support button */}
          <TouchableOpacity
            className="bg-green-50 border border-green-200 rounded-2xl py-4 mt-6 mb-8 flex-row items-center justify-center"
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="chatbubbles-outline" size={20} color="#16a34a" />
            <Text className="text-green-600 font-semibold ml-2">
              Still need help? Contact Support
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Contact Modal (bottom sheet) */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-gray-800 text-xl font-bold">Contact Support</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text className="text-gray-700 text-sm font-medium mb-1">
                Your Name *
              </Text>
              <TextInput
                className="bg-gray-50 rounded-xl px-4 py-3 mb-4 border border-gray-200"
                placeholder="John Doe"
                value={contactForm.name}
                onChangeText={(text) =>
                  setContactForm({ ...contactForm, name: text })
                }
              />

              <Text className="text-gray-700 text-sm font-medium mb-1">
                Email Address *
              </Text>
              <TextInput
                className="bg-gray-50 rounded-xl px-4 py-3 mb-4 border border-gray-200"
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={contactForm.email}
                onChangeText={(text) =>
                  setContactForm({ ...contactForm, email: text })
                }
              />

              <Text className="text-gray-700 text-sm font-medium mb-1">
                Subject *
              </Text>
              <TextInput
                className="bg-gray-50 rounded-xl px-4 py-3 mb-4 border border-gray-200"
                placeholder="What is your question about?"
                value={contactForm.subject}
                onChangeText={(text) =>
                  setContactForm({ ...contactForm, subject: text })
                }
              />

              <Text className="text-gray-700 text-sm font-medium mb-1">
                Message *
              </Text>
              <TextInput
                className="bg-gray-50 rounded-xl px-4 py-3 mb-6 border border-gray-200"
                placeholder="Please describe your issue..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={contactForm.message}
                onChangeText={(text) =>
                  setContactForm({ ...contactForm, message: text })
                }
              />

              <View className="flex-row space-x-3 mb-4">
                <TouchableOpacity
                  onPress={() => setModalVisible(false)}
                  className="flex-1 bg-gray-200 py-3 rounded-xl"
                >
                  <Text className="text-center text-gray-700 font-medium">
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleContactSubmit}
                  className="flex-1 bg-[#0b4f6c] py-3 rounded-xl"
                >
                  <Text className="text-center text-white font-medium">
                    Send Message
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}