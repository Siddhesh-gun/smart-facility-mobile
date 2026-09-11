import { Tabs } from 'expo-router';
import { Bell, Home, LayoutGrid, User } from 'lucide-react-native';
import { Text, View } from 'react-native';

export default function TabsLayoutMain() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 24,
          left: 20,
          right: 20,
          elevation: 0,
          backgroundColor: '#020617', // Very dark background like the image
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: '#1e293b',
          height: 80,
          borderRadius: 40, // Fully rounded floating pill
          paddingHorizontal: 8,
          paddingTop: 0,
          paddingBottom: 0,
        },
        tabBarItemStyle: {
          padding: 0,
          marginTop: 16, // Increased margin to push the icons down and reduce bottom padding
          justifyContent: 'center',
          alignItems: 'center',
        },
        safeAreaInsets: { bottom: 0 }, // CRITICAL: Prevents iOS from pushing icons to the top
        tabBarShowLabel: false, // We'll render labels inside the icon component for the pill effect
        sceneStyle: {
          backgroundColor: '#020617',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, focused }) => (
            <View className={`items-center justify-center w-[85px] h-[54px] rounded-full ${focused ? 'bg-[#0a192f] border border-[#1e3a8a]' : ''}`}>
              <Home size={20} color={focused ? '#38bdf8' : '#94a3b8'} />
              <Text className={`text-[10px] mt-0.5 font-medium ${focused ? 'text-[#38bdf8]' : 'text-[#94a3b8]'}`}>Dashboard</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="solutions"
        options={{
          title: 'Solutions',
          tabBarIcon: ({ color, focused }) => (
            <View className={`items-center justify-center w-[85px] h-[54px] rounded-full ${focused ? 'bg-[#0a192f] border border-[#1e3a8a]' : ''}`}>
              <LayoutGrid size={20} color={focused ? '#38bdf8' : '#94a3b8'} />
              <Text className={`text-[10px] mt-0.5 font-medium ${focused ? 'text-[#38bdf8]' : 'text-[#94a3b8]'}`}>Solutions</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
          tabBarIcon: ({ color, focused }) => (
            <View className={`items-center justify-center w-[85px] h-[54px] rounded-full ${focused ? 'bg-[#0a192f] border border-[#1e3a8a]' : ''}`}>
              <Bell size={20} color={focused ? '#38bdf8' : '#94a3b8'} />
              <Text className={`text-[10px] mt-0.5 font-medium ${focused ? 'text-[#38bdf8]' : 'text-[#94a3b8]'}`}>Alerts</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <View className={`items-center justify-center w-[85px] h-[54px] rounded-full ${focused ? 'bg-[#0a192f] border border-[#1e3a8a]' : ''}`}>
              <User size={20} color={focused ? '#38bdf8' : '#94a3b8'} />
              <Text className={`text-[10px] mt-0.5 font-medium ${focused ? 'text-[#38bdf8]' : 'text-[#94a3b8]'}`}>Profile</Text>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
