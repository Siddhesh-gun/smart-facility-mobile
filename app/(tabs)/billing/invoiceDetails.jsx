import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Import the buildings data (you might want to move this to a separate file)
const buildings = [
  {
    id: 1,
    name: "Azizi Rivera",
    location: "Dubai Creek Harbour",
    unit: "Unit 103",
    bills: [
      {
        id: 1,
        month: "January",
        year: "2024",
        status: "Pending",
        amount: 127.5,
        due: "Due: Jan 15, 2024",
        invoiceNumber: "INV-2024-001",
        description: "Service charges for January 2024",
        issueDate: "January 1, 2024",
        dueDate: "January 15, 2024",
      },
      {
        id: 2,
        month: "December",
        year: "2023",
        status: "Paid",
        amount: 142.3,
        due: "Due: Dec 15, 2023",
        invoiceNumber: "INV-2023-142",
        description: "Service charges for December 2023",
        issueDate: "December 1, 2023",
        dueDate: "December 15, 2023",
        paidDate: "December 14, 2023",
        paymentMethod: "Credit Card",
      },
      {
        id: 3,
        month: "November",
        year: "2023",
        status: "Paid",
        amount: 98.75,
        due: "Due: Nov 15, 2023",
        invoiceNumber: "INV-2023-098",
        description: "Service charges for November 2023",
        issueDate: "November 1, 2023",
        dueDate: "November 15, 2023",
        paidDate: "November 14, 2023",
        paymentMethod: "Bank Transfer",
      },
    ],
  },
  {
    id: 2,
    name: "Azizi Aura",
    location: "Al Furjan",
    unit: "Unit 205",
    bills: [
      {
        id: 1,
        month: "January",
        year: "2024",
        status: "Pending",
        amount: 168.75,
        due: "Due: Jan 18, 2024",
        invoiceNumber: "INV-2024-002",
        description: "Service charges for January 2024",
        issueDate: "January 1, 2024",
        dueDate: "January 18, 2024",
      },
      {
        id: 2,
        month: "December",
        year: "2023",
        status: "Paid",
        amount: 152.4,
        due: "Due: Dec 18, 2023",
        invoiceNumber: "INV-2023-152",
        description: "Service charges for December 2023",
        issueDate: "December 1, 2023",
        dueDate: "December 18, 2023",
        paidDate: "December 17, 2023",
        paymentMethod: "Credit Card",
      },
      {
        id: 3,
        month: "November",
        year: "2023",
        status: "Paid",
        amount: 145.2,
        due: "Due: Nov 18, 2023",
        invoiceNumber: "INV-2023-145",
        description: "Service charges for November 2023",
        issueDate: "November 1, 2023",
        dueDate: "November 18, 2023",
        paidDate: "November 17, 2023",
        paymentMethod: "Credit Card",
      },
    ],
  },
  {
    id: 3,
    name: "Azizi Iris",
    location: "Dubai Studio City",
    unit: "Unit 307",
    bills: [
      {
        id: 1,
        month: "January",
        year: "2024",
        status: "Pending",
        amount: 98.25,
        due: "Due: Jan 12, 2024",
        invoiceNumber: "INV-2024-003",
        description: "Service charges for January 2024",
        issueDate: "January 1, 2024",
        dueDate: "January 12, 2024",
      },
      {
        id: 2,
        month: "December",
        year: "2023",
        status: "Paid",
        amount: 105.8,
        due: "Due: Dec 12, 2023",
        invoiceNumber: "INV-2023-105",
        description: "Service charges for December 2023",
        issueDate: "December 1, 2023",
        dueDate: "December 12, 2023",
        paidDate: "December 11, 2023",
        paymentMethod: "Credit Card",
      },
      {
        id: 3,
        month: "November",
        year: "2023",
        status: "Paid",
        amount: 92.4,
        due: "Due: Nov 12, 2023",
        invoiceNumber: "INV-2023-092",
        description: "Service charges for November 2023",
        issueDate: "November 1, 2023",
        dueDate: "November 12, 2023",
        paidDate: "November 11, 2023",
        paymentMethod: "Bank Transfer",
      },
    ],
  },
  {
    id: 4,
    name: "Azizi Venice",
    location: "Dubai South",
    unit: "Unit 412",
    bills: [
      {
        id: 1,
        month: "January",
        year: "2024",
        status: "Pending",
        amount: 142.3,
        due: "Due: Jan 20, 2024",
        invoiceNumber: "INV-2024-004",
        description: "Service charges for January 2024",
        issueDate: "January 1, 2024",
        dueDate: "January 20, 2024",
      },
      {
        id: 2,
        month: "December",
        year: "2023",
        status: "Paid",
        amount: 128.9,
        due: "Due: Dec 20, 2023",
        invoiceNumber: "INV-2023-128",
        description: "Service charges for December 2023",
        issueDate: "December 1, 2023",
        dueDate: "December 20, 2023",
        paidDate: "December 19, 2023",
        paymentMethod: "Credit Card",
      },
      {
        id: 3,
        month: "November",
        year: "2023",
        status: "Paid",
        amount: 135.6,
        due: "Due: Nov 20, 2023",
        invoiceNumber: "INV-2023-135",
        description: "Service charges for November 2023",
        issueDate: "November 1, 2023",
        dueDate: "November 20, 2023",
        paidDate: "November 19, 2023",
        paymentMethod: "Bank Transfer",
      },
    ],
  },
];

