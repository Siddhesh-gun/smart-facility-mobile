import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Zap,
  ZapOff,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  FileText,
  Send,
  ChevronRight,
  CreditCard,
  Info,
  RefreshCw,
  Phone,
  MessageCircle,
  ChevronDown,
  User,
  Mail,
  Phone as PhoneIcon,
  CreditCard as CreditCardIcon,
  FileText as FileTextIcon,
  Eye,
  Check,
} from "lucide-react-native";
import { useRouter } from "expo-router";

// Mock data for disconnected units
const DISCONNECTED_UNITS = [
  {
    id: "DISC-001",
    unitId: "UNIT-001",
    unitNo: "VNC-101",
    propertyName: "Canal Residence",
    communityName: "Azzizi Venice",
    disconnectionDate: "2024-03-15",
    disconnectionReason: "Non-payment of bills",
    overdueBills: [
      {
        id: "INV-2024-002",
        period: "February 2024",
        dueDate: "2024-02-28",
        amount: 1674.54,
        outstanding: 1674.54,
      },
      {
        id: "INV-2024-003",
        period: "March 2024",
        dueDate: "2024-03-15",
        amount: 1507.76,
        outstanding: 1507.76,
        penalty: 50.0,
      },
    ],
    totalOutstanding: 3232.3,
    meterNo: "BTU-VNC-001",
    meterStatus: "disconnected",
    reconnectionFee: 250.0,
    reconnectionStatus: "none",
  },
  {
    id: "DISC-002",
    unitId: "UNIT-004",
    unitNo: "GND-1502",
    propertyName: "Gondola Towers",
    communityName: "Azzizi Venice",
    disconnectionDate: "2024-03-20",
    disconnectionReason: "Non-payment of bills",
    overdueBills: [
      {
        id: "INV-2024-005",
        period: "February 2024",
        dueDate: "2024-02-28",
        amount: 1240.5,
        outstanding: 1240.5,
      },
    ],
    totalOutstanding: 1240.5,
    meterNo: "BTU-GND-001",
    meterStatus: "disconnected",
    reconnectionFee: 250.0,
    reconnectionStatus: "in-progress",
    reconnectionRequestId: "REC-2024-001",
    estimatedCompletion: "2024-03-23",
  },
];

