// import { Ionicons } from "@expo/vector-icons";
// import { ChevronDown, UploadCloud } from "lucide-react-native";
// import { useState } from "react";
// import {
//   Pressable,
//   ScrollView,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";

// export default function Billing() {
//   const [tab, setTab] = useState("raise"); // raise | track

//   return (
//     <View className="flex-1 bg-white">
//       <View className="flex-row bg-gray-100 rounded-full mx-4 mt-4 p-1">
//         <Pressable onPress={() => setTab("raise")} className="flex-1">
//           <View
//             className={`flex-row items-center justify-center gap-2 rounded-full py-2 ${
//               tab === "raise" ? "bg-white" : "bg-transparent"
//             }`}
//             style={{
//               elevation: tab === "raise" ? 2 : 0, // Android shadow
//             }}
//           >
//             <Ionicons
//               name="alert-circle-outline"
//               size={16}
//               color={tab === "raise" ? "#111827" : "#9ca3af"}
//             />
//             <Text
//               className={`font-medium ${
//                 tab === "raise" ? "text-gray-900" : "text-gray-400"
//               }`}
//             >
//               Raise Dispute
//             </Text>
//           </View>
//         </Pressable>

//         <Pressable onPress={() => setTab("track")} className="flex-1">
//           <View
//             className={`flex-row items-center justify-center gap-2 rounded-full py-2 ${
//               tab === "track" ? "bg-white" : "bg-transparent"
//             }`}
//             style={{
//               elevation: tab === "track" ? 2 : 0,
//             }}
//           >
//             <Ionicons
//               name="time-outline"
//               size={16}
//               color={tab === "track" ? "#111827" : "#9ca3af"}
//             />
//             <Text
//               className={`font-medium ${
//                 tab === "track" ? "text-gray-900" : "text-gray-400"
//               }`}
//             >
//               Track Status
//             </Text>
//           </View>
//         </Pressable>
//       </View>

//       {/* Page Content */}
//       <View className="flex-1">
//         {tab === "raise" ? <RaiseDispute /> : <TrackStatus />}
//       </View>
//     </View>
//   );
// }

// /* ------------------ RAISE DISPUTE ------------------ */
// function RaiseDispute() {
//   return (
//     <ScrollView className="px-4 pt-6">
//       <Text className="text-gray-600 mb-2">Select Bill</Text>
//       <TouchableOpacity className="border border-gray-300 rounded-xl px-4 py-4 flex-row justify-between mb-4">
//         <Text className="text-gray-400">Choose a bill to dispute</Text>
//         <ChevronDown size={18} color="#9ca3af" />
//       </TouchableOpacity>

//       <Text className="text-gray-600 mb-2">Dispute Reason</Text>
//       <TouchableOpacity className="border border-gray-300 rounded-xl px-4 py-4 flex-row justify-between mb-4">
//         <Text className="text-gray-400">Select reason for dispute</Text>
//         <ChevronDown size={18} color="#9ca3af" />
//       </TouchableOpacity>

//       <Text className="text-gray-600 mb-2">Description</Text>
//       <TextInput
//         multiline
//         placeholder="Please provide details about your dispute..."
//         className="border border-gray-300 rounded-xl p-4 h-32 mb-4"
//       />

//       <Text className="text-gray-600 mb-2">
//         Supporting Documents (Optional)
//       </Text>
//       <TouchableOpacity className="border border-dashed border-gray-300 rounded-xl py-8 items-center mb-8">
//         <UploadCloud size={28} color="#6b7280" />
//         <Text className="text-gray-500 mt-2">
//           Tap to upload photos or documents
//         </Text>
//         <Text className="text-xs text-gray-400 mt-1">
//           PNG, JPG, PDF up to 10MB
//         </Text>
//       </TouchableOpacity>

//       <TouchableOpacity className="bg-[#3f6289] py-4 rounded-full mb-20">
//         <Text className="text-white text-center font-semibold text-lg">
//           Submit Dispute
//         </Text>
//       </TouchableOpacity>
//     </ScrollView>
//   );
// }

// function TrackStatus() {
//   return (
//     <ScrollView className="px-4 mt-6">
//       <StatusCard
//         month="December 2023"
//         issue="Incorrect meter reading"
//         status="Under Review"
//         statusColor="blue"
//         date="Submitted Jan 5, 2024"
//       />

//       <StatusCard
//         month="October 2023"
//         issue="Billing error"
//         status="Resolved"
//         statusColor="green"
//         date="Submitted Nov 2, 2023"
//       />
//     </ScrollView>
//   );
// }