// Helper function to get invoice items with breakdown
const getInvoiceItems = (bill) => {
  return [
    {
      description: "Service Charges",
      amount: bill.amount * 0.7, // 70% of bill amount
    },
    {
      description: "Maintenance Fees",
      amount: bill.amount * 0.2, // 20% of bill amount
    },
    {
      description: "Utilities",
      amount: bill.amount * 0.1, // 10% of bill amount
    },
  ];
};

export default function InvoiceDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { billId, buildingId, status } = params;
  
  const [loading, setLoading] = useState(true);
  const [bill, setBill] = useState(null);
  const [building, setBuilding] = useState(null);
  const [invoiceItems, setInvoiceItems] = useState([]);

  useEffect(() => {
    // Find the building and bill data
    const foundBuilding = buildings.find(b => b.id === parseInt(buildingId));
    if (foundBuilding) {
      const foundBill = foundBuilding.bills.find(b => b.id === parseInt(billId));
      if (foundBill) {
        setBuilding(foundBuilding);
        setBill(foundBill);
        setInvoiceItems(getInvoiceItems(foundBill));
      }
    }
    setLoading(false);
  }, [billId, buildingId]);

  if (loading) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center">
        <ActivityIndicator size="large" color="#0b4f6c" />
      </View>
    );
  }

  if (!bill || !building) {
    return (
      <View className="flex-1 bg-gray-50 justify-center items-center p-6">
        <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
        <Text className="text-lg font-semibold text-gray-800 mt-4">Invoice Not Found</Text>
        <Text className="text-gray-500 text-center mt-2">The invoice you're looking for doesn't exist.</Text>
        <TouchableOpacity
          className="mt-6 bg-[#0b4f6c] px-6 py-3 rounded-xl"
          onPress={() => router.back()}
        >
          <Text className="text-white font-medium">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isPaid = bill.status === "Paid";
  const subtotal = invoiceItems.reduce((sum, item) => sum + item.amount, 0);
  const vat = subtotal * 0.05; // 5% VAT
  const total = subtotal + vat;

  const handlePayment = () => {
    // Navigate to payment gateway
    router.push({
      pathname: "/billing/paymentGateway",
      params: {
        amount: total.toFixed(2),
        invoiceNumber: bill.invoiceNumber,
        buildingName: building.name,
        unit: building.unit,
        billId: bill.id,
        buildingId: building.id,
      },
    });
  };

  const handleDownload = () => {
    // Implement download functionality
    console.log("Downloading invoice:", bill.invoiceNumber);
  };

  const handleShare = () => {
    // Implement share functionality
    console.log("Sharing invoice:", bill.invoiceNumber);
  };

  return (
    <View className="flex-1 bg-gray-50">
      <SafeAreaView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6">
          {/* Status Banner */}
          <View
            className={`rounded-2xl p-4 mt-4 mb-6 ${
              isPaid ? "bg-green-50" : "bg-orange-50"
            }`}
          >
            <View className="flex-row items-center">
              <View
                className={`w-10 h-10 rounded-full items-center justify-center ${
                  isPaid ? "bg-green-100" : "bg-orange-100"
                }`}
              >
                <Ionicons
                  name={isPaid ? "checkmark-circle" : "alert-circle"}
                  size={24}
                  color={isPaid ? "#10b981" : "#f97316"}
                />
              </View>
              <View className="ml-3 flex-1">
                <Text
                  className={`font-semibold ${
                    isPaid ? "text-green-700" : "text-orange-700"
                  }`}
                >
                  {isPaid ? "Payment Received" : "Payment Pending"}
                </Text>
                <Text
                  className={`text-sm ${
                    isPaid ? "text-green-600" : "text-orange-600"
                  }`}
                >
                  {isPaid
                    ? `Paid on ${bill.paidDate || bill.dueDate}`
                    : `Due by ${bill.dueDate}`}
                </Text>
              </View>
            </View>
          </View>

          {/* Property Info with Golden Button in Middle Right */}
          <View className="bg-white rounded-2xl p-4 mb-6">
            <View className="flex-row justify-between items-center">
              <View className="flex-1">
                <Text className="text-sm text-gray-500 mb-2">Property</Text>
                <Text className="font-semibold text-lg">{building.name}</Text>
                <Text className="text-gray-600">{building.unit}</Text>
                <Text className="text-gray-500 text-sm mt-1">{building.location}</Text>
              </View>
              
              {!isPaid && (
                <TouchableOpacity
                  className="bg-[#D4AF37] px-4 py-2 rounded-xl flex-row items-center self-center"
                  onPress={handlePayment}
                  style={{ elevation: 3 }}
                >
                  <Ionicons name="card-outline" size={18} color="#fff" />
                  <Text className="text-white font-semibold ml-2">Pay Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Invoice Details */}
          <View className="bg-white rounded-2xl p-4 mb-6">
            <Text className="text-sm text-gray-500 mb-4">Invoice Summary</Text>
            
            <View className="flex-row justify-between mb-2">
              <Text className="text-gray-600">Invoice Number</Text>
              <Text className="font-medium">{bill.invoiceNumber}</Text>
            </View>
            
            <View className="flex-row justify-between mb-2">
              <Text className="text-gray-600">Issue Date</Text>
              <Text className="font-medium">{bill.issueDate}</Text>
            </View>

            <View className="flex-row justify-between mb-4">
              <Text className="text-gray-600">Due Date</Text>
              <Text className="font-medium">{bill.dueDate}</Text>
            </View>

            <View className="border-t border-gray-200 pt-4">
              <Text className="text-sm text-gray-500 mb-3">Breakdown</Text>
              
              {invoiceItems.map((item, index) => (
                <View key={index} className="flex-row justify-between mb-2">
                  <Text className="text-gray-600">{item.description}</Text>
                  <View className="flex-row items-center">
                    <Image
                      source={{
                        uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                      }}
                      style={{ width: 12, height: 14, tintColor: "#4b5563" }}
                      resizeMode="contain"
                    />
                    <Text className="ml-1">{item.amount.toFixed(2)}</Text>
                  </View>
                </View>
              ))}

              <View className="border-t border-gray-200 mt-2 pt-4">
                <View className="flex-row justify-between mb-2">
                  <Text className="text-gray-600">Subtotal</Text>
                  <View className="flex-row items-center">
                    <Image
                      source={{
                        uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                      }}
                      style={{ width: 12, height: 14, tintColor: "#4b5563" }}
                      resizeMode="contain"
                    />
                    <Text className="ml-1">{subtotal.toFixed(2)}</Text>
                  </View>
                </View>

                <View className="flex-row justify-between mb-2">
                  <Text className="text-gray-600">VAT (5%)</Text>
                  <View className="flex-row items-center">
                    <Image
                      source={{
                        uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                      }}
                      style={{ width: 12, height: 14, tintColor: "#4b5563" }}
                      resizeMode="contain"
                    />
                    <Text className="ml-1">{vat.toFixed(2)}</Text>
                  </View>
                </View>

                <View className="flex-row justify-between mt-2 pt-2 border-t border-gray-200">
                  <Text className="font-semibold text-lg">Total</Text>
                  <View className="flex-row items-center">
                    <Image
                      source={{
                        uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                      }}
                      style={{ width: 16, height: 18, tintColor: "#0b4f6c" }}
                      resizeMode="contain"
                    />
                    <Text className="font-bold text-lg text-[#0b4f6c] ml-1">
                      {total.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Payment Info for Paid Bills */}
          {isPaid && bill.paymentMethod && (
            <View className="bg-white rounded-2xl p-4 mb-6">
              <Text className="text-sm text-gray-500 mb-2">Payment Details</Text>
              <View className="flex-row justify-between mb-2">
                <Text className="text-gray-600">Payment Method</Text>
                <Text className="font-medium">{bill.paymentMethod}</Text>
              </View>
              {bill.paidDate && (
                <View className="flex-row justify-between">
                  <Text className="text-gray-600">Payment Date</Text>
                  <Text className="font-medium">{bill.paidDate}</Text>
                </View>
              )}
            </View>
          )}

          {/* Download and Share Buttons */}
          <View className="flex-row gap-3 mb-6">
            <TouchableOpacity
              className="flex-1 bg-white rounded-xl py-3 border border-gray-200 flex-row items-center justify-center"
              onPress={handleDownload}
            >
              <Ionicons name="download-outline" size={20} color="#0b4f6c" />
              <Text className="text-[#0b4f6c] font-medium ml-2">Download</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="flex-1 bg-white rounded-xl py-3 border border-gray-200 flex-row items-center justify-center"
              onPress={handleShare}
            >
              <Ionicons name="share-outline" size={20} color="#0b4f6c" />
              <Text className="text-[#0b4f6c] font-medium ml-2">Share</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}