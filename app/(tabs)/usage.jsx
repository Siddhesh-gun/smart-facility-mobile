// import { Ionicons } from "@expo/vector-icons";
// import { usePathname, useRouter } from "expo-router";
// import { Droplet, TrendingUp } from "lucide-react-native";
// import { useState } from "react";

// import {
//   Dimensions,
//   FlatList,
//   Image,
//   ScrollView,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { BarChart, LineChart } from "react-native-chart-kit";
// import { SafeAreaView } from "react-native-safe-area-context";

// const { width } = Dimensions.get("window");

// const buildings = [
//   {
//     id: 1,
//     name: "Azizi Rivera",
//     location: "Dubai Creek Harbour",
//     image:
//       "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop",
//     unit: "Unit 103",
//     currentMonth: 245,
//     lastMonth: 218,
//     avgDailyUsage: 8.2,
//     chartData: {
//       labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
//       datasets: [{ data: [200, 225, 210, 180, 245, 250] }],
//     },
//     meterHistory: [
//       { date: "Jan 14, 2024", usage: "245 kWh", reading: "45,475" },
//       { date: "Dec 14, 2023", usage: "218 kWh", reading: "45,230" },
//       { date: "Nov 14, 2023", usage: "210 kWh", reading: "45,012" },
//       { date: "Oct 14, 2023", usage: "180 kWh", reading: "44,802" },
//     ],
//   },
//   {
//     id: 2,
//     name: "Azizi Aura",
//     location: "Al Furjan",
//     image:
//       "https://images.unsplash.com/photo-1487956382158-bb926046304a?w=800&auto=format&fit=crop",
//     unit: "Unit 205",
//     currentMonth: 320,
//     lastMonth: 285,
//     avgDailyUsage: 10.5,
//     chartData: {
//       labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
//       datasets: [{ data: [280, 295, 310, 270, 285, 320] }],
//     },
//     meterHistory: [
//       { date: "Jan 14, 2024", usage: "320 kWh", reading: "52,175" },
//       { date: "Dec 14, 2023", usage: "285 kWh", reading: "51,855" },
//       { date: "Nov 14, 2023", usage: "310 kWh", reading: "51,545" },
//       { date: "Oct 14, 2023", usage: "270 kWh", reading: "51,235" },
//     ],
//   },
//   {
//     id: 3,
//     name: "Azizi Iris",
//     location: "Dubai Studio City",
//     image:
//       "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&auto=format&fit=crop",
//     unit: "Unit 307",
//     currentMonth: 195,
//     lastMonth: 210,
//     avgDailyUsage: 6.4,
//     chartData: {
//       labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
//       datasets: [{ data: [185, 190, 205, 195, 210, 195] }],
//     },
//     meterHistory: [
//       { date: "Jan 14, 2024", usage: "195 kWh", reading: "38,475" },
//       { date: "Dec 14, 2023", usage: "210 kWh", reading: "38,280" },
//       { date: "Nov 14, 2023", usage: "205 kWh", reading: "38,070" },
//       { date: "Oct 14, 2023", usage: "195 kWh", reading: "37,865" },
//     ],
//   },
//   {
//     id: 4,
//     name: "Azizi Venice",
//     location: "Dubai South",
//     image:
//       "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&auto=format&fit=crop",
//     unit: "Unit 412",
//     currentMonth: 275,
//     lastMonth: 260,
//     avgDailyUsage: 9.1,
//     chartData: {
//       labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
//       datasets: [{ data: [240, 255, 245, 230, 260, 275] }],
//     },
//     meterHistory: [
//       { date: "Jan 14, 2024", usage: "275 kWh", reading: "41,875" },
//       { date: "Dec 14, 2023", usage: "260 kWh", reading: "41,600" },
//       { date: "Nov 14, 2023", usage: "245 kWh", reading: "41,340" },
//       { date: "Oct 14, 2023", usage: "230 kWh", reading: "41,095" },
//     ],
//   },
// ];

