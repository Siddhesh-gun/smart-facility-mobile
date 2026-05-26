import { useRouter } from "expo-router";
import {
  AlertCircle,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle,
  DollarSign,
  FileText,
  HelpCircle,
  TrendingUp,
} from "lucide-react-native";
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
    currentBillAmount: 124.5,
    lastPayment: 118.3,
    lastPaymentDate: "April 12, 2026",
    outstandingBalance: 6.2,
    dueDate: "May 15, 2026",
    daysRemaining: 16,
    consumptionData: {
      electricity: [310, 340, 300, 330, 350, 330],
      water: [1100, 1160, 1060, 1190, 1250, 1230],
      gas: [15, 20, 10, 12, 18, 10],
    },
    billHistoryData: [98, 105, 112, 118, 124, 97],
    status: "Active",
  },
  {
    id: 2,
    name: "Azizi Aura",
    location: "Al Furjan",
    image: buildingImages.dubai2,
    unit: "Unit 205",
    currentBillAmount: 189.75,
    lastPayment: 175.25,
    lastPaymentDate: "April 10, 2026",
    outstandingBalance: 14.5,
    dueDate: "May 18, 2026",
    daysRemaining: 19,
    consumptionData: {
      electricity: [280, 310, 290, 320, 340, 310],
      water: [950, 1000, 980, 1050, 1100, 1080],
      gas: [20, 25, 15, 18, 22, 12],
    },
    billHistoryData: [160, 140, 120, 100, 80, 60],
    status: "Active",
  },
  {
    id: 3,
    name: "Azizi Iris",
    location: "Dubai Studio City",
    image: buildingImages.dubai3,
    unit: "Unit 307",
    currentBillAmount: 98.25,
    lastPayment: 92.5,
    lastPaymentDate: "April 8, 2026",
    outstandingBalance: 5.75,
    dueDate: "May 12, 2026",
    daysRemaining: 13,
    consumptionData: {
      electricity: [200, 220, 210, 230, 250, 240],
      water: [700, 750, 720, 780, 800, 790],
      gas: [8, 10, 6, 9, 11, 7],
    },
    billHistoryData: [110, 95, 85, 75, 65, 55],
    status: "Active",
  },
];

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

