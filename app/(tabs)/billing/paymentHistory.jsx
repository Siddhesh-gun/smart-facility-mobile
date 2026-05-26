// import { Ionicons } from "@expo/vector-icons";
// import { Image, ScrollView, Text, View } from "react-native";

// export default function PaymentHistoryScreen() {
//   const payments = [
//     {
//       id: 1,
//       date: "Jan 15, 2024",
//       amount: "$127.5",
//       status: "Success",
//       method: "Card",
//       bank: "XYZ",
//       reference: "TXN123456",
//     },
//     {
//       id: 2,
//       date: "Dec 15, 2023",
//       amount: "$142.3",
//       status: "Failed",
//       method: "UPI",
//       bank: "Google Pay",
//       reference: "TXN654321",
//     },
//     {
//       id: 3,
//       date: "Nov 15, 2023",
//       amount: "$98.75",
//       status: "Success",
//       method: "NetBanking",
//       bank: "XYZ",
//       reference: "TXN789012",
//     },
//   ];

//   return (
//     <View className="flex-1 bg-gray-50 mt-16">
//       <ScrollView showsVerticalScrollIndicator={false}>
//         <View className="px-6 space-y-4 mb-20 gap-4">
//           {payments.map((payment) => (
//             <PaymentCard key={payment.id} payment={payment} />
//           ))}
//         </View>
//       </ScrollView>
//     </View>
//   );
// }

// function PaymentCard({ payment }) {
//   const isSuccess = payment.status === "Success";

//   return (
//     <View
//       className="bg-white rounded-2xl p-4 border border-gray-200"
//       style={{ elevation: 2 }}
//     >
//       {/* Top Row */}
//       <View className="flex-row justify-between items-center">
//         {/* Amount with Dirham Icon */}
//         <View className="flex-row items-center">
//           <Image
//             source={{
//               uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
//             }}
//             style={{
//               width: 14,
//               height: 16,
//               tintColor: "#111827",
//               marginRight: 0,
//               transform: [{ scale: 1.25 }],
//             }}
//             resizeMode="contain"
//           />
//           <Text className="font-semibold text-gray-900">
//             {payment.amount.replace("$", "")}
//           </Text>
//         </View>

//         <View
//           className={`px-3 py-1 rounded-full ${
//             isSuccess ? "bg-green-100" : "bg-red-100"
//           }`}
//         >
//           <Text
//             className={`text-xs font-medium ${
//               isSuccess ? "text-green-600" : "text-red-600"
//             }`}
//           >
//             {payment.status}
//           </Text>
//         </View>
//       </View>

//       <Text className="text-gray-500 text-sm mt-1">{payment.date}</Text>
//       <View className="h-[1px] bg-gray-200 my-3" />

//       <View className="flex-row justify-between">
//         <View>
//           <Text className="text-gray-500 text-xs">Payment Method</Text>
//           <Text className="font-medium text-gray-900">{payment.method}</Text>
//         </View>

//         <View>
//           <Text className="text-gray-500 text-xs">Bank / App</Text>
//           <Text className="font-medium text-gray-900">{payment.bank}</Text>
//         </View>
//       </View>

//       {/* Reference */}
//       <View className="mt-3">
//         <Text className="text-gray-500 text-xs">Reference ID</Text>
//         <Text className="text-gray-700 text-sm">{payment.reference}</Text>
//       </View>

//       {/* Failed Info */}
//       {!isSuccess && (
//         <View className="flex-row items-center mt-3">
//           <Ionicons name="alert-circle-outline" size={16} color="#ef4444" />
//           <Text className="text-red-600 text-xs ml-2">
//             Payment failed. Amount will be refunded if debited.
//           </Text>
//         </View>
//       )}
//     </View>
//   );
// }

