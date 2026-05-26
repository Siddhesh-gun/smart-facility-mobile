import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Available payment methods
const paymentMethods = [
  {
    id: "card",
    name: "Credit / Debit Card",
    icon: "card-outline",
    colors: ["#4361ee", "#3a56d4"],
  },
  {
    id: "googlepay",
    name: "Google Pay",
    icon: "logo-google",
    colors: ["#4285F4", "#34A853"],
  },
  {
    id: "applepay",
    name: "Apple Pay",
    icon: "logo-apple",
    colors: ["#000000", "#333333"],
  },
  {
    id: "Samsungpay",
    name: "Samsung Pay",
    icon: "phone-portrait-outline", // ✅ works
    colors: ["#1428A0", "#0E1E7A"],
  },
  {
    id: "paypal",
    name: "PayPal",
    icon: "logo-paypal",
    colors: ["#003087", "#009cde"],
  },
  {
    id: "banktransfer",
    name: "Bank Transfer",
    icon: "business-outline",
    colors: ["#0b4f6c", "#1a6b8c"],
  },
];

export default function PaymentGatewayScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { amount, invoiceNumber, buildingName, unit, billId, buildingId } = params;

  const [selectedMethod, setSelectedMethod] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardholderName: "",
  });

  const handlePayment = () => {
    if (!selectedMethod) {
      Alert.alert("Error", "Please select a payment method");
      return;
    }

    setProcessing(true);

    // Simulate payment processing
    setTimeout(() => {
      setProcessing(false);

      // Show success message
      Alert.alert(
        "Payment Successful",
        `Your payment of ${amount} AED has been processed successfully.`,
        [
          {
            text: "View Invoice",
            onPress: () => {
              router.replace({
                pathname: "/billing/invoiceDetails",
                params: { billId, buildingId, status: "Paid" },
              });
            },
          },
          {
            text: "Done",
            onPress: () => router.replace("/billing"),
          },
        ]
      );
    }, 2000);
  };

  const handleCardPayment = () => {
    // Validate card details
    if (!cardDetails.cardNumber || !cardDetails.expiryDate || !cardDetails.cvv || !cardDetails.cardholderName) {
      Alert.alert("Error", "Please fill in all card details");
      return;
    }
    handlePayment();
  };

  const renderCardForm = () => (
    <View className="mt-4">
      <View className="mb-4">
        <Text className="text-gray-600 mb-2">Card Number</Text>
        <TextInput
          className="bg-gray-50 rounded-xl p-4 border border-gray-200"
          placeholder="1234 5678 9012 3456"
          keyboardType="numeric"
          maxLength={19}
          value={cardDetails.cardNumber}
          onChangeText={(text) => {
            // Format card number with spaces
            const formatted = text.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
            setCardDetails({ ...cardDetails, cardNumber: formatted });
          }}
        />
      </View>

      <View className="flex-row gap-4 mb-4">
        <View className="flex-1">
          <Text className="text-gray-600 mb-2">Expiry Date</Text>
          <TextInput
            className="bg-gray-50 rounded-xl p-4 border border-gray-200"
            placeholder="MM/YY"
            maxLength={5}
            value={cardDetails.expiryDate}
            onChangeText={(text) => {
              // Format expiry date
              const formatted = text.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
              setCardDetails({ ...cardDetails, expiryDate: formatted });
            }}
          />
        </View>
        <View className="flex-1">
          <Text className="text-gray-600 mb-2">CVV</Text>
          <TextInput
            className="bg-gray-50 rounded-xl p-4 border border-gray-200"
            placeholder="123"
            keyboardType="numeric"
            maxLength={3}
            secureTextEntry
            value={cardDetails.cvv}
            onChangeText={(text) => setCardDetails({ ...cardDetails, cvv: text })}
          />
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-gray-600 mb-2">Cardholder Name</Text>
        <TextInput
          className="bg-gray-50 rounded-xl p-4 border border-gray-200"
          placeholder="John Doe"
          value={cardDetails.cardholderName}
          onChangeText={(text) => setCardDetails({ ...cardDetails, cardholderName: text })}
        />
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      <SafeAreaView className="flex-1">
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1 p-6">
          {/* Amount Card */}
          <View className="bg-white rounded-2xl p-6 mt-4 mb-6 items-center">
            <Text className="text-gray-500 mb-2">Payment Amount</Text>
            <View className="flex-row items-center">
              <Image
                source={{
                  uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                }}
                style={{ width: 24, height: 26, tintColor: "#0b4f6c" }}
                resizeMode="contain"
              />
              <Text className="text-3xl font-bold text-[#0b4f6c] ml-2">
                {amount}
              </Text>
            </View>
            <Text className="text-gray-500 text-sm mt-2">
              Invoice: {invoiceNumber}
            </Text>
            <Text className="text-gray-500 text-sm">
              {buildingName} - {unit}
            </Text>
          </View>

          {/* Payment Methods */}
          <Text className="text-lg font-semibold mb-4">Select Payment Method</Text>

          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              className={`bg-white rounded-2xl p-4 mb-3 flex-row items-center border-2 ${selectedMethod === method.id ? "border-[#D4AF37]" : "border-transparent"
                }`}
              onPress={() => setSelectedMethod(method.id)}
              style={{ elevation: 2 }}
            >
              <View
                className="w-12 h-12 rounded-xl items-center justify-center"
                style={{ backgroundColor: method.colors[0] }}
              >
                <Ionicons name={method.icon} size={24} color="#fff" />
              </View>
              <Text className="flex-1 ml-4 font-medium">{method.name}</Text>
              <View
                className={`w-6 h-6 rounded-full border-2 items-center justify-center ${selectedMethod === method.id
                  ? "bg-[#D4AF37] border-[#D4AF37]"
                  : "border-gray-300"
                  }`}
              >
                {selectedMethod === method.id && (
                  <Ionicons name="checkmark" size={18} color="#fff" />
                )}
              </View>
            </TouchableOpacity>
          ))}

          {/* Card Details Form - Only show when card is selected */}
          {selectedMethod === "card" && renderCardForm()}

          {/* Google Pay Info */}
          {selectedMethod === "googlepay" && (
            <View className="bg-blue-50 rounded-2xl p-4 mt-4">
              <Text className="text-blue-800">
                You will be redirected to Google Pay to complete your payment.
              </Text>
            </View>
          )}

          {/* Apple Pay Info */}
          {selectedMethod === "applepay" && (
            <View className="bg-gray-50 rounded-2xl p-4 mt-4">
              <Text className="text-gray-800">
                You will be redirected to Apple Pay to complete your payment.
              </Text>
            </View>
          )}

          {/* Samsung Pay Info - New Section */}
          {selectedMethod === "samsungpay" && (
            <View className="bg-blue-50 rounded-2xl p-4 mt-4">
              <Text className="text-blue-800">
                You will be redirected to Samsung Pay to complete your payment.
              </Text>
            </View>
          )}

          {/* PayPal Info */}
          {selectedMethod === "paypal" && (
            <View className="bg-blue-50 rounded-2xl p-4 mt-4">
              <Text className="text-blue-800">
                You will be redirected to PayPal to complete your payment.
              </Text>
            </View>
          )}

          {/* Bank Transfer Info */}
          {selectedMethod === "banktransfer" && (
            <View className="bg-gray-50 rounded-2xl p-4 mt-4">
              <Text className="text-gray-800 mb-2 font-medium">Bank Transfer Details</Text>
              <Text className="text-gray-600">Bank: Emirates NBD</Text>
              <Text className="text-gray-600">Account Name: Azizi Properties</Text>
              <Text className="text-gray-600">Account Number: AE12 3456 7890 1234 5678</Text>
              <Text className="text-gray-600">IBAN: AE12 3456 7890 1234 5678 90</Text>
              <Text className="text-gray-500 text-sm mt-2">
                Please use invoice number {invoiceNumber} as reference
              </Text>
            </View>
          )}

          {/* Secure Payment Badge */}
          <View className="flex-row items-center justify-center mt-6 mb-4">
            <Ionicons name="lock-closed" size={16} color="#10b981" />
            <Text className="text-gray-500 ml-2">Secure 256-bit SSL encrypted payment</Text>
          </View>

          {/* Pay Button */}
          <TouchableOpacity
            className={`bg-[#D4AF37] rounded-xl py-4 mb-6 items-center ${processing ? "opacity-50" : ""
              }`}
            onPress={selectedMethod === "card" ? handleCardPayment : handlePayment}
            disabled={processing}
            style={{ elevation: 3 }}
          >
            <Text className="text-white font-semibold text-lg">
              {processing ? "Processing..." : `Pay ${amount} AED`}
            </Text>
          </TouchableOpacity>

          {/* Security Logos */}
          <View className="flex-row justify-center items-center gap-4 mb-6">
            <Image
              source={{ uri: "https://cdn-icons-png.flaticon.com/512/196/196578.png" }}
              style={{ width: 40, height: 40 }}
              resizeMode="contain"
            />
            <Image
              source={{ uri: "https://cdn-icons-png.flaticon.com/512/196/196561.png" }}
              style={{ width: 40, height: 40 }}
              resizeMode="contain"
            />
            <Image
              source={{ uri: "https://cdn-icons-png.flaticon.com/512/349/349221.png" }}
              style={{ width: 40, height: 40 }}
              resizeMode="contain"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}