// export default function Usage() {
//   const router = useRouter();
//   const pathname = usePathname();

//   const userRole = "tenant"; // change to "owner" to test
//   const tenantBuildingId = 2;

//   const visibleBuildings =
//     userRole === "tenant"
//       ? buildings.filter((b) => b.id === tenantBuildingId)
//       : buildings;

//   const isSingleBuilding = visibleBuildings.length === 1;
//   const cardWidth = isSingleBuilding ? width - 48 : 280;

//   const [selectedBuilding, setSelectedBuilding] = useState(visibleBuildings[0]);
//   const [activeIndex, setActiveIndex] = useState(0);
//   const [chartType, setChartType] = useState("area");

//   const chartConfig = {
//     backgroundGradientFrom: "#ffffff",
//     backgroundGradientTo: "#ffffff",
//     decimalPlaces: 0,
//     color: () => "#2196F3",
//     labelColor: () => "#6b7280",
//     fillShadowGradient: "#2196F3",
//     fillShadowGradientOpacity: 0.6,
//     propsForBackgroundLines: {
//       strokeDasharray: "4",
//       stroke: "#e5e7eb",
//     },
//   };

//   const getPercentageChange = (current, previous) => {
//     if (previous === 0) return "0%";
//     const change = ((current - previous) / previous) * 100;
//     return change >= 0 ? `+${change.toFixed(0)}%` : `${change.toFixed(0)}%`;
//   };

//   const getAvgDaily = (monthlyUsage) => (monthlyUsage / 30).toFixed(1);

//   return (
//     <View className="flex-1 bg-[#0b4f6c]">
//       <SafeAreaView className="flex-1 bg-[#0b4f6c]">
//         <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
//           {/* Building Carousel */}
//           <View className="px-6 mt-6">
//             <Text className="text-lg font-semibold text-white mb-4">
//               Your Buildings
//             </Text>

//             <FlatList
//               data={visibleBuildings}
//               horizontal
//               scrollEnabled={!isSingleBuilding}
//               showsHorizontalScrollIndicator={false}
//               snapToInterval={isSingleBuilding ? undefined : cardWidth + 16}
//               decelerationRate={isSingleBuilding ? "normal" : "fast"}
//               keyExtractor={(item) => item.id.toString()}
//               onMomentumScrollEnd={
//                 isSingleBuilding
//                   ? undefined
//                   : (event) => {
//                       const index = Math.round(
//                         event.nativeEvent.contentOffset.x / (cardWidth + 16)
//                       );
//                       setActiveIndex(index);
//                       setSelectedBuilding(visibleBuildings[index]);
//                     }
//               }
//               renderItem={({ item }) => (
//                 <View className={isSingleBuilding ? "" : "mr-4"}>
//                   <View
//                     style={{ width: cardWidth }}
//                     className={`h-48 bg-white/10 rounded-2xl overflow-hidden border ${
//                       selectedBuilding.id === item.id
//                         ? "border-white"
//                         : "border-white/20"
//                     }`}
//                   >
//                     <Image
//                       source={{ uri: item.image }}
//                       className="w-full h-32"
//                       resizeMode="cover"
//                       style={{ opacity: 0.8 }}
//                     />
//                     <View className="p-4">
//                       <View className="flex-row justify-between items-start">
//                         <View>
//                           <Text className="text-white font-medium">
//                             {item.name}
//                           </Text>
//                           <Text className="text-white/70 text-sm mt-1">
//                             {item.location}
//                           </Text>
//                         </View>
//                         <View className="bg-white/20 px-2 py-1 rounded-full">
//                           <Text className="text-white text-xs font-medium">
//                             {item.unit}
//                           </Text>
//                         </View>
//                       </View>
//                     </View>
//                   </View>
//                 </View>
//               )}
//             />
//           </View>