import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Image,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PaymentHistoryScreen() {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const payments = [
    {
      id: 1,
      date: "Jan 15, 2024",
      amount: "$127.5",
      status: "Success",
      method: "Card",
      bank: "XYZ Bank",
      reference: "TXN123456",
      cardLast4: "6789",
      transactionTime: "10:30 AM",
      description: "AC Bill Payment - Jan 2024",
    },
    {
      id: 2,
      date: "Dec 15, 2023",
      amount: "$142.3",
      status: "Failed",
      method: "UPI",
      bank: "Google Pay",
      reference: "TXN654321",
      upiId: "user@okhdfcbank",
      transactionTime: "09:15 AM",
      description: "AC Bill Payment - Dec 2023",
    },
    {
      id: 3,
      date: "Nov 15, 2023",
      amount: "$98.75",
      status: "Success",
      method: "NetBanking",
      bank: "XYZ Bank",
      reference: "TXN789012",
      accountLast4: "1234",
      transactionTime: "02:45 PM",
      description: "AC Bill Payment - Nov 2023",
    },
  ];

  const openDetails = (payment) => {
    setSelectedPayment(payment);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedPayment(null);
  };

  return (
    <View className="flex-1 bg-[#0b4f6c]">
      <SafeAreaView className="flex-1 bg-[#0b4f6c]">
        {/* Header */}
        <View className="px-6 pt-0 pb-6">
          <View className="rounded-2xl p-5 items-center justify-center">
            <Text className="text-white font-semibold text-base">
              Your Transactions
            </Text>
            <Text className="text-white/80 text-sm mt-1">
              All your past payments are listed below
            </Text>
          </View>
        </View>

        {/* White Card Area */}
        <View className="flex-1 bg-white rounded-t-[40px] pt-6">
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 120 }}
          >
            <View className="px-6 space-y-4">
              {payments.map((payment) => (
                <TouchableOpacity
                  key={payment.id}
                  onPress={() => openDetails(payment)}
                  activeOpacity={0.7}
                >
                  <PaymentCard payment={payment} />
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Payment Details Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <TouchableWithoutFeedback onPress={closeModal}>
          <View className="flex-1 justify-end bg-black/50">
            <TouchableWithoutFeedback>
              <View className="bg-white rounded-t-3xl p-6">
                {/* Modal Header */}
                <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xl font-bold text-gray-900">
                    Payment Details
                  </Text>
                  <TouchableOpacity onPress={closeModal}>
                    <Ionicons name="close" size={24} color="#6b7280" />
                  </TouchableOpacity>
                </View>

                {selectedPayment && (
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Amount & Status */}
                    <View className="flex-row justify-between items-center mb-4">
                      <View>
                        <Text className="text-gray-500 text-sm">Amount</Text>
                        <Text className="text-2xl font-bold text-gray-900">
                          {selectedPayment.amount}
                        </Text>
                      </View>
                      <View
                        className={`px-3 py-1 rounded-full ${selectedPayment.status === "Success"
                          ? "bg-green-100"
                          : "bg-red-100"
                          }`}
                      >
                        <Text
                          className={`text-xs font-medium ${selectedPayment.status === "Success"
                            ? "text-green-600"
                            : "text-red-600"
                            }`}
                        >
                          {selectedPayment.status}
                        </Text>
                      </View>
                    </View>

                    {/* Divider */}
                    <View className="h-[1px] bg-gray-200 my-3" />

                    {/* Details Grid */}
                    <View className="flex-row flex-wrap justify-between">
                      <View className="w-1/2 mb-4">
                        <Text className="text-gray-500 text-xs">
                          Payment Date
                        </Text>
                        <Text className="font-medium text-gray-900">
                          {selectedPayment.date}
                        </Text>
                      </View>
                      <View className="w-1/2 mb-4">
                        <Text className="text-gray-500 text-xs">
                          Transaction Time
                        </Text>
                        <Text className="font-medium text-gray-900">
                          {selectedPayment.transactionTime || "N/A"}
                        </Text>
                      </View>
                      <View className="w-1/2 mb-4">
                        <Text className="text-gray-500 text-xs">
                          Payment Method
                        </Text>
                        <Text className="font-medium text-gray-900">
                          {selectedPayment.method}
                        </Text>
                      </View>
                      <View className="w-1/2 mb-4">
                        <Text className="text-gray-500 text-xs">
                          Bank / App
                        </Text>
                        <Text className="font-medium text-gray-900">
                          {selectedPayment.bank}
                        </Text>
                      </View>
                      <View className="w-full mb-4">
                        <Text className="text-gray-500 text-xs">
                          Reference ID
                        </Text>
                        <Text className="font-medium text-gray-900">
                          {selectedPayment.reference}
                        </Text>
                      </View>

                      {/* Dynamic fields based on method */}
                      {selectedPayment.method === "Card" &&
                        selectedPayment.cardLast4 && (
                          <View className="w-1/2 mb-4">
                            <Text className="text-gray-500 text-xs">
                              Card Last 4 Digits
                            </Text>
                            <Text className="font-medium text-gray-900">
                              •••• {selectedPayment.cardLast4}
                            </Text>
                          </View>
                        )}

                      {selectedPayment.method === "UPI" && selectedPayment.upiId && (
                        <View className="w-1/2 mb-4">
                          <Text className="text-gray-500 text-xs">UPI ID</Text>
                          <Text className="font-medium text-gray-900">
                            {selectedPayment.upiId}
                          </Text>
                        </View>
                      )}

                      {selectedPayment.method === "NetBanking" &&
                        selectedPayment.accountLast4 && (
                          <View className="w-1/2 mb-4">
                            <Text className="text-gray-500 text-xs">
                              Account Last 4 Digits
                            </Text>
                            <Text className="font-medium text-gray-900">
                              •••• {selectedPayment.accountLast4}
                            </Text>
                          </View>
                        )}

                      <View className="w-full mb-4">
                        <Text className="text-gray-500 text-xs">
                          Description
                        </Text>
                        <Text className="font-medium text-gray-900">
                          {selectedPayment.description}
                        </Text>
                      </View>
                    </View>

                    {/* Failed Payment Message */}
                    {selectedPayment.status !== "Success" && (
                      <View className="flex-row items-center mt-2 p-3 bg-red-50 rounded-xl">
                        <Ionicons
                          name="alert-circle-outline"
                          size={20}
                          color="#ef4444"
                        />
                        <Text className="text-red-600 text-sm ml-2 flex-1">
                          Payment failed. Amount will be refunded if debited.
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
}

/* ---------- Payment Card Component (unchanged but made presentational) ---------- */
function PaymentCard({ payment }) {
  const isSuccess = payment.status === "Success";

  return (
    <View className="bg-gray-50 rounded-2xl p-4 border border-gray-200 mb-4">
      {/* Top Row */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center">
          <Image
            source={{
              uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
            }}
            style={{
              width: 14,
              height: 16,
              tintColor: "#111827",
              marginRight: 6,
              transform: [{ scale: 1.2 }],
            }}
            resizeMode="contain"
          />
          <Text className="font-semibold text-gray-900">
            {payment.amount.replace("$", "")}
          </Text>
        </View>

        <View
          className={`px-3 py-1 rounded-full ${isSuccess ? "bg-green-100" : "bg-red-100"
            }`}
        >
          <Text
            className={`text-xs font-medium ${isSuccess ? "text-green-600" : "text-red-600"
              }`}
          >
            {payment.status}
          </Text>
        </View>
      </View>

      <Text className="text-gray-500 text-sm mt-1">{payment.date}</Text>
      <View className="h-[1px] bg-gray-200 my-3" />

      <View className="flex-row justify-between">
        <View>
          <Text className="text-gray-500 text-xs">Payment Method</Text>
          <Text className="font-medium text-gray-900">{payment.method}</Text>
        </View>

        <View>
          <Text className="text-gray-500 text-xs">Bank / App</Text>
          <Text className="font-medium text-gray-900">{payment.bank}</Text>
        </View>
      </View>

      <View className="mt-3">
        <Text className="text-gray-500 text-xs">Reference ID</Text>
        <Text className="text-gray-700 text-sm">{payment.reference}</Text>
      </View>

      {!isSuccess && (
        <View className="flex-row items-center mt-3">
          <Ionicons name="alert-circle-outline" size={16} color="#ef4444" />
          <Text className="text-red-600 text-xs ml-2">
            Payment failed. Amount will be refunded if debited.
          </Text>
        </View>
      )}
    </View>
  );
}