const ReconnectionRequest = () => {
  const router = useRouter();
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [showUnitSelector, setShowUnitSelector] = useState(false);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filteredUnits, setFilteredUnits] = useState(DISCONNECTED_UNITS);

  // Multi-step form state
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "John Doe",
    email: "john.doe@email.com",
    phoneNumber: "+971 50 123 4567",
    alternatePhone: "",
    emiratesId: "",
    nationality: "",
    paymentMethod: "credit_card",
    paymentProof: null,
    documents: [],
    remarks: "",
  });

  const filterOptions = [
    { value: "all", label: "All Units" },
    { value: "pending", label: "Pending Requests" },
    { value: "in-progress", label: "In Progress" },
  ];

  const nationalityOptions = [
    "Select Nationality",
    "UAE National",
    "Indian",
    "Pakistani",
    "Egyptian",
    "Saudi Arabian",
    "British",
    "American",
    "Other",
  ];

  // Filter units when filter changes
  useEffect(() => {
    const filtered = DISCONNECTED_UNITS.filter((unit) => {
      if (filter === "all") return true;
      if (filter === "pending") return unit.reconnectionStatus === "none";
      if (filter === "in-progress")
        return unit.reconnectionStatus === "in-progress";
      return true;
    });
    setFilteredUnits(filtered);
  }, [filter]);

  const formatCurrency = useCallback((amount) => {
    return `AED ${amount.toLocaleString("en-AE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }, []);

  const formatDate = useCallback((date) => {
    return new Date(date).toLocaleDateString("en-AE", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }, []);

  const getStatusBadge = useCallback((status) => {
    const config = {
      none: {
        icon: ZapOff,
        text: "Disconnected",
        bg: "bg-red-100",
        textColor: "text-red-600",
        iconColor: "#ef4444",
      },
      pending: {
        icon: Clock,
        text: "Pending",
        bg: "bg-yellow-100",
        textColor: "text-yellow-600",
        iconColor: "#eab308",
      },
      "in-progress": {
        icon: RefreshCw,
        text: "In Progress",
        bg: "bg-blue-100",
        textColor: "text-blue-600",
        iconColor: "#3b82f6",
      },
      approved: {
        icon: CheckCircle,
        text: "Approved",
        bg: "bg-green-100",
        textColor: "text-green-600",
        iconColor: "#22c55e",
      },
      completed: {
        icon: Zap,
        text: "Reconnected",
        bg: "bg-green-100",
        textColor: "text-green-600",
        iconColor: "#22c55e",
      },
    };
    const statusConfig = config[status] || config.none;
    const StatusIcon = statusConfig.icon;

    return (
      <View
        className={`flex-row items-center px-2 py-1 rounded-full ${statusConfig.bg}`}
      >
        <StatusIcon size={12} color={statusConfig.iconColor} />
        <Text className={`text-xs font-medium ml-1 ${statusConfig.textColor}`}>
          {statusConfig.text}
        </Text>
      </View>
    );
  }, []);

  const handleNextStep = () => {
    if (currentStep === 1) {
      if (
        !formData.fullName ||
        !formData.email ||
        !formData.phoneNumber ||
        !formData.emiratesId ||
        !formData.nationality ||
        formData.nationality === "Select Nationality"
      ) {
        Alert.alert("Error", "Please fill all required fields");
        return;
      }
    }
    if (currentStep === 2) {
      if (!formData.paymentProof) {
        Alert.alert("Error", "Please upload payment proof");
        return;
      }
    }
    setCurrentStep(currentStep + 1);
  };

  const handlePreviousStep = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleSubmitRequest = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowRequestForm(false);
      setCurrentStep(1);
      setFormData({
        fullName: "John Doe",
        email: "john.doe@email.com",
        phoneNumber: "+971 50 123 4567",
        alternatePhone: "",
        emiratesId: "",
        nationality: "",
        paymentMethod: "credit_card",
        paymentProof: null,
        documents: [],
        remarks: "",
      });
      Alert.alert("Success", "Reconnection request submitted successfully");
    }, 1500);
  };

  const handlePayNow = useCallback(
    (unit) => {
      Alert.alert("Pay Now", `Pay ${formatCurrency(unit.totalOutstanding)}`);
    },
    [formatCurrency]
  );

  const handleApplyReconnection = useCallback((unit) => {
    setSelectedUnit(unit);
    setCurrentStep(1);
    setShowRequestForm(true);
  }, []);

  const updateFormField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Step Indicator Component
  const StepIndicator = () => (
    <View className="flex-row justify-between mb-6 px-4">
      {[
        { step: 1, label: "Personal", icon: User },
        { step: 2, label: "Payment", icon: CreditCardIcon },
        { step: 3, label: "Documents", icon: FileTextIcon },
        { step: 4, label: "Review", icon: Eye },
      ].map((item) => {
        const Icon = item.icon;
        const isActive = currentStep === item.step;
        const isCompleted = currentStep > item.step;

        return (
          <View key={item.step} className="items-center flex-1">
            <View
              className={`w-10 h-10 rounded-full items-center justify-center ${
                isActive || isCompleted ? "bg-[#0b4f6c]" : "bg-gray-200"
              }`}
            >
              {isCompleted ? (
                <Check size={20} color="white" />
              ) : (
                <Icon
                  size={20}
                  color={isActive || isCompleted ? "white" : "#9ca3af"}
                />
              )}
            </View>
            <Text
              className={`text-xs mt-1 font-medium ${
                isActive ? "text-[#0b4f6c]" : "text-gray-400"
              }`}
            >
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );

  // Personal Information Step
  const PersonalInfoStep = () => (
    <View>
      <View className="bg-blue-50 p-3 rounded-lg mb-4">
        <Text className="text-xs text-blue-700">
          Please provide accurate personal information for verification. This
          must match your Emirates ID.
        </Text>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-1">
          Full Name (as per Emirates ID) *
        </Text>
        <TextInput
          value={formData.fullName}
          onChangeText={(val) => updateFormField("fullName", val)}
          placeholder="Enter your full name"
          className="border border-gray-200 rounded-xl p-3 text-gray-900 bg-white"
        />
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-1">
          Email Address *
        </Text>
        <TextInput
          value={formData.email}
          onChangeText={(val) => updateFormField("email", val)}
          placeholder="Enter your email"
          keyboardType="email-address"
          autoCapitalize="none"
          className="border border-gray-200 rounded-xl p-3 text-gray-900 bg-white"
        />
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-1">
          Phone Number *
        </Text>
        <TextInput
          value={formData.phoneNumber}
          onChangeText={(val) => updateFormField("phoneNumber", val)}
          placeholder="+971 XX XXXXXX"
          keyboardType="phone-pad"
          className="border border-gray-200 rounded-xl p-3 text-gray-900 bg-white"
        />
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-1">
          Alternate Phone Number
        </Text>
        <TextInput
          value={formData.alternatePhone}
          onChangeText={(val) => updateFormField("alternatePhone", val)}
          placeholder="+971 XX XXXXXX (Optional)"
          keyboardType="phone-pad"
          className="border border-gray-200 rounded-xl p-3 text-gray-900 bg-white"
        />
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-1">
          Emirates ID *
        </Text>
        <TextInput
          value={formData.emiratesId}
          onChangeText={(val) => updateFormField("emiratesId", val)}
          placeholder="XXXXXXXXXXXXXXX"
          className="border border-gray-200 rounded-xl p-3 text-gray-900 bg-white"
        />
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-1">
          Nationality *
        </Text>
        <View className="relative">
          <TouchableOpacity
            onPress={() => {
              Alert.alert("Select Nationality", "Choose your nationality", [
                ...nationalityOptions.map((opt) => ({
                  text: opt,
                  onPress: () => updateFormField("nationality", opt),
                })),
              ]);
            }}
            className="border border-gray-200 rounded-xl p-3 bg-white flex-row justify-between items-center"
          >
            <Text
              className={
                formData.nationality ? "text-gray-900" : "text-gray-400"
              }
            >
              {formData.nationality || "Select Nationality"}
            </Text>
            <ChevronDown size={16} color="#6b7280" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  // Payment Step
  const PaymentStep = () => (
    <View>
      {selectedUnit && (
        <View className="bg-gray-50 p-3 rounded-lg mb-4">
          <Text className="text-sm font-semibold text-gray-900">
            Payment Summary
          </Text>
          <View className="flex-row justify-between mt-2">
            <Text className="text-xs text-gray-600">Outstanding Bills</Text>
            <Text className="text-xs font-bold text-red-600">
              {formatCurrency(selectedUnit.totalOutstanding)}
            </Text>
          </View>
          <View className="flex-row justify-between mt-1">
            <Text className="text-xs text-gray-600">Reconnection Fee</Text>
            <Text className="text-xs font-bold text-gray-900">
              {formatCurrency(selectedUnit.reconnectionFee)}
            </Text>
          </View>
          <View className="flex-row justify-between mt-2 pt-2 border-t border-gray-200">
            <Text className="text-sm font-semibold text-gray-900">
              Total to Pay
            </Text>
            <Text className="text-sm font-bold text-blue-600">
              {formatCurrency(
                selectedUnit.totalOutstanding + selectedUnit.reconnectionFee
              )}
            </Text>
          </View>
        </View>
      )}

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Payment Method *
        </Text>
        <View className="flex-row gap-3">
          {[
            { id: "credit_card", label: "Credit Card", icon: CreditCardIcon },
            {
              id: "bank_transfer",
              label: "Bank Transfer",
              icon: CreditCardIcon,
            },
          ].map((method) => (
            <TouchableOpacity
              key={method.id}
              onPress={() => updateFormField("paymentMethod", method.id)}
              className={`flex-1 flex-row items-center justify-center gap-2 p-3 rounded-xl border ${
                formData.paymentMethod === method.id
                  ? "border-[#0b4f6c] bg-[#0b4f6c]/10"
                  : "border-gray-200 bg-white"
              }`}
            >
              <method.icon
                size={18}
                color={
                  formData.paymentMethod === method.id ? "#0b4f6c" : "#6b7280"
                }
              />
              <Text
                className={`text-sm ${formData.paymentMethod === method.id ? "text-[#0b4f6c] font-medium" : "text-gray-600"}`}
              >
                {method.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Payment Proof / Receipt *
        </Text>
        <TouchableOpacity
          onPress={() => {
            Alert.alert("Upload", "Select payment proof document");
            updateFormField("paymentProof", "receipt.pdf");
          }}
          className="border-2 border-dashed border-gray-300 p-6 rounded-xl items-center bg-gray-50"
        >
          <FileText size={32} color="#0b4f6c" />
          <Text className="text-[#0b4f6c] font-medium mt-2">
            {formData.paymentProof ? formData.paymentProof : "Tap to Upload"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Documents Step
  const DocumentsStep = () => (
    <View>
      <View className="bg-blue-50 p-3 rounded-lg mb-4">
        <Text className="text-xs text-blue-700">
          Please upload the following documents: • Emirates ID (Front & Back) •
          Disconnection Notice • Payment Receipt
        </Text>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Emirates ID - Front
        </Text>
        <TouchableOpacity
          onPress={() => Alert.alert("Upload", "Upload Emirates ID - Front")}
          className="border-2 border-dashed border-gray-300 p-4 rounded-xl items-center bg-gray-50 flex-row justify-center gap-2"
        >
          <FileText size={20} color="#0b4f6c" />
          <Text className="text-[#0b4f6c] font-medium">Upload File</Text>
        </TouchableOpacity>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Emirates ID - Back
        </Text>
        <TouchableOpacity
          onPress={() => Alert.alert("Upload", "Upload Emirates ID - Back")}
          className="border-2 border-dashed border-gray-300 p-4 rounded-xl items-center bg-gray-50 flex-row justify-center gap-2"
        >
          <FileText size={20} color="#0b4f6c" />
          <Text className="text-[#0b4f6c] font-medium">Upload File</Text>
        </TouchableOpacity>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Disconnection Notice
        </Text>
        <TouchableOpacity
          onPress={() => Alert.alert("Upload", "Upload Disconnection Notice")}
          className="border-2 border-dashed border-gray-300 p-4 rounded-xl items-center bg-gray-50 flex-row justify-center gap-2"
        >
          <FileText size={20} color="#0b4f6c" />
          <Text className="text-[#0b4f6c] font-medium">Upload File</Text>
        </TouchableOpacity>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Additional Documents (Optional)
        </Text>
        <TouchableOpacity
          onPress={() => Alert.alert("Upload", "Upload Additional Documents")}
          className="border-2 border-dashed border-gray-300 p-4 rounded-xl items-center bg-gray-50 flex-row justify-center gap-2"
        >
          <FileText size={20} color="#0b4f6c" />
          <Text className="text-[#0b4f6c] font-medium">Add More</Text>
        </TouchableOpacity>
      </View>

      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-2">
          Remarks (Optional)
        </Text>
        <TextInput
          multiline
          numberOfLines={3}
          value={formData.remarks}
          onChangeText={(val) => updateFormField("remarks", val)}
          placeholder="Any additional information..."
          className="border border-gray-200 rounded-xl p-3 text-gray-900 h-24"
          textAlignVertical="top"
        />
      </View>
    </View>
  );

  // Review Step
  const ReviewStep = () => (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View className="bg-gray-50 p-4 rounded-xl mb-4">
        <Text className="text-sm font-semibold text-gray-900 mb-3">
          Personal Information
        </Text>
        <View className="gap-2">
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Full Name</Text>
            <Text className="text-xs font-medium text-gray-900">
              {formData.fullName}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Email</Text>
            <Text className="text-xs font-medium text-gray-900">
              {formData.email}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Phone</Text>
            <Text className="text-xs font-medium text-gray-900">
              {formData.phoneNumber}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Emirates ID</Text>
            <Text className="text-xs font-medium text-gray-900">
              {formData.emiratesId || "Not provided"}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Nationality</Text>
            <Text className="text-xs font-medium text-gray-900">
              {formData.nationality || "Not selected"}
            </Text>
          </View>
        </View>
      </View>

      {selectedUnit && (
        <View className="bg-gray-50 p-4 rounded-xl mb-4">
          <Text className="text-sm font-semibold text-gray-900 mb-3">
            Payment Summary
          </Text>
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text className="text-xs text-gray-500">Unit</Text>
              <Text className="text-xs font-medium text-gray-900">
                {selectedUnit.unitNo}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-gray-500">Outstanding Bills</Text>
              <Text className="text-xs font-bold text-red-600">
                {formatCurrency(selectedUnit.totalOutstanding)}
              </Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-xs text-gray-500">Reconnection Fee</Text>
              <Text className="text-xs font-bold text-gray-900">
                {formatCurrency(selectedUnit.reconnectionFee)}
              </Text>
            </View>
            <View className="flex-row justify-between pt-2 border-t border-gray-200">
              <Text className="text-sm font-semibold text-gray-900">
                Total to Pay
              </Text>
              <Text className="text-sm font-bold text-blue-600">
                {formatCurrency(
                  selectedUnit.totalOutstanding + selectedUnit.reconnectionFee
                )}
              </Text>
            </View>
          </View>
        </View>
      )}

      <View className="bg-gray-50 p-4 rounded-xl mb-4">
        <Text className="text-sm font-semibold text-gray-900 mb-3">
          Documents
        </Text>
        <View className="gap-2">
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Payment Proof</Text>
            <Text className="text-xs font-medium text-green-600">
              ✓ Uploaded
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Emirates ID (Front)</Text>
            <Text className="text-xs font-medium text-yellow-500">Pending</Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="text-xs text-gray-500">Emirates ID (Back)</Text>
            <Text className="text-xs font-medium text-yellow-500">Pending</Text>
          </View>
        </View>
      </View>

      <View className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
        <Text className="text-xs text-yellow-700">
          Please review all information before submitting. Once submitted, our
          team will review your request within 24-48 hours.
        </Text>
      </View>
    </ScrollView>
  );

  // Render current step content
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <PersonalInfoStep />;
      case 2:
        return <PaymentStep />;
      case 3:
        return <DocumentsStep />;
      case 4:
        return <ReviewStep />;
      default:
        return null;
    }
  };

  const StatusCard = useCallback(
    ({ unit }) => (
      <View className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4">
        {/* Header */}
        <View className="p-4 border-b border-gray-100 bg-gray-50 flex-row justify-between items-center">
          <View className="flex-row items-center gap-3">
            <View className="p-2 rounded-full bg-red-50">
              <ZapOff size={20} color="#ef4444" />
            </View>
            <View>
              <Text className="text-base font-bold text-gray-900">
                {unit.unitNo} - {unit.propertyName}
              </Text>
              <Text className="text-xs text-gray-500 mt-0.5">
                {unit.communityName} • Disconnected:{" "}
                {formatDate(unit.disconnectionDate)}
              </Text>
            </View>
          </View>
          {getStatusBadge(unit.reconnectionStatus)}
        </View>

        {/* Body */}
        <View className="p-4">
          {/* Outstanding Bills */}
          <View className="mb-4">
            <Text className="text-xs font-medium text-gray-500 mb-2">
              Outstanding Bills
            </Text>
            {unit.overdueBills.map((bill, idx) => (
              <View
                key={idx}
                className="flex-row justify-between items-center p-2 bg-gray-50 rounded-lg mb-2"
              >
                <View>
                  <Text className="text-sm font-medium text-gray-900">
                    {bill.id} - {bill.period}
                  </Text>
                  <Text className="text-xs text-gray-500">
                    Due: {formatDate(bill.dueDate)}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="text-sm font-bold text-red-600">
                    {formatCurrency(bill.outstanding)}
                  </Text>
                  {bill.penalty > 0 && (
                    <Text className="text-xs text-red-500">
                      +{formatCurrency(bill.penalty)} penalty
                    </Text>
                  )}
                </View>
              </View>
            ))}

            {/* Total Outstanding */}
            <View className="flex-row justify-between items-center p-2 mt-2">
              <Text className="text-sm font-medium text-gray-900">
                Total Outstanding
              </Text>
              <Text className="text-lg font-bold text-red-600">
                {formatCurrency(unit.totalOutstanding)}
              </Text>
            </View>

            {/* Reconnection Fee */}
            <View className="flex-row justify-between items-center p-2">
              <Text className="text-sm text-gray-600">Reconnection Fee</Text>
              <Text className="text-sm font-medium text-gray-900">
                {formatCurrency(unit.reconnectionFee)}
              </Text>
            </View>

            {/* Grand Total */}
            <View className="flex-row justify-between items-center p-2 border-t border-gray-100 mt-2 pt-3">
              <Text className="text-base font-semibold text-gray-900">
                Total to Pay
              </Text>
              <Text className="text-xl font-bold text-blue-600">
                {formatCurrency(unit.totalOutstanding + unit.reconnectionFee)}
              </Text>
            </View>
          </View>

          {/* Disconnection Details */}
          <View className="bg-gray-50 p-3 rounded-lg mb-4">
            <Text className="text-xs font-medium text-gray-900 mb-2">
              Disconnection Details
            </Text>
            <Text className="text-xs text-gray-600 mb-1">
              <Text className="font-medium">Reason:</Text>{" "}
              {unit.disconnectionReason}
            </Text>
            <Text className="text-xs text-gray-600 mb-1">
              <Text className="font-medium">Meter No:</Text> {unit.meterNo}
            </Text>
            <Text className="text-xs text-gray-600">
              <Text className="font-medium">Status:</Text> {unit.meterStatus}
            </Text>
          </View>

          {/* Action Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={() => handlePayNow(unit)}
              className="bg-[#0b4f6c] py-3 rounded-xl flex-row items-center justify-center gap-2"
            >
              <CreditCard size={18} color="white" />
              <Text className="text-white font-semibold text-center">
                Pay Outstanding Bills
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleApplyReconnection(unit)}
              className="border border-[#0b4f6c] py-3 rounded-xl flex-row items-center justify-center gap-2 bg-white"
            >
              <Send size={18} color="#0b4f6c" />
              <Text className="text-[#0b4f6c] font-semibold text-center">
                Apply for Reconnection
              </Text>
            </TouchableOpacity>
          </View>

          {/* Active Request Info */}
          {unit.reconnectionStatus === "in-progress" && (
            <View className="mt-3 p-3 bg-blue-50 rounded-lg">
              <Text className="text-xs text-blue-700">
                <Text className="font-medium">Request ID:</Text>{" "}
                {unit.reconnectionRequestId}
              </Text>
              <Text className="text-xs text-blue-700 mt-1">
                <Text className="font-medium">Est. Completion:</Text>{" "}
                {formatDate(unit.estimatedCompletion)}
              </Text>
            </View>
          )}
        </View>
      </View>
    ),
    [
      formatCurrency,
      formatDate,
      getStatusBadge,
      handlePayNow,
      handleApplyReconnection,
    ]
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 py-3 border-b border-gray-200 bg-[#0b4f6c]">
        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={() => router.back()} className="p-1">
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <View>
            <Text className="text-xl font-bold text-white">
              Reconnection Request
            </Text>
            <Text className="text-xs text-blue-200 mt-0.5">
              Apply for reconnection of disconnected services
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        className="flex-1 px-4 pt-4"
        showsVerticalScrollIndicator={false}
      >
        {/* Filter and New Request Button */}
        <View className="flex-row justify-between items-center mb-4 gap-3">
          {/* Custom Filter Dropdown */}
          <View className="flex-1 relative z-10">
            <TouchableOpacity
              onPress={() => setShowFilterDropdown(!showFilterDropdown)}
              className="bg-white px-3 py-2 rounded-xl border border-gray-200 flex-row justify-between items-center"
            >
              <Text className="text-sm text-gray-700">
                {filterOptions.find((opt) => opt.value === filter)?.label}
              </Text>
              <ChevronDown size={16} color="#6b7280" />
            </TouchableOpacity>

            {showFilterDropdown && (
              <View className="absolute top-12 left-0 right-0 bg-white rounded-xl border border-gray-200 shadow-lg z-20">
                {filterOptions.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => {
                      setFilter(option.value);
                      setShowFilterDropdown(false);
                    }}
                    className="px-3 py-3 border-b border-gray-100"
                  >
                    <Text className="text-sm text-gray-700">
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setShowUnitSelector(true)}
            className="bg-[#0b4f6c] px-4 py-2 rounded-xl flex-row items-center gap-2"
          >
            <Send size={16} color="white" />
            <Text className="text-white font-semibold text-sm">
              New Request
            </Text>
          </TouchableOpacity>
        </View>

        {/* Units List */}
        {filteredUnits.length === 0 ? (
          <View className="items-center py-12">
            <ZapOff size={64} color="#9ca3af" />
            <Text className="text-lg font-medium text-gray-700 mt-4">
              No Disconnected Units
            </Text>
            <Text className="text-sm text-gray-500 mt-1">
              All your services are currently active
            </Text>
          </View>
        ) : (
          filteredUnits.map((unit) => <StatusCard key={unit.id} unit={unit} />)
        )}

        {/* Important Information */}
        <View className="bg-blue-50 p-4 rounded-xl border border-blue-200 mb-4">
          <View className="flex-row gap-2">
            <Info size={20} color="#3b82f6" />
            <View className="flex-1">
              <Text className="text-sm font-semibold text-gray-900 mb-2">
                Reconnection Process
              </Text>
              <View className="space-y-1">
                <Text className="text-xs text-gray-700">
                  • Pay all outstanding bills including penalties
                </Text>
                <Text className="text-xs text-gray-700">
                  • Pay reconnection fee of AED 250
                </Text>
                <Text className="text-xs text-gray-700">
                  • Upload payment proof/receipt
                </Text>
                <Text className="text-xs text-gray-700">
                  • Submit reconnection request form
                </Text>
                <Text className="text-xs text-gray-700">
                  • Technician will visit within 24-48 hours
                </Text>
                <Text className="text-xs text-gray-700">
                  • Service will be restored after verification
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Need Help */}
        <View className="bg-white p-4 rounded-xl border border-gray-200 mb-6">
          <Text className="text-sm font-semibold text-gray-900 mb-3">
            Need Assistance?
          </Text>
          <View className="flex-row gap-3">
            <TouchableOpacity className="flex-1 flex-row items-center justify-center gap-2 py-2 border border-gray-200 rounded-lg">
              <MessageCircle size={18} color="#0b4f6c" />
              <Text className="text-[#0b4f6c] font-medium">Chat</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 flex-row items-center justify-center gap-2 py-2 border border-gray-200 rounded-lg">
              <PhoneIcon size={18} color="#0b4f6c" />
              <Text className="text-[#0b4f6c] font-medium">Call</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Unit Selector Modal */}
      <Modal
        visible={showUnitSelector}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUnitSelector(false)}
      >
        <View className="flex-1 bg-black/50">
          <View className="flex-1 mt-20 bg-white rounded-t-3xl">
            <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-900">
                Select Disconnected Unit
              </Text>
              <TouchableOpacity onPress={() => setShowUnitSelector(false)}>
                <XCircle size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <ScrollView className="p-4">
              {DISCONNECTED_UNITS.map((unit) => (
                <TouchableOpacity
                  key={unit.id}
                  onPress={() => {
                    setSelectedUnit(unit);
                    setShowUnitSelector(false);
                    setShowRequestForm(true);
                  }}
                  className="p-4 bg-white rounded-xl border border-gray-200 mb-3"
                >
                  <View className="flex-row justify-between items-center">
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-gray-900">
                        {unit.unitNo} - {unit.propertyName}
                      </Text>
                      <Text className="text-xs text-gray-500 mt-1">
                        {unit.communityName} • Disconnected:{" "}
                        {formatDate(unit.disconnectionDate)}
                      </Text>
                      <Text className="text-xs text-red-600 mt-1">
                        Outstanding: {formatCurrency(unit.totalOutstanding)}
                      </Text>
                    </View>
                    <ChevronRight size={20} color="#9ca3af" />
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Request Form Modal - Multi-step */}
      <Modal
        visible={showRequestForm}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowRequestForm(false)}
      >
        <View className="flex-1 bg-black/50">
          <View className="flex-1 mt-10 bg-white rounded-t-3xl">
            <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
              <Text className="text-lg font-bold text-gray-900">
                Reconnection Request Form
              </Text>
              <TouchableOpacity onPress={() => setShowRequestForm(false)}>
                <XCircle size={24} color="#6b7280" />
              </TouchableOpacity>
            </View>

            {/* Step Indicator */}
            <StepIndicator />

            <ScrollView
              className="flex-1 p-4"
              showsVerticalScrollIndicator={false}
            >
              {renderStepContent()}
            </ScrollView>

            {/* Navigation Buttons */}
            <View className="flex-row gap-3 p-4 border-t border-gray-200">
              {currentStep > 1 && (
                <TouchableOpacity
                  onPress={handlePreviousStep}
                  className="flex-1 py-3 rounded-xl border border-gray-300 bg-white"
                >
                  <Text className="text-gray-700 font-semibold text-center">
                    Back
                  </Text>
                </TouchableOpacity>
              )}

              {currentStep < 4 ? (
                <TouchableOpacity
                  onPress={handleNextStep}
                  className="flex-1 py-3 rounded-xl bg-[#0b4f6c]"
                >
                  <Text className="text-white font-semibold text-center">
                    Continue
                  </Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={handleSubmitRequest}
                  disabled={loading}
                  className={`flex-1 py-3 rounded-xl flex-row items-center justify-center gap-2 ${loading ? "bg-gray-400" : "bg-[#0b4f6c]"}`}
                >
                  {loading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <>
                      <Send size={18} color="white" />
                      <Text className="text-white font-semibold">
                        Submit Request
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ReconnectionRequest;