//           {/* Selected Building Info */}
//           <View className="px-6 mt-4">
//             <View className="bg-white/10 rounded-xl p-4">
//               <View className="flex-row items-center justify-between">
//                 <View>
//                   <Text className="text-white font-medium text-lg">
//                     {selectedBuilding.name}
//                   </Text>
//                   <Text className="text-white/70 text-sm">
//                     {selectedBuilding.unit} • {selectedBuilding.location}
//                   </Text>
//                 </View>
//                 <View className="bg-green-500/20 px-3 py-1 rounded-full">
//                   <Text className="text-green-300 text-xs font-medium">
//                     Active
//                   </Text>
//                 </View>
//               </View>
//             </View>
//           </View>

//           {/* White Content Area */}
//           <View className="flex-1 bg-white rounded-t-[40px] mt-8 pt-10 pb-20">
//             <View className="px-6">
//               {/* Current Month & Last Month */}
//               <View className="flex-row mt-6 gap-4">
//                 <View className="flex-1 bg-[#f8f5f0] rounded-2xl p-5 shadow-sm border border-gray-100">
//                   <View className="w-10 h-10 bg-[#0b4f6c]/10 rounded-full items-center justify-center mb-3">
//                     <Droplet size={20} color="#0b4f6c" />
//                   </View>
//                   <Text className="text-gray-600 text-sm">Current Month</Text>
//                   <Text className="text-gray-900 text-2xl font-bold mt-1">
//                     {selectedBuilding.currentMonth} kWh
//                   </Text>
//                   <Text className="text-gray-700 text-sm mt-1">
//                     {getPercentageChange(
//                       selectedBuilding.currentMonth,
//                       selectedBuilding.lastMonth
//                     )}{" "}
//                     vs last month
//                   </Text>
//                 </View>

//                 <View className="flex-1 bg-[#f8f5f0] rounded-2xl p-5 shadow-sm border border-gray-100">
//                   <View className="w-10 h-10 bg-[#0b4f6c]/10 rounded-full items-center justify-center mb-3">
//                     <TrendingUp size={18} color="#0b4f6c" />
//                   </View>
//                   <Text className="text-gray-600 text-sm">Last Month</Text>
//                   <Text className="text-gray-900 text-2xl font-bold mt-1">
//                     {selectedBuilding.lastMonth} kWh
//                   </Text>
//                   <Text className="text-gray-700 text-sm mt-1">
//                     Avg. {getAvgDaily(selectedBuilding.lastMonth)} kWh/day
//                   </Text>
//                 </View>
//               </View>

//               {/* Chart */}
//               <View className="bg-white rounded-2xl p-4 mt-6 shadow-sm border border-gray-100">
//                 <View className="flex-row items-center justify-between mb-3">
//                   <View className="flex-row items-center">
//                     <Ionicons name="stats-chart" size={18} color="#2196F3" />
//                     <Text className="ml-2 font-semibold text-gray-900">
//                       Monthly Usage
//                     </Text>
//                   </View>

//                   <View className="flex-row bg-gray-100 rounded-lg p-1">
//                     <TouchableOpacity
//                       onPress={() => setChartType("area")}
//                       className={`px-4 py-1 rounded-lg ${
//                         chartType === "area"
//                           ? "bg-white border border-gray-200"
//                           : ""
//                       }`}
//                     >
//                       <Text
//                         className={`text-sm ${
//                           chartType === "area"
//                             ? "text-gray-900 font-medium"
//                             : "text-gray-500"
//                         }`}
//                       >
//                         Area
//                       </Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                       onPress={() => setChartType("bar")}
//                       className={`px-4 py-1 rounded-lg ${
//                         chartType === "bar"
//                           ? "bg-white border border-gray-200"
//                           : ""
//                       }`}
//                     >
//                       <Text
//                         className={`text-sm ${
//                           chartType === "bar"
//                             ? "text-gray-900 font-medium"
//                             : "text-gray-500"
//                         }`}
//                       >
//                         Bar
//                       </Text>
//                     </TouchableOpacity>
//                   </View>
//                 </View>

