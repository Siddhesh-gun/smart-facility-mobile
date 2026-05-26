import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { buildingImages } from "../../../Components/images";

const { width } = Dimensions.get("window");

const buildings = [
  {
    id: 1,
    name: "Azizi Rivera",
    location: "Dubai Creek Harbour",
    image: buildingImages.dubai1,
    unit: "Unit 103",
    outstandingBalance: 127.5,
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
    image: buildingImages.dubai2,
    unit: "Unit 205",
    outstandingBalance: 168.75,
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
    image: buildingImages.dubai3,
    unit: "Unit 307",
    outstandingBalance: 98.25,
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
    image: buildingImages.dubai4,
    unit: "Unit 412",
    outstandingBalance: 142.3,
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

export default function BillingScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const flatListRef = useRef(null);

  const userRole = "owner"; // "owner" or "tenant"
  const tenantBuildingId = 2;

  const visibleBuildings =
    userRole === "tenant"
      ? buildings.filter((b) => b.id === tenantBuildingId)
      : buildings;

  const [activeTab, setActiveTab] = useState("all");
  const [selectedBuilding, setSelectedBuilding] = useState(visibleBuildings[0]);

  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 60 };

  const onViewableItemsChanged = ({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setSelectedBuilding(viewableItems[0].item);
    }
  };

  const filteredBills =
    activeTab === "all"
      ? selectedBuilding.bills
      : activeTab === "paid"
        ? selectedBuilding.bills.filter((b) => b.status === "Paid")
        : selectedBuilding.bills.filter((b) => b.status === "Pending");

  const isSingleBuilding = visibleBuildings.length === 1;
  const cardWidth = isSingleBuilding ? width - 48 : 280; // 24px padding on both sides

  const handleBillPress = (bill) => {
    // Navigate to invoice details with just the IDs
    router.push({
      pathname: "/billing/invoiceDetails",
      params: {
        billId: bill.id,
        buildingId: selectedBuilding.id,
        status: bill.status,
      },
    });
  };

  return (
    <View className="flex-1 bg-[#0b4f6c]">
      <SafeAreaView className="flex-1 bg-[#0b4f6c]">
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          {/* Building Carousel */}
          <View className="px-6 mt-6">
            <Text className="text-lg font-semibold text-white mb-4">
              Your Buildings
            </Text>
            <FlatList
              ref={flatListRef}
              data={visibleBuildings}
              horizontal
              scrollEnabled={!isSingleBuilding}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              onViewableItemsChanged={onViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              snapToInterval={cardWidth + 16} // spacing included
              decelerationRate="fast"
              contentContainerStyle={{ paddingRight: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="mr-4"
                  onPress={() => setSelectedBuilding(item)}
                  activeOpacity={0.9}
                >
                  <View
                    style={{ width: cardWidth }}
                    className={`h-48 bg-white/10 rounded-2xl overflow-hidden border ${
                      selectedBuilding.id === item.id
                        ? "border-white"
                        : "border-white/20"
                    }`}
                  >
                    <Image
                      source={item.image}
                      className="w-full h-32"
                      resizeMode="cover"
                      style={{ opacity: 0.8 }}
                    />

                    <View className="p-4">
                      <Text className="text-white font-medium">
                        {item.name}
                      </Text>
                      <Text className="text-white/70 text-sm mt-1">
                        {item.location}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>

          {/* Selected Building Info */}
          <View className="px-6 mt-4">
            <View className="bg-white/10 rounded-xl p-4">
              <View className="flex-row items-center justify-between">
                <View>
                  <Text className="text-white font-medium text-lg">
                    {selectedBuilding.name}
                  </Text>
                  <Text className="text-white/70 text-sm">
                    {selectedBuilding.unit} • {selectedBuilding.location}
                  </Text>
                </View>
                <View className="bg-green-500/20 px-3 py-1 rounded-full">
                  <Text className="text-green-300 text-xs font-medium">
                    Active
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* White Content Area */}
          <View className="flex-1 bg-white rounded-t-[40px] mt-8 pt-10 pb-20">
            <View className="px-6">
              {/* Outstanding Card */}
              <View className="bg-[#0b4f6c] rounded-2xl p-6">
                <Text className="text-white/80 text-sm">
                  Outstanding Balance
                </Text>
                <View className="flex-row items-center mt-2">
                  <Image
                    source={{
                      uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                    }}
                    style={{
                      width: 28,
                      height: 30,
                      marginRight: 0,
                      transform: [{ scale: 1.15 }],
                      tintColor: "#ffffff",
                    }}
                    resizeMode="contain"
                  />
                  <Text className="text-3xl font-bold text-white ml-2">
                    {selectedBuilding.outstandingBalance.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View className="flex-row mt-6 gap-3">
                <ActionButton
                  icon="alert-circle-outline"
                  label="Raise Dispute"
                  iconColor="#ef4444"
                  onPress={() => router.push("/billing/billDispute")}
                />
                <ActionButton
                  icon="time-outline"
                  label="Payment History"
                  iconColor="#10b981"
                  onPress={() => router.push("/billing/paymentHistory")}
                />
              </View>

              {/* Tabs */}
              <View className="flex-row bg-white mt-6 rounded-full p-1 border border-gray-200">
                <TabButton
                  label="All Bills"
                  active={activeTab === "all"}
                  onPress={() => setActiveTab("all")}
                />
                <TabButton
                  label="Paid Bills"
                  active={activeTab === "paid"}
                  onPress={() => setActiveTab("paid")}
                />
                <TabButton
                  label="Unpaid Bills"
                  active={activeTab === "unpaid"}
                  onPress={() => setActiveTab("unpaid")}
                />
              </View>

              {/* Bills List */}
              <View className="mt-6 mb-6 space-y-4 gap-3">
                {filteredBills.map((bill) => (
                  <BillItem
                    key={bill.id}
                    month={bill.month}
                    year={bill.year}
                    status={bill.status}
                    amount={bill.amount}
                    due={bill.due}
                    invoiceNumber={bill.invoiceNumber}
                    description={bill.description}
                    onPress={() => handleBillPress(bill)}
                  />
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

/* ---------- Components ---------- */

function ActionButton({ icon, label, iconColor, onPress }) {
  return (
    <TouchableOpacity
      className="flex-1 bg-white rounded-2xl p-4 flex-row items-center border border-gray-200"
      onPress={onPress}
      style={{ elevation: 2 }}
    >
      <Ionicons name={icon} size={22} color={iconColor} />
      <Text className="ml-3 font-medium">{label}</Text>
    </TouchableOpacity>
  );
}

function TabButton({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-1 items-center py-2 rounded-full ${
        active ? "bg-[#0b4f6c]" : ""
      }`}
      style={active ? { elevation: 2 } : {}}
    >
      <Text
        className={`text-sm ${
          active ? "text-white font-semibold" : "text-gray-500"
        }`}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function BillItem({ month, year, status, amount, due, invoiceNumber, description, onPress }) {
  const isPaid = status === "Paid";

  return (
    <TouchableOpacity
      className="bg-white rounded-2xl p-4 flex-row justify-between items-center border border-gray-200"
      style={{ elevation: 2 }}
      onPress={onPress}
    >
      <View className="flex-row items-center flex-1">
        <View className="bg-gray-100 w-12 h-12 rounded-xl items-center justify-center mr-4">
          <Ionicons name="document-text-outline" size={22} color="#0b4f6c" />
        </View>

        <View className="flex-1">
          <Text className="font-semibold">
            {month} <Text className="text-gray-500">{year}</Text>
          </Text>
          <Text className="text-xs text-gray-400 mt-0.5">{invoiceNumber}</Text>

          <View className="flex-row items-center mt-1">
            <View
              className={`px-2 py-[2px] rounded-full mr-2 ${
                isPaid ? "bg-green-100" : "bg-orange-100"
              }`}
            >
              <Text
                className={`text-xs font-medium ${
                  isPaid ? "text-green-600" : "text-orange-600"
                }`}
              >
                {status}
              </Text>
            </View>
            <Text className="text-xs text-gray-500">{due}</Text>
          </View>
        </View>
      </View>

      {/* Amount with Dirham */}
      <View className="flex-row items-center">
        <Image
          source={{
            uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
          }}
          style={{
            width: 14,
            height: 16,
            tintColor: isPaid ? "#111827" : "#ef4444",
            marginRight: 0,
            transform: [{ scale: 1.15 }],
          }}
          resizeMode="contain"
        />
        <Text className={`font-semibold ml-2 ${!isPaid && "text-red-600"}`}>
          {amount.toFixed(2)}
        </Text>
        <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
      </View>
    </TouchableOpacity>
  );
}