// ─── Line Chart ───────────────────────────────────────────────────────────────
function LineChartView({ electricityData, waterData, gasData }) {
  const plotWidth = width - 96 - 36;
  const plotHeight = 140;

  const allValues = [...electricityData, ...waterData, ...gasData];
  const maxVal = Math.max(...allValues) * 1.1;

  const yLabels = [0, 400, 800, 1200, 1400];

  const buildSegments = (data) => {
    const segs = [];
    for (let i = 0; i < data.length - 1; i++) {
      const x1 = (i / (data.length - 1)) * plotWidth;
      const y1 = plotHeight - (data[i] / maxVal) * plotHeight;
      const x2 = ((i + 1) / (data.length - 1)) * plotWidth;
      const y2 = plotHeight - (data[i + 1] / maxVal) * plotHeight;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);
      segs.push({ x1, y1, length, angle, key: i });
    }
    return segs;
  };

  const electricitySegs = buildSegments(electricityData);
  const waterSegs = buildSegments(waterData);
  const gasSegs = buildSegments(gasData);

  return (
    <View>
      <View style={{ flexDirection: "row" }}>
        {/* Y-axis labels */}
        <View style={{ width: 36, height: plotHeight + 24 }}>
          {[...yLabels].reverse().map((label, i) => (
            <Text
              key={i}
              style={{
                position: "absolute",
                top: (i / (yLabels.length - 1)) * plotHeight - 6,
                right: 4,
                fontSize: 9,
                color: "#9ca3af",
              }}
            >
              {label}
            </Text>
          ))}
        </View>

        {/* Chart area */}
        <View style={{ flex: 1 }}>
          <View style={{ height: plotHeight, position: "relative" }}>
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: (i / 4) * plotHeight,
                  height: 1,
                  backgroundColor: "#e5e7eb",
                }}
              />
            ))}

            {/* Water area fill */}
            {waterData.map((val, i) => {
              if (i === waterData.length - 1) return null;
              const x1 = (i / (waterData.length - 1)) * plotWidth;
              const x2 = ((i + 1) / (waterData.length - 1)) * plotWidth;
              const y1 = plotHeight - (val / maxVal) * plotHeight;
              const y2 = plotHeight - (waterData[i + 1] / maxVal) * plotHeight;
              const topY = Math.min(y1, y2);
              return (
                <View
                  key={i}
                  style={{
                    position: "absolute",
                    left: x1,
                    top: topY,
                    width: x2 - x1,
                    height: plotHeight - topY,
                    backgroundColor: "rgba(16,185,129,0.12)",
                  }}
                />
              );
            })}

            {/* Water line */}
            {waterSegs.map(({ x1, y1, length, angle, key }) => (
              <View
                key={`w-${key}`}
                style={{
                  position: "absolute",
                  left: x1,
                  top: y1,
                  width: length,
                  height: 2,
                  backgroundColor: "#10b981",
                  transformOrigin: "left center",
                  transform: [{ rotate: `${angle}deg` }],
                }}
              />
            ))}

            {/* Electricity line */}
            {electricitySegs.map(({ x1, y1, length, angle, key }) => (
              <View
                key={`e-${key}`}
                style={{
                  position: "absolute",
                  left: x1,
                  top: y1,
                  width: length,
                  height: 2,
                  backgroundColor: "#1e3a5f",
                  transformOrigin: "left center",
                  transform: [{ rotate: `${angle}deg` }],
                }}
              />
            ))}

            {/* Gas line */}
            {gasSegs.map(({ x1, y1, length, angle, key }) => (
              <View
                key={`g-${key}`}
                style={{
                  position: "absolute",
                  left: x1,
                  top: y1,
                  width: length,
                  height: 2,
                  backgroundColor: "#f59e0b",
                  transformOrigin: "left center",
                  transform: [{ rotate: `${angle}deg` }],
                }}
              />
            ))}

            {/* Dots — electricity */}
            {electricityData.map((val, i) => {
              const x = (i / (electricityData.length - 1)) * plotWidth;
              const y = plotHeight - (val / maxVal) * plotHeight;
              return (
                <View
                  key={`ed-${i}`}
                  style={{
                    position: "absolute",
                    left: x - 3,
                    top: y - 3,
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: "#1e3a5f",
                    borderWidth: 1.5,
                    borderColor: "white",
                  }}
                />
              );
            })}

            {/* Dots — water */}
            {waterData.map((val, i) => {
              const x = (i / (waterData.length - 1)) * plotWidth;
              const y = plotHeight - (val / maxVal) * plotHeight;
              return (
                <View
                  key={`wd-${i}`}
                  style={{
                    position: "absolute",
                    left: x - 3,
                    top: y - 3,
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: "#10b981",
                    borderWidth: 1.5,
                    borderColor: "white",
                  }}
                />
              );
            })}
          </View>

          {/* X-axis labels */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 6,
            }}
          >
            {months.map((m, i) => (
              <Text key={i} style={{ fontSize: 10, color: "#9ca3af" }}>
                {m}
              </Text>
            ))}
          </View>
        </View>
      </View>

      {/* Legend */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          marginTop: 12,
          gap: 14,
        }}
      >
        {[
          { color: "#1e3a5f", label: "Electricity (kWh)" },
          { color: "#10b981", label: "Water (gallons)" },
          { color: "#f59e0b", label: "Gas (therms)" },
        ].map(({ color, label }) => (
          <View
            key={label}
            style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: color,
              }}
            />
            <Text style={{ fontSize: 10, color: "#6b7280" }}>{label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Bar Chart ────────────────────────────────────────────────────────────────
function BillBarChart({ data }) {
  const plotWidth = width - 96 - 36;
  const plotHeight = 140;
  const maxVal = Math.max(...data) * 1.15;
  const yLabels = [0, 40, 80, 120, 140];

  return (
    <View>
      <View style={{ flexDirection: "row" }}>
        {/* Y-axis labels */}
        <View style={{ width: 36, height: plotHeight + 24 }}>
          {[...yLabels].reverse().map((label, i) => (
            <Text
              key={i}
              style={{
                position: "absolute",
                top: (i / (yLabels.length - 1)) * plotHeight - 6,
                right: 4,
                fontSize: 9,
                color: "#9ca3af",
              }}
            >
              ${label}
            </Text>
          ))}
        </View>

        {/* Bars */}
        <View style={{ flex: 1 }}>
          <View style={{ height: plotHeight, position: "relative" }}>
            {/* Grid lines */}
            {[0, 1, 2, 3, 4].map((i) => (
              <View
                key={i}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: (i / 4) * plotHeight,
                  height: 1,
                  backgroundColor: "#e5e7eb",
                }}
              />
            ))}
            {/* Bar columns */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: plotHeight,
              }}
            >
              {data.map((val, i) => {
                const barH = (val / maxVal) * plotHeight;
                return (
                  <View
                    key={i}
                    style={{
                      flex: 1,
                      alignItems: "center",
                      justifyContent: "flex-end",
                    }}
                  >
                    <View
                      style={{
                        width: "55%",
                        height: barH,
                        backgroundColor: "#6b85a8",
                        borderTopLeftRadius: 4,
                        borderTopRightRadius: 4,
                      }}
                    />
                  </View>
                );
              })}
            </View>
          </View>

          {/* X labels */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-around",
              marginTop: 6,
            }}
          >
            {months.map((m, i) => (
              <Text key={i} style={{ fontSize: 10, color: "#9ca3af" }}>
                {m}
              </Text>
            ))}
          </View>
        </View>
      </View>

      {/* Legend */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          marginTop: 10,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <View
            style={{
              width: 10,
              height: 10,
              borderRadius: 5,
              backgroundColor: "#6b85a8",
            }}
          />
          <Text style={{ fontSize: 10, color: "#6b7280" }}>
            Bill Amount ($)
          </Text>
        </View>
      </View>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function Home() {
  const router = useRouter();

  const user = {
    role: "tenant",
    buildingId: 2,
  };

  const filteredBuildings =
    user.role === "owner"
      ? buildings
      : buildings.filter((b) => b.id === user.buildingId);

  const [selectedBuilding, setSelectedBuilding] = useState(
    filteredBuildings[0]
  );

  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 50 };
  const isSingleBuilding = filteredBuildings.length === 1;
  const cardWidth = isSingleBuilding ? width - 48 : 280;

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setSelectedBuilding(viewableItems[0].item);
    }
  }).current;

  return (
    <View className="flex-1 bg-white">
      <SafeAreaView className="flex-1 bg-[#0b4f6c]">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* ── HEADER ── */}
          <View className="px-6 pt-6">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-2xl font-bold text-white">
                  Welcome back, Sarah! 🎉
                </Text>
                <Text className="text-white/80 mt-1 text-sm">
                  Here's an overview of your utility accounts and recent
                  activities.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => router.push("/home/notifications")}
                className="relative z-10 ml-3"
                activeOpacity={0.7}
              >
                <View className="w-12 h-12 bg-white rounded-full items-center justify-center shadow-md">
                  <Bell size={22} color="#b89a5b" />
                  <View className="absolute -top-1 -right-1 bg-red-500 w-5 h-5 rounded-full items-center justify-center border-2 border-white shadow-sm">
                    <Text className="text-white text-[10px] font-bold">4</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* ── BUILDING CAROUSEL (top — inside blue section) ── */}
          <View className="px-6 mt-6">
            <Text className="text-lg font-semibold text-white mb-4">
              Your Buildings
            </Text>
            <FlatList
              data={filteredBuildings}
              horizontal
              scrollEnabled={!isSingleBuilding}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id.toString()}
              onViewableItemsChanged={
                isSingleBuilding ? undefined : onViewableItemsChanged
              }
              viewabilityConfig={viewabilityConfig}
              snapToInterval={isSingleBuilding ? undefined : cardWidth + 16}
              snapToAlignment="start"
              decelerationRate={isSingleBuilding ? "normal" : "fast"}
              contentContainerStyle={{ paddingRight: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity className="mr-4" activeOpacity={0.9}>
                  <View
                    style={{ width: cardWidth }}
                    className={`h-48 bg-white/10 rounded-2xl overflow-hidden border ${
                      selectedBuilding.id === item.id
                        ? "border-white"
                        : "border-white/20"
                    }`}
                  >
                    <Image
                      source={
                        typeof item.image === "string"
                          ? { uri: item.image }
                          : item.image
                      }
                      className="w-full h-32"
                      resizeMode="cover"
                      style={{ opacity: 0.8 }}
                    />
                    <View className="p-4">
                      <View className="flex-row justify-between items-start">
                        <View>
                          <Text className="text-white font-medium">
                            {item.name}
                          </Text>
                          <Text className="text-white/70 text-sm mt-1">
                            {item.location}
                          </Text>
                        </View>
                        <View className="bg-white/20 px-2 py-1 rounded-full">
                          <Text className="text-white text-xs font-medium">
                            {item.unit}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
            />
          </View>

          {/* ── SELECTED BUILDING INFO ── */}
          <View className="px-6 mt-4">
            <View className="bg-white/10 rounded-xl p-4">
              <Text className="text-white font-medium text-lg">
                {selectedBuilding.name}
              </Text>
              <Text className="text-white/70 text-sm">
                {selectedBuilding.unit} • {selectedBuilding.location}
              </Text>
            </View>
          </View>

          {/* ── WHITE CONTENT SECTION ── */}
          <View className="flex-1 bg-white rounded-t-[40px] mt-8 pt-8 min-h-full">
            <View className="px-6 pb-10">
              {/* 4 STAT CARDS — 2×2 grid */}
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
                {/* Current Bill Amount */}
                <View
                  className="bg-[#f8f5f0] rounded-2xl p-4 border border-gray-100"
                  style={{ width: (width - 52) / 2 - 5 }}
                >
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-gray-500 text-xs uppercase tracking-wide flex-1 leading-4">
                      Current Bill Amount
                    </Text>
                    <View className="bg-blue-100 w-9 h-9 rounded-xl items-center justify-center ml-1">
                      <DollarSign size={15} color="#3b82f6" />
                    </View>
                  </View>
                  <Text className="text-gray-900 text-2xl font-bold">
                    ${selectedBuilding.currentBillAmount}
                  </Text>
                  <Text className="text-orange-500 text-xs mt-2">
                    🕒 Due on {selectedBuilding.dueDate}
                  </Text>
                </View>

                {/* Due Date */}
                <View
                  className="bg-[#f8f5f0] rounded-2xl p-4 border border-gray-100"
                  style={{ width: (width - 52) / 2 - 5 }}
                >
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-gray-500 text-xs uppercase tracking-wide flex-1 leading-4">
                      Due Date
                    </Text>
                    <View className="bg-orange-100 w-9 h-9 rounded-xl items-center justify-center ml-1">
                      <Calendar size={15} color="#f97316" />
                    </View>
                  </View>
                  <Text className="text-gray-900 text-base font-bold leading-5">
                    {selectedBuilding.dueDate}
                  </Text>
                  <Text className="text-gray-400 text-xs mt-2">
                    {selectedBuilding.daysRemaining} days remaining
                  </Text>
                </View>

                {/* Last Payment */}
                <View
                  className="bg-[#f8f5f0] rounded-2xl p-4 border border-gray-100"
                  style={{ width: (width - 52) / 2 - 5 }}
                >
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-gray-500 text-xs uppercase tracking-wide flex-1 leading-4">
                      Last Payment
                    </Text>
                    <View className="bg-green-100 w-9 h-9 rounded-xl items-center justify-center ml-1">
                      <CheckCircle size={15} color="#22c55e" />
                    </View>
                  </View>
                  <Text className="text-gray-900 text-2xl font-bold">
                    ${selectedBuilding.lastPayment}
                  </Text>
                  <Text className="text-green-500 text-xs mt-2">
                    ✓ Paid on {selectedBuilding.lastPaymentDate}
                  </Text>
                </View>

                {/* Outstanding Balance */}
                <View
                  className="bg-[#f8f5f0] rounded-2xl p-4 border border-gray-100"
                  style={{ width: (width - 52) / 2 - 5 }}
                >
                  <View className="flex-row justify-between items-start mb-2">
                    <Text className="text-gray-500 text-xs uppercase tracking-wide flex-1 leading-4">
                      Outstanding Balance
                    </Text>
                    <View className="bg-red-100 w-9 h-9 rounded-xl items-center justify-center ml-1">
                      <AlertCircle size={15} color="#ef4444" />
                    </View>
                  </View>
                  <Text className="text-gray-900 text-2xl font-bold">
                    ${selectedBuilding.outstandingBalance}
                  </Text>
                  <Text className="text-gray-400 text-xs mt-2">
                    Includes past due
                  </Text>
                </View>
              </View>

              {/* ── CONSUMPTION TREND ── */}
              <View className="mt-5 bg-[#f8f5f0] rounded-2xl p-5 border border-gray-100">
                <View className="flex-row items-center mb-1">
                  <TrendingUp size={16} color="#10b981" />
                  <Text className="text-gray-800 font-semibold text-lg ml-2">
                    Consumption Trend
                  </Text>
                </View>
                <Text className="text-gray-400 text-sm mb-4">
                  Monthly utility consumption overview
                </Text>
                <Text className="text-gray-400 text-xs mb-2">Consumption</Text>
                <LineChartView
                  electricityData={selectedBuilding.consumptionData.electricity}
                  waterData={selectedBuilding.consumptionData.water}
                  gasData={selectedBuilding.consumptionData.gas}
                />
                <Text className="text-gray-400 text-xs mt-2 text-center">
                  Month
                </Text>
              </View>

              {/* ── BILL HISTORY ── */}
              <View className="mt-5 bg-[#f8f5f0] rounded-2xl p-5 border border-gray-100">
                <View className="flex-row items-center mb-1">
                  <DollarSign size={16} color="#10b981" />
                  <Text className="text-gray-800 font-semibold text-lg ml-2">
                    Bill History
                  </Text>
                </View>
                <Text className="text-gray-400 text-sm mb-4">
                  Monthly bill amount trend
                </Text>
                <Text className="text-gray-400 text-xs mb-2">Amount ($)</Text>
                <BillBarChart data={selectedBuilding.billHistoryData} />
                <Text className="text-gray-400 text-xs mt-2 text-center">
                  Month
                </Text>
              </View>

              {/* ── QUICK ACTIONS ── */}
              <View className="mt-8 mb-4">
                <Text className="text-lg font-semibold text-gray-900 mb-4">
                  Quick Actions
                </Text>
                <View className="flex-row flex-wrap justify-between">
                  <ActionCard
                    icon={
                      <Image
                        source={{
                          uri: "https://aiadvocate.s3.ap-south-1.amazonaws.com/DirhamIcon.png",
                        }}
                        style={{ width: 20, height: 20, tintColor: "#0b4f6c" }}
                        resizeMode="contain"
                      />
                    }
                    label="Pay Bill"
                    onPress={() => router.push("/billing/makePayment")}
                  />
                  <ActionCard
                    icon={<BarChart3 size={20} color="#0b4f6c" />}
                    label="View Usage"
                    onPress={() => router.push("/usage")}
                  />
                  <ActionCard
                    icon={<FileText size={20} color="#0b4f6c" />}
                    label="My Bills"
                    onPress={() => router.push("/billing")}
                  />
                  <ActionCard
                    icon={<HelpCircle size={20} color="#0b4f6c" />}
                    label="Get Help"
                    onPress={() => router.push("/profile/help&support")}
                  />
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function ActionCard({ icon, label, onPress }) {
  return (
    <TouchableOpacity
      className="w-[48%] bg-[#f8f5f0] rounded-2xl p-4 mb-4 shadow-sm border border-gray-100"
      onPress={onPress}
    >
      <View className="bg-[#0b4f6c]/10 w-10 h-10 rounded-full items-center justify-center mb-2">
        {icon}
      </View>
      <Text className="text-sm font-medium text-gray-900">{label}</Text>
    </TouchableOpacity>
  );
}