// function StatusCard({ month, issue, status, statusColor, date }) {
//   return (
//     <View className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-gray-100">
//       <View className="flex-row justify-between items-center">
//         <View>
//           <Text className="font-semibold">{month}</Text>
//           <Text className="text-gray-500 text-sm mt-1">{issue}</Text>
//         </View>

//         <View
//           className={`px-3 py-1 rounded-full ${
//             statusColor === "green" ? "bg-green-100" : "bg-blue-100"
//           }`}
//         >
//           <Text
//             className={`text-xs font-medium   ${
//               statusColor === "green" ? "text-green-600" : "text-blue-600"
//             }`}
//           >
//             {status}
//           </Text>
//         </View>
//       </View>

//       <View className="flex-row justify-between mt-4">
//         <Text className="text-xs text-gray-500">{date}</Text>
//         <Text className="text-teal-500 font-medium text-sm">View Details</Text>
//       </View>
//     </View>
//   );
// }

import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { ChevronDown, UploadCloud } from "lucide-react-native";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Billing() {
  const tabState = useState("raise");
  const tab = tabState[0];
  const setTab = tabState[1];

  return (
    <View className="flex-1 bg-[#0F5C6D]">
      <SafeAreaView edges={["left", "right", "bottom"]} className="flex-1 bg-[#0F5C6D]">
        <View className="px-6 pt-8 pb-24">
          <View className="flex-row bg-[#1F6E7A] rounded-full p-1">
            <Pressable
              onPress={() => setTab("raise")}
              className={`flex-1 mx-1 rounded-full ${tab === "raise" ? "bg-white" : ""}`}
            >
              <View className="items-center py-3">
                <Text className={tab === "raise" ? "text-[#0F5C6D]" : "text-white/70"}>
                  Raise Dispute
                </Text>
              </View>
            </Pressable>
            <Pressable
              onPress={() => setTab("track")}
              className={`flex-1 mx-1 rounded-full ${tab === "track" ? "bg-white" : ""}`}
            >
              <View className="items-center py-3">
                <Text className={tab === "track" ? "text-[#0F5C6D]" : "text-white/70"}>
                  Track Status
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        <View className="flex-1 bg-white rounded-t-[32px] -mt-16 pt-6">
          {tab === "raise" ? <RaiseDispute /> : <TrackStatus />}
        </View>
      </SafeAreaView>
    </View>
  );
}