//                 {chartType === "area" ? (
//                   <LineChart
//                     data={selectedBuilding.chartData}
//                     width={width - 48}
//                     height={220}
//                     withDots={false}
//                     withInnerLines={false}
//                     chartConfig={chartConfig}
//                     bezier
//                     style={{ borderRadius: 16, marginTop: 10 }}
//                   />
//                 ) : (
//                   <BarChart
//                     data={selectedBuilding.chartData}
//                     width={width - 48}
//                     height={220}
//                     fromZero
//                     chartConfig={chartConfig}
//                     style={{ borderRadius: 16, marginTop: 10 }}
//                   />
//                 )}
//               </View>

//               {/* History */}
//               <View className="mt-8 mb-4">
//                 <View className="flex-row items-center mb-3">
//                   <Ionicons name="calendar-outline" size={18} color="#2196F3" />
//                   <Text className="ml-2 font-semibold text-gray-900">
//                     Meter Reading History
//                   </Text>
//                 </View>

//                 {selectedBuilding.meterHistory.map((item, index) => (
//                   <View
//                     key={index}
//                     className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4"
//                   >
//                     <View className="flex-row justify-between items-center">
//                       <View>
//                         <Text className="font-semibold text-gray-900">
//                           {item.date}
//                         </Text>
//                         <Text className="text-gray-500 text-sm mt-1">
//                           Usage: {item.usage}
//                         </Text>
//                       </View>

//                       <View className="items-end">
//                         <Text className="text-xl font-bold text-gray-900">
//                           {item.reading}
//                         </Text>
//                         <Text className="text-gray-500 text-xs">
//                           Meter Reading
//                         </Text>
//                       </View>
//                     </View>
//                   </View>
//                 ))}
//               </View>
//             </View>
//           </View>
//         </ScrollView>
//       </SafeAreaView>
//     </View>
//   );
// }

import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { Droplet, TrendingUp } from "lucide-react-native";
import { useState } from "react";

import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart, LineChart } from "react-native-chart-kit";
import { SafeAreaView } from "react-native-safe-area-context";
import { buildingImages } from "../../Components/images";

const { width } = Dimensions.get("window");

const buildings = [
  {
    id: 1,
    name: "Azizi Rivera",
    location: "Dubai Creek Harbour",
    image: buildingImages.dubai01,
    unit: "Unit 103",
    currentMonth: 245,
    lastMonth: 218,
    avgDailyUsage: 8.2,
    chartData: {
      labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
      datasets: [{ data: [200, 225, 210, 180, 245, 250] }],
    },
    meterHistory: [
      { date: "Jan 14, 2024", usage: "245 kWh", reading: "45,475" },
      { date: "Dec 14, 2023", usage: "218 kWh", reading: "45,230" },
      { date: "Nov 14, 2023", usage: "210 kWh", reading: "45,012" },
      { date: "Oct 14, 2023", usage: "180 kWh", reading: "44,802" },
    ],
  },
  {
    id: 2,
    name: "Azizi Aura",
    location: "Al Furjan",
    image: buildingImages.dubai02,
    unit: "Unit 205",
    currentMonth: 320,
    lastMonth: 285,
    avgDailyUsage: 10.5,
    chartData: {
      labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
      datasets: [{ data: [280, 295, 310, 270, 285, 320] }],
    },
    meterHistory: [
      { date: "Jan 14, 2024", usage: "320 kWh", reading: "52,175" },
      { date: "Dec 14, 2023", usage: "285 kWh", reading: "51,855" },
      { date: "Nov 14, 2023", usage: "310 kWh", reading: "51,545" },
      { date: "Oct 14, 2023", usage: "270 kWh", reading: "51,235" },
    ],
  },
  {
    id: 3,
    name: "Azizi Iris",
    location: "Dubai Studio City",
    image: buildingImages.dubai03,
    unit: "Unit 307",
    currentMonth: 195,
    lastMonth: 210,
    avgDailyUsage: 6.4,
    chartData: {
      labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
      datasets: [{ data: [185, 190, 205, 195, 210, 195] }],
    },
    meterHistory: [
      { date: "Jan 14, 2024", usage: "195 kWh", reading: "38,475" },
      { date: "Dec 14, 2023", usage: "210 kWh", reading: "38,280" },
      { date: "Nov 14, 2023", usage: "205 kWh", reading: "38,070" },
      { date: "Oct 14, 2023", usage: "195 kWh", reading: "37,865" },
    ],
  },

  {
    id: 4,
    name: "Azizi Venice",
    location: "Dubai South",
    image: buildingImages.dubai04,
    unit: "Unit 412",
    currentMonth: 275,
    lastMonth: 260,
    avgDailyUsage: 9.1,
    chartData: {
      labels: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
      datasets: [{ data: [240, 255, 245, 230, 260, 275] }],
    },
    meterHistory: [
      { date: "Jan 14, 2024", usage: "275 kWh", reading: "41,875" },
      { date: "Dec 14, 2023", usage: "260 kWh", reading: "41,600" },
      { date: "Nov 14, 2023", usage: "245 kWh", reading: "41,340" },
      { date: "Oct 14, 2023", usage: "230 kWh", reading: "41,095" },
    ],
  },
];

