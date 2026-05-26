import * as DocumentPicker from "expo-document-picker";
import { useRouter } from "expo-router";
import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FileText,
  Search,
  Trash2,
  Upload,
  X,
  PlusCircle,
  CheckSquare,
  Square,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

// ─────────────────── Validation helpers ───────────────────

const validateEmail = (email) => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!email) return "Email is required";
  if (!emailRegex.test(email)) return "Please enter a valid email address";
  return "";
};

const validateContactNumber = (number) => {
  if (!number) return "Contact number is required";
  if (!/^\d+$/.test(number)) return "Contact number must contain only numbers";
  if (number.length !== 9) return "Contact number must be exactly 9 digits";
  return "";
};

const validateEmiratesId = (id) => {
  if (!id) return "Emirates ID Number is required";
  const cleanId = id.replace(/[\s-]/g, "");
  if (cleanId.length !== 15) return "Emirates ID must be exactly 15 digits";
  return "";
};

const validatePassword = (password) => {
  if (!password) return "Password is required";
  if (password.length < 6) return "Password must be at least 6 characters";
  return "";
};

const formatEmiratesId = (value) => {
  const digits = value.replace(/[^\d]/g, "");
  if (digits.length === 0) return "";
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  if (digits.length <= 14)
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 14)}-${digits.slice(14, 15)}`;
};

// ─────────────────── Terms & Conditions Modal Component ───────────────────

const TermsModal = ({ visible, onClose, onAccept }) => {
  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        <SafeAreaView className="flex-1">
          <View className="flex-row justify-between items-center p-4 border-b border-gray-200">
            <Text className="text-xl font-bold text-gray-900">Terms & Conditions</Text>
            <TouchableOpacity onPress={onClose} className="p-2">
              <X size={24} color="#666" />
            </TouchableOpacity>
          </View>
          
          <ScrollView className="flex-1 p-6">
            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Introduction & Regulatory Basis</Text>
              <Text className="text-gray-700 leading-6 mb-4">
                These Terms and Conditions govern the provision of District Cooling Services and related Billing Services in the Emirate of Dubai. They are issued in full compliance with{' '}
                <Text className="font-bold">Executive Council Resolution No. (6) of 2021</Text> and the Regulatory and Supervisory Bureau (RSB) for Electricity and Water sector regulations.
              </Text>
              <Text className="text-gray-700 leading-6 mb-2">
                All services are provided subject to the latest versions of RSB Regulatory Documents (as of 2025–2026):
              </Text>
              <View className="pl-4">
                <Text className="text-gray-700 mb-1">• RD01: Permits and Schedules (v1.1 – Sep 2024)</Text>
                <Text className="text-gray-700 mb-1">• RD02: Handling Customers in Arrears (v1.2 – Sep 2024)</Text>
                <Text className="text-gray-700 mb-1">• RD04b: Minimum Requirements for Cooling Services Agreements</Text>
                <Text className="text-gray-700 mb-1">• RD04d: Minimum Requirements for Sub-Metering Service Agreements (Jan 2025)</Text>
                <Text className="text-gray-700 mb-1">• RD05: Customer Service Charter (v1.1 – Jan 2025)</Text>
                <Text className="text-gray-700 mb-1">• RD06: Metering and Billing (v1.1 – Sep 2024)</Text>
                <Text className="text-gray-700 mb-1">• RD09: Connected Load (v1.0 – Sep 2024)</Text>
                <Text className="text-gray-700 mb-1">• RD10: Approval of Tariffs, Charges and Fees (v1.3 – Sep 2025)</Text>
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Permits & Authorisation (RD01)</Text>
              <Text className="text-gray-700 leading-6">
                District Cooling and Billing Services may only be provided by entities holding a valid Permit issued by the RSB. Single Building District Cooling Systems are now explicitly regulated (update Sep 2024). Any amendment or addition to permitted systems must be notified to the RSB within 30 days.
              </Text>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Cooling Services Agreement (RD04b)</Text>
              <Text className="text-gray-700 leading-6 mb-2">Key provisions include:</Text>
              <View className="pl-4">
                <Text className="text-gray-700 mb-1">• Chilled water supplied at or below agreed temperature</Text>
                <Text className="text-gray-700 mb-1">• Compensation for supply shortfalls (typically 4 hours capacity payment per 4 hours shortfall)</Text>
                <Text className="text-gray-700 mb-1">• Low Delta-T protocol enforcement – 3-month correction period (reduced to 1 month on recurrence)</Text>
                <Text className="text-gray-700 mb-1">• One-time 10% reduction of contracted load available on request (subject to RSB-accredited audit)</Text>
              </View>
              <View className="mt-4 p-4 bg-blue-50 rounded-xl">
                <Text className="font-bold text-blue-800 mb-2">Low Delta-T Protocol Key Points:</Text>
                <Text className="text-sm text-blue-700">
                  Target ΔT ≥ 9°C. Assessment involves data collection (flow, temperatures, water quality), ETS design check, water quality verification, temperature tolerance checks, and independent sensor calibration where required.
                </Text>
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Metering, Billing & Sub-Metering (RD06 + RD04d)</Text>
              <View className="pl-4">
                <Text className="text-gray-700 mb-1">• Monthly actual meter readings required (EN1434 compliant sub-meters)</Text>
                <Text className="text-gray-700 mb-1">• Bills issued in English and Arabic</Text>
                <Text className="text-gray-700 mb-1">• Reconciliation with master meter mandatory</Text>
                <Text className="text-gray-700 mb-1">• Sub-Metering Service Agreement (SSA) must be maintained at all times by building managers</Text>
                <Text className="text-gray-700 mb-1">• Isolation valves and common-area meter locations required</Text>
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Tariffs, Charges & Fees (RD10 v1.3)</Text>
              <View className="flex-row flex-wrap gap-4 mb-4">
                <View className="flex-1 bg-blue-50 p-4 rounded-xl items-center">
                  <Text className="text-sm text-gray-600 mb-1">Capacity Charge</Text>
                  <Text className="text-xl font-bold text-blue-700">AED XX / TR / Year</Text>
                </View>
                <View className="flex-1 bg-blue-50 p-4 rounded-xl items-center">
                  <Text className="text-sm text-gray-600 mb-1">Consumption Charge</Text>
                  <Text className="text-xl font-bold text-blue-700">AED XX / TRh</Text>
                </View>
                <View className="flex-1 bg-blue-50 p-4 rounded-xl items-center">
                  <Text className="text-sm text-gray-600 mb-1">Single Building Max</Text>
                  <Text className="text-xl font-bold text-blue-700">AED 0.80 / TRh</Text>
                </View>
              </View>
              <Text className="text-gray-600 text-sm">
                All tariffs and charges are subject to DSCE/RSB approval. No capacity charges allowed for Single Building Systems. Fuel surcharge, connection charges, and inefficient building penalties (Low ΔT) apply per approved schedules.
              </Text>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Connected Load (RD09)</Text>
              <Text className="text-gray-700 leading-6">
                Contracted cooling load must not exceed Dubai Municipality approved design load. Developers and designers should apply appropriate diversity factors based on ASHRAE District Cooling Guide recommendations to avoid excessive connected loads.
              </Text>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Handling Customers in Arrears (RD02 v1.2)</Text>
              <View className="bg-amber-50 p-4 rounded-xl">
                <View className="pl-4">
                  <Text className="text-amber-800 mb-1">• Payment due within minimum 14 calendar days</Text>
                  <Text className="text-amber-800 mb-1">• Progressive reminders: 1st reminder ≥7 days after invoice, 2nd + penalty notice, final suspension notice ≥72 hours before action</Text>
                  <Text className="text-amber-800 mb-1">• Suspension prohibited where restricted by tenancy law (e.g. Law No. 26/2007 Article 34)</Text>
                </View>
              </View>
            </View>

            <View className="mb-6">
              <Text className="text-2xl font-bold text-gray-900 mb-4">Customer Service Charter (RD05 v1.1)</Text>
              <View className="bg-emerald-50 p-4 rounded-xl">
                <Text className="font-bold text-emerald-800 mb-2">Mandatory Published KPIs include:</Text>
                <View className="pl-4">
                  <Text className="text-emerald-700 mb-1">• Customer Happiness Index</Text>
                  <Text className="text-emerald-700 mb-1">• First Contact Resolution %</Text>
                  <Text className="text-emerald-700 mb-1">• Call answer rate (≤ 30 seconds)</Text>
                  <Text className="text-emerald-700 mb-1">• Meter reading accuracy (% actual vs estimated)</Text>
                </View>
              </View>
            </View>

            <View className="mb-6 pt-4 border-t border-gray-200">
              <Text className="text-center text-gray-500 text-sm">
                Last updated reference: February 2026 • Based on RSB publications up to Sep 2025
              </Text>
            </View>
          </ScrollView>

          <View className="p-4 border-t border-gray-200">
            <TouchableOpacity
              onPress={onAccept}
              className="bg-[#b89a5b] rounded-xl py-4 items-center"
            >
              <Text className="text-white font-bold text-base">I Accept</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              className="mt-3 py-3 items-center"
            >
              <Text className="text-gray-600 font-medium">Close</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

// ─────────────────── Reusable UI Components ───────────────────

const FormInput = ({
  label,
  required,
  error,
  secureTextEntry,
  toggleSecure,
  ...props
}) => (
  <View className="mb-4">
    <Text className="text-white text-sm font-medium mb-1">
      {label}
      {required && <Text className="text-red-400"> *</Text>}
    </Text>
    <View className="relative">
      <TextInput
        placeholderTextColor="#9ca3af"
        secureTextEntry={secureTextEntry}
        className={`bg-white rounded-xl px-4 py-3 text-gray-900 text-sm ${
          error ? "border-2 border-red-400" : ""
        } ${toggleSecure ? "pr-12" : ""}`}
        {...props}
      />
      {toggleSecure && (
        <TouchableOpacity
          onPress={toggleSecure}
          className="absolute right-4 top-0 bottom-0 justify-center"
        >
          {secureTextEntry ? (
            <Eye size={18} color="#6b7280" />
          ) : (
            <EyeOff size={18} color="#6b7280" />
          )}
        </TouchableOpacity>
      )}
    </View>
    {error ? <Text className="text-red-400 text-xs mt-1">{error}</Text> : null}
  </View>
);

const RadioGroup = ({ label, required, options, value, onChange, note }) => (
  <View className="mb-4">
    <Text className="text-white text-sm font-medium mb-2">
      {label}
      {required && <Text className="text-red-400"> *</Text>}
    </Text>
    <View className="flex-row flex-wrap gap-4">
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          onPress={() => onChange(opt)}
          className="flex-row items-center gap-2"
        >
          <View
            className={`w-5 h-5 rounded-full border-2 items-center justify-center ${
              value === opt ? "border-[#b89a5b]" : "border-white/60"
            }`}
          >
            {value === opt && (
              <View className="w-2.5 h-2.5 rounded-full bg-[#b89a5b]" />
            )}
          </View>
          <Text className="text-white text-sm">{opt}</Text>
        </TouchableOpacity>
      ))}
    </View>
    {note ? <Text className="text-white/50 text-xs mt-1">{note}</Text> : null}
  </View>
);

const SectionHeader = ({ title }) => (
  <View className="mb-4 mt-2">
    <View className="h-px bg-white/20 mb-3" />
    <Text className="text-white text-lg font-semibold">{title}</Text>
  </View>
);

const DocumentUploadCard = ({
  document,
  onUpload,
  onRemove,
  label,
  error,
  required,
}) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const isPDF = document?.endsWith(".pdf");

  return (
    <>
      <View className="mb-3">
        <Text className="text-white text-sm font-medium mb-1">
          {label}
          {required && <Text className="text-red-400"> *</Text>}
        </Text>
        <TouchableOpacity
          onPress={document ? () => setPreviewVisible(true) : onUpload}
          className={`border-2 border-dashed rounded-2xl p-3 flex-row items-center justify-between ${
            error
              ? "border-red-400 bg-red-400/20"
              : "border-white/60 bg-white/10"
          }`}
          style={{ minHeight: 56 }}
        >
          <View className="flex-row items-center flex-1">
            {isPDF ? (
              <FileText size={20} color="white" />
            ) : (
              <Upload size={20} color="white" />
            )}
            <Text className="text-white ml-2 text-sm flex-1" numberOfLines={1}>
              {document ? `${label} Uploaded ✓` : `Upload ${label} (Image/PDF)`}
            </Text>
          </View>
          {document && (
            <TouchableOpacity
              onPress={(e) => {
                e?.stopPropagation?.();
                onRemove();
              }}
              className="bg-red-500/20 rounded-full p-2"
            >
              <Trash2 size={16} color="#ef4444" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>
        {error ? (
          <Text className="text-red-400 text-xs mt-1">{error}</Text>
        ) : null}
      </View>

      <Modal
        animationType="slide"
        transparent
        visible={previewVisible}
        onRequestClose={() => setPreviewVisible(false)}
      >
        <View className="flex-1 bg-black/90">
          <View className="flex-row justify-between items-center p-4 pt-10">
            <TouchableOpacity
              onPress={() => setPreviewVisible(false)}
              className="bg-white/20 rounded-full p-2"
            >
              <X size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setPreviewVisible(false);
                onRemove();
              }}
              className="bg-red-500/20 rounded-full p-2"
            >
              <Trash2 size={24} color="#ef4444" />
            </TouchableOpacity>
          </View>
          <View className="flex-1 justify-center items-center p-4">
            {isPDF ? (
              <View className="bg-white/10 rounded-2xl p-8 items-center">
                <FileText size={80} color="white" />
                <Text className="text-white text-lg mt-4">PDF Document</Text>
              </View>
            ) : (
              <Image
                source={{ uri: document }}
                className="w-full h-3/4"
                resizeMode="contain"
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const DateInput = ({
  label,
  required,
  value,
  onDateChange,
  placeholder,
  error,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const handleConfirm = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      const formattedDate = selectedDate.toISOString().split("T")[0];
      onDateChange(formattedDate);
    }
  };

  return (
    <View className="mb-4">
      <Text className="text-white text-sm font-medium mb-1">
        {label}
        {required && <Text className="text-red-400"> *</Text>}
      </Text>
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className={`bg-white rounded-xl px-4 py-3 flex-row justify-between items-center ${
          error ? "border-2 border-red-400" : ""
        }`}
      >
        <Text
          className={value ? "text-gray-900 text-sm" : "text-gray-400 text-sm"}
        >
          {value || placeholder || "Select date"}
        </Text>
        <Text className="text-gray-400 text-xs">📅</Text>
      </TouchableOpacity>
      {error ? (
        <Text className="text-red-400 text-xs mt-1">{error}</Text>
      ) : null}
      {showPicker && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={handleConfirm}
        />
      )}
    </View>
  );
};

const DropdownCard = ({
  label,
  required,
  data,
  selected,
  onSelect,
  placeholder,
  error,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchText, setSearchText] = useState("");
  const filtered = data.filter((item) =>
    item.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <View className="mb-4">
      <Text className="text-white text-sm font-medium mb-1">
        {label}
        {required && <Text className="text-red-400"> *</Text>}
      </Text>
      <View
        className={`bg-white rounded-2xl overflow-hidden ${
          error ? "border-2 border-red-400" : ""
        }`}
      >
        <TouchableOpacity
          onPress={() => setIsExpanded(!isExpanded)}
          className="px-4 py-3 flex-row justify-between items-center"
          style={{ minHeight: 48 }}
        >
          <Text
            className={
              selected
                ? "text-gray-900 text-sm font-medium"
                : "text-gray-400 text-sm"
            }
          >
            {selected || placeholder}
          </Text>
          {isExpanded ? (
            <ChevronUp size={18} color="#666" />
          ) : (
            <ChevronDown size={18} color="#666" />
          )}
        </TouchableOpacity>

        {isExpanded && (
          <View className="border-t border-gray-200 p-3">
            <View
              className="flex-row items-center bg-gray-100 rounded-full px-4 mb-3"
              style={{ height: 40 }}
            >
              <Search size={16} color="#666" />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search..."
                placeholderTextColor="#999"
                className="flex-1 ml-2 text-gray-900 text-sm"
              />
            </View>
            <View style={{ maxHeight: 200 }}>
              <ScrollView nestedScrollEnabled>
                {filtered.map((item, idx) => (
                  <TouchableOpacity
                    key={idx}
                    onPress={() => {
                      onSelect(item);
                      setIsExpanded(false);
                      setSearchText("");
                    }}
                    className={`py-3 px-2 border-b border-gray-100 ${
                      selected === item ? "bg-[#b89a5b]/10" : ""
                    }`}
                  >
                    <Text
                      className={`text-sm ${
                        selected === item
                          ? "text-[#b89a5b] font-bold"
                          : "text-gray-700"
                      }`}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}
      </View>
      {error ? (
        <Text className="text-red-400 text-xs mt-1">{error}</Text>
      ) : null}
    </View>
  );
};

const PhoneInput = ({
  countryCode,
  onCountryCodeChange,
  value,
  onChangeText,
  error,
}) => (
  <View className="mb-4">
    <Text className="text-white text-sm font-medium mb-1">
      Contact Number <Text className="text-red-400">*</Text>
    </Text>
    <View className="flex-row gap-2">
      <View className="bg-white rounded-xl px-3 py-3 justify-center">
        <Text className="text-gray-900 text-sm">{countryCode}</Text>
      </View>
      <View className="flex-1">
        <TextInput
          placeholder="50 123 4567"
          placeholderTextColor="#9ca3af"
          keyboardType="number-pad"
          className={`bg-white rounded-xl px-4 py-3 text-gray-900 text-sm ${
            error ? "border-2 border-red-400" : ""
          }`}
          value={value}
          onChangeText={onChangeText}
          maxLength={9}
        />
      </View>
    </View>
    {error ? <Text className="text-red-400 text-xs mt-1">{error}</Text> : null}
  </View>
);

const OtpModal = ({
  visible,
  email,
  otp,
  setOtp,
  onVerify,
  onResend,
  onCancel,
  isVerifying,
  resendCountdown,
}) => (
  <Modal visible={visible} transparent animationType="fade">
    <View className="flex-1 bg-black/60 justify-center px-6">
      <View className="bg-white rounded-3xl p-6">
        <Text className="text-2xl font-bold text-gray-900 mb-2">
          Verify Email (Demo)
        </Text>
        <Text className="text-gray-500 mb-6">
          For demo purposes, enter{" "}
          <Text className="text-gray-900 font-semibold">123456</Text> to
          continue.
        </Text>
        <TextInput
          value={otp}
          onChangeText={setOtp}
          placeholder="000000"
          keyboardType="number-pad"
          maxLength={6}
          className="border-2 border-gray-300 rounded-xl px-4 py-4 text-3xl text-center tracking-widest text-gray-900 mb-4 font-bold"
          autoFocus
        />
        <View className="flex-row justify-between items-center mb-4">
          {resendCountdown > 0 ? (
            <Text className="text-gray-400 text-sm">
              Resend in {resendCountdown}s
            </Text>
          ) : (
            <TouchableOpacity onPress={onResend}>
              <Text className="text-[#3b82f6] font-semibold text-sm">
                Resend OTP
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={onCancel}
            className="flex-1 border border-gray-300 rounded-xl py-3"
          >
            <Text className="text-gray-700 text-center font-semibold">
              Cancel
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onVerify}
            disabled={isVerifying || otp.length !== 6}
            className={`flex-1 rounded-xl py-3 ${
              isVerifying || otp.length !== 6
                ? "bg-[#b89a5b]/50"
                : "bg-[#b89a5b]"
            }`}
          >
            <Text className="text-white text-center font-semibold">
              {isVerifying ? "Verifying..." : "Verify & Register"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

// ─────────────────── Step 1: User Type Selection ───────────────────

const UserTypeSelection = ({ onSelect }) => {
  const router = useRouter();
  return (
    <View className="flex-1 bg-white">
      <View
        className="justify-center items-center px-6"
        style={{ minHeight: SCREEN_HEIGHT * 0.35 }}
      >
        <Image
          source={require("../../assets/images/Logo.jpeg")}
          className="w-56 h-56 mb-4"
          resizeMode="contain"
        />
        <Text className="text-2xl font-bold text-gray-900 text-center mb-1">
          Create Account
        </Text>
        <Text className="text-gray-500 text-center text-sm">
          Choose your registration type to get started
        </Text>
      </View>
      <View className="px-6 pb-8">
        <TouchableOpacity
          onPress={() => onSelect("owner")}
          className="bg-[#0f4c5c] rounded-2xl p-5 mb-4 flex-row items-center"
        >
          <View className="w-12 h-12 rounded-full bg-white/20 justify-center items-center mr-4">
            <Text className="text-2xl">👤</Text>
          </View>
          <View className="flex-1">
            <Text className="text-white text-lg font-bold">Owner</Text>
            <Text className="text-white/70 text-sm mt-0.5">
              Register as a property owner
            </Text>
          </View>
          <ChevronDown
            size={20}
            color="white"
            style={{ transform: [{ rotate: "-90deg" }] }}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onSelect("tenant")}
          className="bg-emerald-700 rounded-2xl p-5 flex-row items-center"
        >
          <View className="w-12 h-12 rounded-full bg-white/20 justify-center items-center mr-4">
            <Text className="text-2xl">👥</Text>
          </View>
          <View className="flex-1">
            <Text className="text-white text-lg font-bold">Tenant</Text>
            <Text className="text-white/70 text-sm mt-0.5">
              Register as a tenant / renter
            </Text>
          </View>
          <ChevronDown
            size={20}
            color="white"
            style={{ transform: [{ rotate: "-90deg" }] }}
          />
        </TouchableOpacity>
        <View className="mt-6 flex-row justify-center">
          <Text className="text-gray-500 text-sm">
            Already have an account?{" "}
          </Text>
          <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
            <Text className="text-[#b89a5b] font-semibold text-sm">Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// ─────────────────── Step 2: Personal Info ───────────────────

const PersonalInfo = ({ userType, onNext, onBack }) => {
  const [data, setData] = useState({
    fullName: "",
    emiratesIdNumber: "",
    emiratesIdDisplay: "",
    email: "",
    contactNumber: "",
    countryCode: "+971",
    gender: "Male",
    password: "",
    confirmPassword: "",
    addressLine1: "",
    addressLine2: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const set = (key, value) => setData((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const e = {};
    if (!data.fullName.trim()) e.fullName = "Full name is required";
    const eidErr = validateEmiratesId(data.emiratesIdNumber);
    if (eidErr) e.emiratesIdNumber = eidErr;
    const emailErr = validateEmail(data.email);
    if (emailErr) e.email = emailErr;
    const phoneErr = validateContactNumber(data.contactNumber);
    if (phoneErr) e.contactNumber = phoneErr;
    const pwErr = validatePassword(data.password);
    if (pwErr) e.password = pwErr;
    if (!data.confirmPassword)
      e.confirmPassword = "Confirm password is required";
    else if (data.password !== data.confirmPassword)
      e.confirmPassword = "Passwords do not match";
    if (!data.gender) e.gender = "Gender is required";
    if (!data.addressLine1.trim())
      e.addressLine1 = "Address Line 1 is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <View className="flex-1 bg-[#0f4c5c]">
      <ScrollView
        className="flex-1 px-6 pt-4"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={onBack} className="mb-4">
          <Text className="text-white text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold mb-6 text-center">
          {userType === "owner" ? "👤 Owner" : "👥 Tenant"} Personal Details
        </Text>
        <FormInput
          label="Full Name"
          required
          placeholder="Enter full name"
          value={data.fullName}
          onChangeText={(t) => set("fullName", t)}
          error={errors.fullName}
        />
        <FormInput
          label="Emirates ID Number"
          required
          placeholder="784-1990-1234567-8"
          value={data.emiratesIdDisplay}
          onChangeText={(t) => {
            const raw = t.replace(/[^\d]/g, "");
            set("emiratesIdNumber", raw);
            set("emiratesIdDisplay", formatEmiratesId(raw));
          }}
          keyboardType="number-pad"
          maxLength={23}
          error={errors.emiratesIdNumber}
        />
        <FormInput
          label="Email Address"
          required
          placeholder="customer@example.com"
          value={data.email}
          onChangeText={(t) => set("email", t.trim())}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />
        <PhoneInput
          countryCode={data.countryCode}
          onCountryCodeChange={(c) => set("countryCode", c)}
          value={data.contactNumber}
          onChangeText={(t) => set("contactNumber", t.replace(/\D/g, ""))}
          error={errors.contactNumber}
        />
        <RadioGroup
          label="Gender"
          required
          options={["Male", "Female", "Other"]}
          value={data.gender}
          onChange={(v) => set("gender", v)}
        />
        <SectionHeader title="Login Credentials" />
        <FormInput
          label="Password"
          required
          placeholder="••••••••"
          value={data.password}
          onChangeText={(t) => set("password", t)}
          secureTextEntry={!showPassword}
          toggleSecure={() => setShowPassword(!showPassword)}
          error={errors.password}
        />
        <FormInput
          label="Confirm Password"
          required
          placeholder="••••••••"
          value={data.confirmPassword}
          onChangeText={(t) => set("confirmPassword", t)}
          secureTextEntry={!showConfirmPassword}
          toggleSecure={() => setShowConfirmPassword(!showConfirmPassword)}
          error={errors.confirmPassword}
        />
        <SectionHeader title="Address" />
        <FormInput
          label="Address Line 1"
          required
          placeholder="Street address"
          value={data.addressLine1}
          onChangeText={(t) => set("addressLine1", t)}
          error={errors.addressLine1}
        />
        <FormInput
          label="Address Line 2"
          placeholder="Apartment, suite, etc."
          value={data.addressLine2}
          onChangeText={(t) => set("addressLine2", t)}
        />
        <View className="h-6" />
      </ScrollView>
      <View className="px-6 pb-6 pt-2 border-t border-white/10">
        <TouchableOpacity
          onPress={() => validate() && onNext(data)}
          className="bg-[#b89a5b] rounded-2xl py-4 items-center"
        >
          <Text className="text-white font-bold text-base">Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─────────────────── Step 3: Property & Documents ───────────────────

const PropertyAndDocuments = ({ userType, personalInfo, onBack }) => {
  const router = useRouter();
  const communities = ["Community A", "Community B", "Community C"];
  const projects = ["Project X", "Project Y", "Project Z"];
  const unitsData = ["0101", "0102", "0201", "0202", "0301"];

  const [units, setUnits] = useState([
    {
      id: Date.now(),
      community: "",
      property: "",
      unit: "",
      moveInDate: "",
      titleDeed: null,
      spa: null,
      tradeLicense: null,
      trnCertificate: null,
      doYouOccupy: userType === "tenant" ? "Yes" : "",
      responsibleForBilling: "",
    },
  ]);

  const [documents, setDocuments] = useState({
    emiratesIdFront: null,
    emiratesIdBack: null,
    passport: null,
  });
  const [documentExpiryDates, setDocumentExpiryDates] = useState({
    emiratesIdExpiry: "",
    passportExpiry: "",
  });

  // Terms & Conditions state
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpResendCountdown, setOtpResendCountdown] = useState(0);
  const countdownRef = useRef(null);

  useEffect(() => {
    return () => clearInterval(countdownRef.current);
  }, []);

  const startCountdown = () => {
    setOtpResendCountdown(60);
    countdownRef.current = setInterval(() => {
      setOtpResendCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pickDocument = async (onSuccess) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        onSuccess(result.assets[0].uri);
      }
    } catch (err) {
      console.log("Document pick error:", err);
    }
  };

  const updateUnit = (id, field, value) => {
    setUnits((prev) =>
      prev.map((u) => (u.id === id ? { ...u, [field]: value } : u))
    );
  };

  const addUnit = () => {
    setUnits((prev) => [
      ...prev,
      {
        id: Date.now(),
        community: "",
        property: "",
        unit: "",
        moveInDate: "",
        titleDeed: null,
        spa: null,
        tradeLicense: null,
        trnCertificate: null,
        doYouOccupy: userType === "tenant" ? "Yes" : "",
        responsibleForBilling: "",
      },
    ]);
  };

  const removeUnit = (id) => {
    if (units.length > 1) {
      setUnits((prev) => prev.filter((u) => u.id !== id));
    }
  };

  const validate = () => {
    const e = {};
    units.forEach((u, index) => {
      if (!u.community) e[`community_${index}`] = "Required";
      if (!u.property) e[`property_${index}`] = "Required";
      if (!u.unit) e[`unit_${index}`] = "Required";
      if (!u.moveInDate) e[`moveInDate_${index}`] = "Required";
      if (userType === "owner" && !u.titleDeed)
        e[`titleDeed_${index}`] = "Title Deed is required";
    });

    if (!documents.emiratesIdFront)
      e.emiratesIdFront = "Emirates ID (Front) is required";
    if (!documents.emiratesIdBack)
      e.emiratesIdBack = "Emirates ID (Back) is required";
    if (documents.emiratesIdFront || documents.emiratesIdBack) {
      if (!documentExpiryDates.emiratesIdExpiry)
        e.emiratesIdExpiry = "Expiry required";
    }

    // Validate Terms & Conditions
    if (!termsAccepted) {
      e.termsAccepted = "You must accept the Terms & Conditions to continue";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    // Simulate API delay
    setTimeout(() => {
      setIsSubmitting(false);
      startCountdown();
      setShowOtpModal(true);
    }, 1000);
  };

  const handleVerifyOtp = async () => {
    if (otp !== "123456") {
      Alert.alert("Invalid OTP", "Please enter 123456 for this demo.");
      return;
    }
    setIsSubmitting(true);
    // Simulate registration delay
    setTimeout(() => {
      setIsSubmitting(false);
      setShowOtpModal(false);
      Alert.alert(
        "Success (Demo)",
        "Registration successful! (No data was actually sent to a server)",
        [{ text: "OK", onPress: () => router.replace("/(auth)/login") }]
      );
    }, 1500);
  };

  const handleAcceptTerms = () => {
    setTermsAccepted(true);
    setShowTermsModal(false);
  };

  return (
    <View className="flex-1 bg-[#0f4c5c]">
      <ScrollView
        className="flex-1 px-6 pt-4"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity onPress={onBack} className="mb-4">
          <Text className="text-white text-base">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold mb-6 text-center">
          {userType === "owner"
            ? "🏠 Owner Registration"
            : "🔑 Tenant Registration"}
        </Text>

        {units.map((u, index) => (
          <View
            key={u.id}
            className="mb-8 p-4 bg-white/5 rounded-2xl border border-white/10"
          >
            <View className="flex-row justify-between items-center mb-4">
              <SectionHeader title={`Associate Unit ${index + 1}`} />
              {units.length > 1 && (
                <TouchableOpacity onPress={() => removeUnit(u.id)}>
                  <Trash2 size={20} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
            <DropdownCard
              label="Community"
              required
              data={communities}
              selected={u.community}
              onSelect={(v) => updateUnit(u.id, "community", v)}
              placeholder="Select community"
              error={errors[`community_${index}`]}
            />
            <DropdownCard
              label="Project"
              required
              data={projects}
              selected={u.property}
              onSelect={(v) => updateUnit(u.id, "property", v)}
              placeholder="Select project"
              error={errors[`property_${index}`]}
            />
            <DropdownCard
              label="Unit"
              required
              data={unitsData}
              selected={u.unit}
              onSelect={(v) => updateUnit(u.id, "unit", v)}
              placeholder="Select unit"
              error={errors[`unit_${index}`]}
            />
            <DateInput
              label="Move-in Date"
              required
              value={u.moveInDate}
              onDateChange={(d) => updateUnit(u.id, "moveInDate", d)}
              placeholder="Select date"
              error={errors[`moveInDate_${index}`]}
            />

            <SectionHeader title="Unit Documents" />
            <DocumentUploadCard
              label="Title Deed"
              required={userType === "owner"}
              document={u.titleDeed}
              onUpload={() =>
                pickDocument((uri) => updateUnit(u.id, "titleDeed", uri))
              }
              onRemove={() => updateUnit(u.id, "titleDeed", null)}
              error={errors[`titleDeed_${index}`]}
            />
            <DocumentUploadCard
              label="SPA"
              document={u.spa}
              onUpload={() =>
                pickDocument((uri) => updateUnit(u.id, "spa", uri))
              }
              onRemove={() => updateUnit(u.id, "spa", null)}
            />
            <DocumentUploadCard
              label="Trade License"
              document={u.tradeLicense}
              onUpload={() =>
                pickDocument((uri) => updateUnit(u.id, "tradeLicense", uri))
              }
              onRemove={() => updateUnit(u.id, "tradeLicense", null)}
            />
            <DocumentUploadCard
              label="TRN Certificate"
              document={u.trnCertificate}
              onUpload={() =>
                pickDocument((uri) => updateUnit(u.id, "trnCertificate", uri))
              }
              onRemove={() => updateUnit(u.id, "trnCertificate", null)}
            />
          </View>
        ))}

        <TouchableOpacity
          onPress={addUnit}
          className="flex-row items-center justify-center py-4 border-2 border-dashed border-[#b89a5b] rounded-2xl mb-8"
        >
          <PlusCircle size={20} color="#b89a5b" />
          <Text className="text-[#b89a5b] font-bold ml-2">
            Add Another Unit
          </Text>
        </TouchableOpacity>

        <SectionHeader title="Supporting Documents" />
        <DocumentUploadCard
          document={documents.emiratesIdFront}
          label="Emirates ID (Front)"
          required
          onUpload={() =>
            pickDocument((uri) =>
              setDocuments((p) => ({ ...p, emiratesIdFront: uri }))
            )
          }
          onRemove={() =>
            setDocuments((p) => ({ ...p, emiratesIdFront: null }))
          }
          error={errors.emiratesIdFront}
        />
        <DocumentUploadCard
          document={documents.emiratesIdBack}
          label="Emirates ID (Back)"
          required
          onUpload={() =>
            pickDocument((uri) =>
              setDocuments((p) => ({ ...p, emiratesIdBack: uri }))
            )
          }
          onRemove={() => setDocuments((p) => ({ ...p, emiratesIdBack: null }))}
          error={errors.emiratesIdBack}
        />
        {(documents.emiratesIdFront || documents.emiratesIdBack) && (
          <DateInput
            label="Emirates ID Expiry"
            required
            value={documentExpiryDates.emiratesIdExpiry}
            onDateChange={(d) =>
              setDocumentExpiryDates((p) => ({ ...p, emiratesIdExpiry: d }))
            }
            error={errors.emiratesIdExpiry}
          />
        )}
        <DocumentUploadCard
          document={documents.passport}
          label="Passport"
          onUpload={() =>
            pickDocument((uri) =>
              setDocuments((p) => ({ ...p, passport: uri }))
            )
          }
          onRemove={() => setDocuments((p) => ({ ...p, passport: null }))}
        />

        {/* Terms & Conditions Section */}
        <SectionHeader title="Terms & Conditions" />
        
        {/* Accept Terms Checkbox */}
        <View className="mb-4">
          <TouchableOpacity
            className="flex-row items-center py-3 px-4 rounded-xl bg-white/10"
            onPress={() => setShowTermsModal(true)}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center flex-1">
              {termsAccepted ? (
                <CheckSquare size={22} color="#b89a5b" />
              ) : (
                <Square size={22} color="#b89a5b" />
              )}
              <Text className="text-white ml-3 text-sm flex-1">
                I have read and agree to the{" "}
                <Text className="text-[#b89a5b] font-semibold">
                  Terms & Conditions
                </Text>
              </Text>
            </View>
          </TouchableOpacity>
          {errors.termsAccepted && (
            <Text className="text-red-400 text-xs mt-1 ml-1">
              {errors.termsAccepted}
            </Text>
          )}
        </View>

        <View className="h-6" />
      </ScrollView>
      <View className="px-6 pb-4 pt-2 border-t border-white/10">
        <TouchableOpacity
          onPress={handleSubmit}
          disabled={isSubmitting || !termsAccepted}
          className={`rounded-2xl py-4 items-center ${
            isSubmitting || !termsAccepted
              ? "bg-[#b89a5b]/50"
              : "bg-[#b89a5b]"
          }`}
        >
          <Text className="text-white font-bold text-base">
            {isSubmitting ? "Processing..." : "Sign Up"}
          </Text>
        </TouchableOpacity>
        {!termsAccepted && (
          <Text className="text-red-400 text-xs text-center mt-2">
            Please accept Terms & Conditions to continue
          </Text>
        )}
      </View>
      <OtpModal
        visible={showOtpModal}
        email={personalInfo?.email}
        otp={otp}
        setOtp={setOtp}
        onVerify={handleVerifyOtp}
        onResend={() => {}}
        onCancel={() => setShowOtpModal(false)}
        isVerifying={isSubmitting}
        resendCountdown={otpResendCountdown}
      />
      
      {/* Terms Modal */}
      <TermsModal
        visible={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={handleAcceptTerms}
      />
    </View>
  );
};

export default function Signup() {
  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState(null);
  const [personalInfo, setPersonalInfo] = useState(null);
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <StatusBar barStyle={step === 1 ? "dark-content" : "light-content"} />
      <SafeAreaView edges={["top"]} className="flex-1">
        {step === 1 ? (
          <UserTypeSelection
            onSelect={(t) => {
              setUserType(t);
              setStep(2);
            }}
          />
        ) : (
          <View className="flex-1">
            <View className="bg-[#0f4c5c] py-3 flex-row justify-center">
              {[1, 2, 3].map((i) => (
                <View
                  key={i}
                  className={`w-7 h-7 rounded-full mx-2 justify-center items-center ${step >= i ? "bg-[#b89a5b]" : "bg-white/30"}`}
                >
                  <Text className="text-white text-sm font-semibold">{i}</Text>
                </View>
              ))}
            </View>
            {step === 2 && (
              <PersonalInfo
                userType={userType}
                onNext={(d) => {
                  setPersonalInfo(d);
                  setStep(3);
                }}
                onBack={() => setStep(1)}
              />
            )}
            {step === 3 && (
              <PropertyAndDocuments
                userType={userType}
                personalInfo={personalInfo}
                onBack={() => setStep(2)}
              />
            )}
          </View>
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}