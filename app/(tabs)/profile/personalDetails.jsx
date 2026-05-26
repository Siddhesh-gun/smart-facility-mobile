import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, Text, TextInput, View, TouchableOpacity, Image, Modal, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import * as DocumentPicker from "expo-document-picker";
import { FileText, Upload, Trash2, X } from "lucide-react-native";

export default function PersonalDetails() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    fullName: "John Doe",
    accountId: "123456789",
    phoneNumber: "+1 234 567 890",
    emailAddress: "john@email.com",
  });

  // Document states
  const [documents, setDocuments] = useState({
    emiratesIdFront: null,
    emiratesIdBack: null,
    passport: null,
    noc: null,
    ejari: null,
  });

  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewUri, setPreviewUri] = useState(null);

  const updateFormData = (key, value) => {
    setFormData({ ...formData, [key]: value });
  };

  const pickDocument = async (documentType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["image/*", "application/pdf"],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        setDocuments({ ...documents, [documentType]: result.assets[0].uri });
      }
    } catch (err) {
      console.log("Document pick error:", err);
      Alert.alert("Error", "Failed to pick document");
    }
  };

  const removeDocument = (documentType) => {
    setDocuments({ ...documents, [documentType]: null });
  };

  const openPreview = (uri) => {
    setPreviewUri(uri);
    setPreviewVisible(true);
  };

  const isPDF = (uri) => {
    return uri?.endsWith(".pdf");
  };

  return (
    <View className="flex-1 bg-[#0b4f6c]">
      <SafeAreaView className="flex-1">
        {/* BLUE HEADER */}
        <View className="px-6 pt-10 pb-6">
          <View className="flex-row items-center">
            <Ionicons
              name="chevron-back"
              size={22}
              color="white"
              onPress={() => router.back()}
            />
            <Text className="text-xl font-semibold text-white ml-3">
              Personal Details
            </Text>
          </View>
        </View>

        {/* WHITE CARD - FULL HEIGHT */}
        <View className="flex-1 bg-white rounded-t-[36px] mt-8">
          <ScrollView
            contentContainerStyle={{ padding: 24, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Personal Information Section */}
            <Text className="text-lg font-bold text-gray-800 mb-4">Personal Information</Text>
            
            <Input
              label="Full Name"
              value={formData.fullName}
              onChangeText={(text) => updateFormData("fullName", text)}
            />
            <Input
              label="Account ID"
              value={formData.accountId}
              editable={false}
            />
            <Input
              label="Phone Number"
              value={formData.phoneNumber}
              onChangeText={(text) => updateFormData("phoneNumber", text)}
            />
            <Input
              label="Email Address"
              value={formData.emailAddress}
              onChangeText={(text) => updateFormData("emailAddress", text)}
              keyboardType="email-address"
            />

            {/* Documents Section */}
            <View className="h-6" />
            <Text className="text-lg font-bold text-gray-800 mb-4">Documents</Text>

            {/* Emirates ID Section */}
            <Text className="text-md font-semibold text-gray-700 mb-3">Emirates ID</Text>
            
            <DocumentUploadCard
              label="Emirates ID (Front)"
              document={documents.emiratesIdFront}
              onUpload={() => pickDocument("emiratesIdFront")}
              onRemove={() => removeDocument("emiratesIdFront")}
              onPreview={openPreview}
              required
            />
            
            <DocumentUploadCard
              label="Emirates ID (Back)"
              document={documents.emiratesIdBack}
              onUpload={() => pickDocument("emiratesIdBack")}
              onRemove={() => removeDocument("emiratesIdBack")}
              onPreview={openPreview}
              required
            />

            {/* Passport Section */}
            <DocumentUploadCard
              label="Passport"
              document={documents.passport}
              onUpload={() => pickDocument("passport")}
              onRemove={() => removeDocument("passport")}
              onPreview={openPreview}
              required
            />

            {/* NOC Section */}
            <DocumentUploadCard
              label="NOC (No Objection Certificate)"
              document={documents.noc}
              onUpload={() => pickDocument("noc")}
              onRemove={() => removeDocument("noc")}
              onPreview={openPreview}
            />

            {/* Ejari Section */}
            <DocumentUploadCard
              label="Ejari"
              document={documents.ejari}
              onUpload={() => pickDocument("ejari")}
              onRemove={() => removeDocument("ejari")}
              onPreview={openPreview}
            />

            {/* Save Button */}
            <TouchableOpacity
              className="bg-[#b89a5b] rounded-xl py-4 mt-6"
              onPress={() => Alert.alert("Success", "Profile updated successfully!")}
            >
              <Text className="text-white font-bold text-center text-base">Save Changes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </SafeAreaView>

      {/* Preview Modal */}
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
          </View>
          <View className="flex-1 justify-center items-center p-4">
            {previewUri && isPDF(previewUri) ? (
              <View className="bg-white/10 rounded-2xl p-8 items-center">
                <FileText size={80} color="white" />
                <Text className="text-white text-lg mt-4">PDF Document</Text>
                <Text className="text-gray-400 text-sm mt-2">Preview not available</Text>
              </View>
            ) : (
              previewUri && (
                <Image
                  source={{ uri: previewUri }}
                  className="w-full h-3/4"
                  resizeMode="contain"
                />
              )
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Input({ label, value, editable = true, onChangeText, keyboardType = "default" }) {
  return (
    <View className="mb-5">
      <Text className="text-gray-600 mb-2 font-medium">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        keyboardType={keyboardType}
        placeholderTextColor="#9ca3af"
        className={`border rounded-xl px-4 py-3 text-gray-900 ${
          editable ? "border-gray-300 bg-white" : "bg-gray-100 border-gray-200"
        }`}
      />
    </View>
  );
}

function DocumentUploadCard({ label, document, onUpload, onRemove, onPreview, required = false }) {
  const isPDF = document?.endsWith(".pdf");

  return (
    <View className="mb-4">
      <Text className="text-gray-700 text-sm font-medium mb-1">
        {label}
        {required && <Text className="text-red-500"> *</Text>}
      </Text>
      
      <TouchableOpacity
        onPress={document ? () => onPreview(document) : onUpload}
        className={`border-2 border-dashed rounded-xl p-3 flex-row items-center justify-between ${
          document
            ? "border-green-400 bg-green-50"
            : "border-gray-300 bg-gray-50"
        }`}
        style={{ minHeight: 56 }}
      >
        <View className="flex-row items-center flex-1">
          {isPDF ? (
            <FileText size={20} color={document ? "#10b981" : "#6b7280"} />
          ) : (
            <Upload size={20} color={document ? "#10b981" : "#6b7280"} />
          )}
          <Text
            className={`ml-2 text-sm flex-1 ${
              document ? "text-green-600 font-medium" : "text-gray-500"
            }`}
            numberOfLines={1}
          >
            {document ? `${label} Uploaded ✓` : `Upload ${label}`}
          </Text>
        </View>
        
        {document && (
          <TouchableOpacity
            onPress={(e) => {
              e?.stopPropagation?.();
              onRemove();
            }}
            className="bg-red-500/10 rounded-full p-2"
          >
            <Trash2 size={16} color="#ef4444" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </View>
  );
}