// ------------------ RAISE DISPUTE (unchanged) ------------------
function RaiseDispute() {
  const [form, setForm] = useState({
    billId: "",
    disputeType: "",
    subject: "",
    description: "",
    priority: "Medium",
    disputedAmount: "",
  });

  const [subjectCharCount, setSubjectCharCount] = useState(0);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});

  const bills = [
    { id: "INV-2024-003", label: "March 2024 - AED 1,507.76" },
    { id: "INV-2024-002", label: "February 2024 - AED 980.00" },
    { id: "INV-2024-001", label: "January 2024 - AED 650.00" },
  ];

  const disputeTypes = [
    "Billing Error",
    "Meter Issue",
    "Late Payment Penalty",
    "Common Area Charges",
    "Meter Reading",
  ];

  const [showBillDropdown, setShowBillDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["image/*", "application/pdf", "video/*"],
      multiple: true,
    });

    if (!result.canceled) {
      const validFiles = result.assets.filter(
        (file) => file.size && file.size <= 10 * 1024 * 1024
      );
      setFiles((prev) => [...prev, ...validFiles]);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.billId) newErrors.billId = "Please select a bill";
    if (!form.disputeType) newErrors.disputeType = "Please select dispute type";
    if (!form.subject.trim()) newErrors.subject = "Subject is required";
    if (subjectCharCount < 5)
      newErrors.subject = "Subject must be at least 5 characters";
    if (!form.description.trim())
      newErrors.description = "Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      alert("Dispute submitted successfully!");
    }
  };

  return (
    <ScrollView className="px-6" showsVerticalScrollIndicator={false}>
      <Text className="text-gray-700 font-medium mb-1">
        Select Bill <Text className="text-red-500">*</Text>
      </Text>

      <TouchableOpacity
        onPress={() => setShowBillDropdown(!showBillDropdown)}
        className="border border-gray-300 rounded-xl px-4 py-3 flex-row justify-between items-center mb-2"
      >
        <Text className={form.billId ? "text-gray-900" : "text-gray-400"}>
          {form.billId
            ? bills.find((b) => b.id === form.billId)?.label
            : "Select a bill"}
        </Text>
        <ChevronDown size={18} color="#9ca3af" />
      </TouchableOpacity>

      {showBillDropdown && (
        <View className="border border-gray-200 rounded-xl bg-white mb-4">
          {bills.map((bill) => (
            <TouchableOpacity
              key={bill.id}
              onPress={() => {
                setForm({ ...form, billId: bill.id });
                setShowBillDropdown(false);
              }}
              className="px-4 py-3 border-b border-gray-100"
            >
              <Text>{bill.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {errors.billId && (
        <Text className="text-red-500 text-xs mb-2">{errors.billId}</Text>
      )}

      <Text className="text-gray-700 font-medium mb-1">
        Dispute Type <Text className="text-red-500">*</Text>
      </Text>

      <TouchableOpacity
        onPress={() => setShowTypeDropdown(!showTypeDropdown)}
        className="border border-gray-300 rounded-xl px-4 py-3 flex-row justify-between items-center mb-2"
      >
        <Text
          className={form.disputeType ? "text-gray-900" : "text-gray-400"}
        >
          {form.disputeType || "Select dispute type"}
        </Text>
        <ChevronDown size={18} color="#9ca3af" />
      </TouchableOpacity>

      {showTypeDropdown && (
        <View className="border border-gray-200 rounded-xl bg-white mb-4">
          {disputeTypes.map((type) => (
            <TouchableOpacity
              key={type}
              onPress={() => {
                setForm({ ...form, disputeType: type });
                setShowTypeDropdown(false);
              }}
              className="px-4 py-3 border-b border-gray-100"
            >
              <Text>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {errors.disputeType && (
        <Text className="text-red-500 text-xs mb-2">
          {errors.disputeType}
        </Text>
      )}

      <Text className="text-gray-700 font-medium mb-1">
        Subject <Text className="text-red-500">*</Text>
      </Text>

      <TextInput
        className="border border-gray-300 rounded-xl p-3 mb-1"
        placeholder="Brief summary"
        value={form.subject}
        onChangeText={(text) => {
          setForm({ ...form, subject: text });
          setSubjectCharCount(text.length);
        }}
        maxLength={100}
      />

      <Text className="text-right text-gray-400 text-xs mb-2">
        {subjectCharCount}/100
      </Text>

      <TextInput
        multiline
        className="border border-gray-300 rounded-xl p-3 h-32 mb-4"
        placeholder="Detailed description"
        value={form.description}
        onChangeText={(text) =>
          setForm({ ...form, description: text })
        }
      />

      <Text className="text-gray-700 font-medium mb-2">
        Priority Level
      </Text>

      <View className="flex-row justify-between mb-3">
        {["Low", "Medium", "High"].map((level) => {
          const getColor = () => {
            switch (level) {
              case "Low":
                return "#16a34a"; // green
              case "Medium":
                return "#f97316"; // orange
              case "High":
                return "#dc2626"; // red
              default:
                return "#000";
            }
          };

          return (
            <TouchableOpacity
              key={level}
              onPress={() => setForm({ ...form, priority: level })}
              className="flex-row items-center"
              style={{ minWidth: 90 }}
            >
              {/* OUTER CIRCLE */}
              <View
                className="w-5 h-5 border-2 rounded-full mr-2 items-center justify-center"
                style={{ borderColor: getColor() }}
              >
                {/* INNER SELECTED DOT */}
                {form.priority === level && (
                  <View
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getColor() }}
                  />
                )}
              </View>

              {/* TEXT */}
              <Text style={{ color: getColor() }}>{level}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        onPress={pickDocument}
        className="border border-dashed rounded-xl py-6 items-center mb-4"
      >
        <UploadCloud size={30} />
        <Text>Upload Files</Text>
      </TouchableOpacity>

      {files.map((file, index) => (
        <View
          key={index}
          className="flex-row justify-between bg-gray-100 p-3 mb-2 rounded-lg"
        >
          <Text numberOfLines={1}>{file.name}</Text>
          <TouchableOpacity onPress={() => removeFile(index)}>
            <Ionicons name="close-circle" size={20} color="red" />
          </TouchableOpacity>
        </View>
      ))}

      <View className="flex-row justify-between mt-6 mb-24">
        <TouchableOpacity
          className="flex-1 border py-3 rounded-full mr-2"
          onPress={() => {
            setForm({
              billId: "",
              disputeType: "",
              subject: "",
              description: "",
              priority: "Medium",
              disputedAmount: "",
            });
            setFiles([]);
          }}
        >
          <Text className="text-center">Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="flex-1 bg-[#B8964A] py-3 rounded-full ml-2"
          onPress={handleSubmit}
        >
          <Text className="text-white text-center">
            Submit Dispute
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ------------------ TRACK STATUS (with visible attachment & messages) ------------------
function TrackStatus() {
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replyAttachments, setReplyAttachments] = useState([]);

  // Hardcoded dispute data – the one with ID DSP-2024-003 includes attachment & messages
  const disputes = [
    {
      id: "DSP-2024-001",
      billId: "INV-2024-003",
      billPeriod: "March 2024",
      disputeType: "Billing Error",
      dateRaised: "20 Mar 2024, 10:15 AM",
      billAmount: "AED 1,507.76",
      disputedAmount: "AED 500.00",
      description: "My consumption this month seems unusually high compared to previous months.",
      subject: "Incorrect consumption reading",
      status: "Open",
      priority: "High",
      assignedTo: "Sarah Ahmed",
      resolution: "Under investigation by technical team. Awaiting meter data verification.",
      attachments: [],
      messages: [],
    },
    {
      id: "DSP-2024-002",
      billId: "INV-2024-002",
      billPeriod: "February 2024",
      disputeType: "Meter Issue",
      dateRaised: "15 Feb 2024, 09:00 AM",
      billAmount: "AED 980.00",
      disputedAmount: "AED 200.00",
      description: "My meter has been showing erratic readings and blinking error codes.",
      subject: "Meter not working properly",
      status: "In Progress",
      priority: "Medium",
      assignedTo: "Omar Khalid",
      resolution: "Meter testing scheduled for next week. Technician will visit site.",
      attachments: [],
      messages: [],
    },
    {
      // THIS DISPUTE HAS THE ATTACHMENT AND MESSAGES
      id: "DSP-2024-003",
      billId: "INV-2024-001",
      billPeriod: "January 2024",
      disputeType: "Late Payment Penalty",
      dateRaised: "5 Jan 2024, 04:45 PM",
      billAmount: "AED 1,565.25",
      disputedAmount: "AED 50.00",
      description: "I was charged a late payment penalty but I paid before the due date. Please remove the penalty.",
      subject: "Penalty charged incorrectly",
      status: "Resolved",
      priority: "Low",
      assignedTo: "Billing Team",
      resolution: "Penalty removed. Adjusted amount will reflect in next bill.",
      attachments: [
        { name: "payment_receipt.pdf", size: "0.8 MB", uri: "payment_receipt.pdf" }
      ],
      messages: [
        {
          text: "I paid my January bill on Jan 28th but I was charged a late penalty. Please check.",
          timestamp: "5 Jan 2024, 04:45 PM",
          status: "Read",
          isUser: true,
        },
        {
          text: "We've verified your payment and confirmed it was received on time. The penalty has been removed from your account.",
          timestamp: "6 Jan 2024, 10:15 AM",
          isUser: false,
        },
        {
          text: "Thank you for the quick resolution.",
          timestamp: "6 Jan 2024, 11:20 AM",
          status: "Read",
          isUser: true,
        },
      ],
    },
    {
      id: "DSP-2024-004",
      billId: "INV-2024-004",
      billPeriod: "April 2024",
      disputeType: "Common Area Charges",
      dateRaised: "1 Apr 2024, 11:20 AM",
      billAmount: "AED 850.00",
      disputedAmount: "AED 150.00",
      description: "Common area charges for this month are significantly higher than the agreed amount.",
      subject: "Common area charges seem high",
      status: "Open",
      priority: "Medium",
      assignedTo: "Ahmed Rashed",
      resolution: "Awaiting committee review and breakdown of charges.",
      attachments: [],
      messages: [],
    },
    {
      id: "DSP-2024-005",
      billId: "INV-2024-005",
      billPeriod: "May 2024",
      disputeType: "Meter Reading",
      dateRaised: "10 May 2024, 02:15 PM",
      billAmount: "AED 720.50",
      disputedAmount: "AED 120.00",
      description: "The meter reading on my bill doesn't match the actual meter display.",
      subject: "Meter reading not updated",
      status: "Closed",
      priority: "Low",
      assignedTo: "Mona Hassan",
      resolution: "Reading updated in system. Adjustment will appear in next month's bill.",
      attachments: [],
      messages: [],
    },
  ];

  const openDetails = (dispute) => {
    setSelectedDispute(dispute);
    setReplyAttachments([]);
    setReplyText("");
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedDispute(null);
    setReplyAttachments([]);
    setReplyText("");
  };

  const pickReplyAttachment = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["image/*", "application/pdf", "video/*"],
      multiple: false,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const file = result.assets[0];
      setReplyAttachments(prev => [
        ...prev,
        {
          name: file.name,
          size: file.size ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : "Unknown",
          uri: file.uri,
        },
      ]);
    }
  };

  const removeReplyAttachment = (index) => {
    setReplyAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const sendReply = () => {
    if (!replyText.trim() && replyAttachments.length === 0) return;
    if (selectedDispute) {
      const newMessage = {
        text: replyText.trim() || "(Attachment only)",
        timestamp: new Date().toLocaleString(),
        isUser: true,
        status: "Sent",
      };
      if (replyAttachments.length > 0) {
        newMessage.attachments = replyAttachments.map(a => ({ name: a.name, size: a.size }));
      }
      selectedDispute.messages.push(newMessage);
      if (replyAttachments.length > 0) {
        if (!selectedDispute.attachments) selectedDispute.attachments = [];
        selectedDispute.attachments.push(...replyAttachments);
      }
      setSelectedDispute({ ...selectedDispute });
      setReplyText("");
      setReplyAttachments([]);
      alert("Reply sent (simulated)");
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "open": return "bg-red-100 text-red-600";
      case "in progress": return "bg-yellow-100 text-yellow-600";
      case "resolved": return "bg-green-100 text-green-600";
      case "closed": return "bg-gray-100 text-gray-600";
      default: return "bg-gray-100 text-gray-600";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case "high": return "text-red-600 bg-red-50";
      case "medium": return "text-orange-600 bg-orange-50";
      default: return "text-green-600 bg-green-50";
    }
  };

  return (
    <>
      <ScrollView className="px-6 mt-3">
        {disputes.map((dispute) => (
          <TouchableOpacity
            key={dispute.id}
            onPress={() => openDetails(dispute)}
            className="bg-white rounded-2xl p-4 mb-4 border border-gray-100 shadow-sm"
          >
            <View className="flex-row justify-between mb-3">
              <View>
                <Text className="text-xs text-gray-500">Dispute ID</Text>
                <Text className="font-semibold text-gray-900">{dispute.id}</Text>
              </View>
              <View className="items-end">
                <Text className="text-xs text-gray-500">Bill ID</Text>
                <Text className="font-semibold text-gray-900">{dispute.billId}</Text>
              </View>
            </View>
            <View className="mb-3">
              <Text className="text-xs text-gray-500 mb-1">Subject</Text>
              <Text className="text-sm text-gray-800">{dispute.subject}</Text>
            </View>
            <View className="flex-row justify-between mt-2">
              <View className={`px-3 py-1 rounded-full ${getStatusColor(dispute.status)}`}>
                <Text className="text-xs font-medium">{dispute.status}</Text>
              </View>
              <View className={`px-3 py-1 rounded-full ${getPriorityColor(dispute.priority)}`}>
                <Text className="text-xs font-medium">{dispute.priority}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white rounded-t-3xl p-6 max-h-[90%]">
            <View className="flex-row justify-between items-center mb-5">
              <Text className="text-xl font-bold text-gray-800">Dispute Details</Text>
              <TouchableOpacity onPress={closeModal} className="p-1">
                <Ionicons name="close" size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {selectedDispute && (
              <ScrollView showsVerticalScrollIndicator={false} className="mb-4">
                {/* Status badge */}
                <View className="mb-4 self-start">
                  <View className={`px-3 py-1 rounded-full ${getStatusColor(selectedDispute.status)}`}>
                    <Text className="text-xs font-medium">{selectedDispute.status}</Text>
                  </View>
                </View>

                {/* Basic details */}
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Bill Number</Text>
                  <Text className="font-semibold text-gray-900 text-base">{selectedDispute.billId}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Bill Period</Text>
                  <Text className="font-semibold text-gray-900">{selectedDispute.billPeriod}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Dispute Type</Text>
                  <Text className="font-semibold text-gray-900">{selectedDispute.disputeType}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Date Raised</Text>
                  <Text className="font-semibold text-gray-900">{selectedDispute.dateRaised}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Bill Amount</Text>
                  <Text className="font-semibold text-gray-900">{selectedDispute.billAmount}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Disputed Amount</Text>
                  <Text className="font-semibold text-gray-900">{selectedDispute.disputedAmount}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Description</Text>
                  <Text className="text-gray-800 leading-5">{selectedDispute.description}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-3">
                  <Text className="text-xs text-gray-500 mb-1">Assigned to</Text>
                  <Text className="font-semibold text-gray-900">{selectedDispute.assignedTo}</Text>
                </View>
                <View className="bg-gray-50 p-4 rounded-xl mb-4">
                  <Text className="text-xs text-gray-500 mb-1">Resolution</Text>
                  <Text className="text-gray-800 leading-5">{selectedDispute.resolution}</Text>
                </View>

                {/* ATTACHMENTS SECTION - shown only if there are attachments */}
                {selectedDispute.attachments && selectedDispute.attachments.length > 0 && (
                  <View className="mb-4">
                    <Text className="font-semibold text-gray-800 mb-2">Attachments</Text>
                    {selectedDispute.attachments.map((file, idx) => (
                      <View key={idx} className="flex-row justify-between items-center bg-gray-100 p-3 rounded-lg mb-2">
                        <View className="flex-row items-center flex-1">
                          <Ionicons name="document-attach" size={20} color="#4b5563" />
                          <Text className="ml-2 text-gray-800 flex-1" numberOfLines={1}>{file.name}</Text>
                          <Text className="ml-2 text-xs text-gray-500">{file.size}</Text>
                        </View>
                        <TouchableOpacity>
                          <Ionicons name="download-outline" size={20} color="#0F5C6D" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                {/* MESSAGES SECTION - shown only if there are messages */}
                {selectedDispute.messages && selectedDispute.messages.length > 0 && (
                  <View className="mb-4">
                    <Text className="font-semibold text-gray-800 mb-2">Messages</Text>
                    {selectedDispute.messages.map((msg, idx) => (
                      <View key={idx} className={`mb-3 ${msg.isUser ? 'items-end' : 'items-start'}`}>
                        <View className={`max-w-[80%] p-3 rounded-xl ${msg.isUser ? 'bg-[#0F5C6D]' : 'bg-gray-100'}`}>
                          <Text className={msg.isUser ? 'text-white' : 'text-gray-800'}>{msg.text}</Text>
                          {msg.attachments && msg.attachments.map((att, i) => (
                            <View key={i} className="flex-row items-center mt-1">
                              <Ionicons name="attach" size={14} color={msg.isUser ? "#ccc" : "#666"} />
                              <Text className={`text-xs ml-1 ${msg.isUser ? 'text-gray-200' : 'text-gray-500'}`}>{att.name}</Text>
                            </View>
                          ))}
                        </View>
                        <View className="flex-row mt-1">
                          <Text className="text-xs text-gray-400 mr-2">{msg.timestamp}</Text>
                          {msg.status && <Text className="text-xs text-gray-400">{msg.status}</Text>}
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                <View className="h-px bg-gray-200 my-2" />

                {/* Reply input with attach button */}
                <Text className="font-semibold text-gray-800 mb-2 mt-3">Add a Reply</Text>

                {replyAttachments.length > 0 && (
                  <View className="mb-2">
                    {replyAttachments.map((file, idx) => (
                      <View key={idx} className="flex-row justify-between items-center bg-gray-100 p-2 rounded-lg mb-1">
                        <View className="flex-row items-center flex-1">
                          <Ionicons name="document-attach" size={16} color="#4b5563" />
                          <Text className="ml-2 text-sm text-gray-700 flex-1" numberOfLines={1}>{file.name}</Text>
                          <Text className="ml-2 text-xs text-gray-500">{file.size}</Text>
                        </View>
                        <TouchableOpacity onPress={() => removeReplyAttachment(idx)}>
                          <Ionicons name="close-circle" size={20} color="red" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}

                <View className="flex-row items-center space-x-2 mb-3">
                  <TextInput
                    className="flex-1 border border-gray-300 rounded-xl p-3 bg-white"
                    placeholder="Type your message here..."
                    value={replyText}
                    onChangeText={setReplyText}
                    multiline
                    numberOfLines={2}
                    textAlignVertical="top"
                  />
                  <TouchableOpacity onPress={pickReplyAttachment} className="p-2 bg-gray-100 rounded-full">
                    <Ionicons name="attach" size={24} color="#0F5C6D" />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={sendReply}
                  className="bg-[#B8964A] py-3 rounded-full items-center mb-6"
                >
                  <Text className="text-white font-semibold">Send Reply</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}