export default function Usage() {
  const router = useRouter();
  const pathname = usePathname();

  const userRole = "owner";
  const tenantBuildingId = 2;

  const visibleBuildings =
    userRole === "tenant"
      ? buildings.filter((b) => b.id === tenantBuildingId)
      : buildings;

  const isSingleBuilding = visibleBuildings.length === 1;
  const cardWidth = isSingleBuilding ? width - 48 : 280;

  const [selectedBuilding, setSelectedBuilding] = useState(visibleBuildings[0]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [chartType, setChartType] = useState("area");

  const chartConfig = {
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#ffffff",
    decimalPlaces: 0,
    color: () => "#2196F3",
    labelColor: () => "#6b7280",
    fillShadowGradient: "#2196F3",
    fillShadowGradientOpacity: 0.6,
    propsForBackgroundLines: {
      strokeDasharray: "4",
      stroke: "#e5e7eb",
    },
  };

  const getPercentageChange = (current, previous) => {
    if (previous === 0) return "0%";
    const change = ((current - previous) / previous) * 100;
    return change >= 0 ? `+${change.toFixed(0)}%` : `${change.toFixed(0)}%`;
  };

  const getAvgDaily = (monthlyUsage) => (monthlyUsage / 30).toFixed(1);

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
              data={visibleBuildings}
              horizontal
              scrollEnabled={!isSingleBuilding}
              showsHorizontalScrollIndicator={false}
              snapToInterval={isSingleBuilding ? undefined : cardWidth + 16}
              decelerationRate={isSingleBuilding ? "normal" : "fast"}
              keyExtractor={(item) => item.id.toString()}
              onMomentumScrollEnd={
                isSingleBuilding
                  ? undefined
                  : (event) => {
                      const index = Math.round(
                        event.nativeEvent.contentOffset.x / (cardWidth + 16),
                      );
                      setActiveIndex(index);
                      setSelectedBuilding(visibleBuildings[index]);
                    }
              }
              renderItem={({ item }) => (
                <View className={isSingleBuilding ? "" : "mr-4"}>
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
                          ? { uri: item.image } // remote image
                          : item.image // local image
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
                </View>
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
              {/* Current Month & Last Month */}
              <View className="flex-row mt-6 gap-4">
                <View className="flex-1 bg-[#f8f5f0] rounded-2xl p-5 shadow-sm border border-blue-200">
                  <View className="w-10 h-10 bg-[#0b4f6c]/10 rounded-full items-center justify-center mb-3">
                    <Droplet size={20} color="#0b4f6c" />
                  </View>
                  <Text className="text-gray-600 text-sm">Current Month</Text>
                  <Text className="text-gray-900 text-2xl font-bold mt-1">
                    {selectedBuilding.currentMonth} kWh
                  </Text>
                  <Text className="text-gray-700 text-sm mt-1">
                    {`${getPercentageChange(
                      selectedBuilding.currentMonth,
                      selectedBuilding.lastMonth,
                    )} vs last month`}
                  </Text>
                </View>

                <View className="flex-1 bg-[#f8f5f0] rounded-2xl p-5 shadow-sm border border-blue-200">
                  <View className="w-10 h-10 bg-[#0b4f6c]/10 rounded-full items-center justify-center mb-3">
                    <TrendingUp size={18} color="#0b4f6c" />
                  </View>
                  <Text className="text-gray-600 text-sm">Last Month</Text>
                  <Text className="text-gray-900 text-2xl font-bold mt-1">
                    {selectedBuilding.lastMonth} kWh
                  </Text>
                  <Text className="text-gray-700 text-sm mt-1">
                    Avg. {getAvgDaily(selectedBuilding.lastMonth)} kWh/day
                  </Text>
                </View>
              </View>

              {/* Chart */}
              <View className="bg-white rounded-2xl p-4 mt-6 shadow-sm border border-gray-100">
                <View className="flex-row items-center justify-between mb-3">
                  <View className="flex-row items-center">
                    <Ionicons name="stats-chart" size={18} color="#2196F3" />
                    <Text className="ml-2 font-semibold text-gray-900">
                      Monthly Usage
                    </Text>
                  </View>

                  <View className="flex-row bg-gray-100 rounded-lg p-1">
                    <TouchableOpacity
                      onPress={() => setChartType("area")}
                      className={`px-4 py-1 rounded-lg ${
                        chartType === "area"
                          ? "bg-white border border-gray-200"
                          : ""
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          chartType === "area"
                            ? "text-gray-900 font-medium"
                            : "text-gray-500"
                        }`}
                      >
                        Area
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => setChartType("bar")}
                      className={`px-4 py-1 rounded-lg ${
                        chartType === "bar"
                          ? "bg-white border border-gray-200"
                          : ""
                      }`}
                    >
                      <Text
                        className={`text-sm ${
                          chartType === "bar"
                            ? "text-gray-900 font-medium"
                            : "text-gray-500"
                        }`}
                      >
                        Bar
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {chartType === "area" ? (
                  <LineChart
                    data={selectedBuilding.chartData}
                    width={width - 48}
                    height={220}
                    withDots={false}
                    withInnerLines={false}
                    chartConfig={chartConfig}
                    bezier
                    style={{ borderRadius: 16, marginTop: 10 }}
                  />
                ) : (
                  <BarChart
                    data={selectedBuilding.chartData}
                    width={width - 48}
                    height={220}
                    fromZero
                    chartConfig={chartConfig}
                    style={{ borderRadius: 16, marginTop: 10 }}
                  />
                )}
              </View>

              {/* History */}
              <View className="mt-8 mb-4">
                <View className="flex-row items-center mb-3">
                  <Ionicons name="calendar-outline" size={18} color="#2196F3" />
                  <Text className="ml-2 font-semibold text-gray-900">
                    Meter Reading History
                  </Text>
                </View>

                {selectedBuilding.meterHistory.map((item, index) => (
                  <View
                    key={index}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4"
                  >
                    <View className="flex-row justify-between items-center">
                      <View>
                        <Text className="font-semibold text-gray-900">
                          {item.date}
                        </Text>
                        <Text className="text-gray-500 text-sm mt-1">
                          Usage: {item.usage}
                        </Text>
                      </View>

                      <View className="items-end">
                        <Text className="text-xl font-bold text-gray-900">
                          {item.reading}
                        </Text>
                        <Text className="text-gray-500 text-xs">
                          Meter Reading
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
