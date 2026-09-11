export const systems = [
  {
    id: "vms",
    name: "VMS",
    iconName: "UserCheck",
    color: "#3b82f6", // blue-500
    latestMessage: "Visitor John Doe arrived at Gate 1.",
    unreadCount: 2,
    timestamp: "10:42 AM",
  },
  {
    id: "tms",
    name: "TMS",
    iconName: "Truck",
    color: "#10b981", // emerald-500
    latestMessage: "Delivery #8489 requires approval.",
    unreadCount: 1,
    timestamp: "09:15 AM",
  },
  {
    id: "attendance-ai",
    name: "Attendance AI",
    iconName: "Fingerprint",
    color: "#8b5cf6", // violet-500
    latestMessage: "Attendance Marked: Sarah Smith.",
    unreadCount: 0,
    timestamp: "09:00 AM",
  },
  {
    id: "camera-ai",
    name: "Camera AI",
    iconName: "Camera",
    color: "#ef4444", // red-500
    latestMessage: "Unauthorized access detected in Sector G.",
    unreadCount: 5,
    timestamp: "08:30 AM",
  },
  {
    id: "procurement",
    name: "Procurement",
    iconName: "ShoppingCart",
    color: "#f59e0b", // amber-500
    latestMessage: "PO #9012 approved by Manager.",
    unreadCount: 0,
    timestamp: "Yesterday",
  },
  {
    id: "warehouse",
    name: "Warehouse",
    iconName: "Package",
    color: "#06b6d4", // cyan-500
    latestMessage: "Stock level critical for Item A-402.",
    unreadCount: 3,
    timestamp: "Yesterday",
  },
  {
    id: "erp",
    name: "ERP",
    iconName: "Database",
    color: "#6366f1", // indigo-500
    latestMessage: "Monthly financial report generated.",
    unreadCount: 0,
    timestamp: "Monday",
  },
  {
    id: "logistics",
    name: "Logistics",
    iconName: "Map",
    color: "#ec4899", // pink-500
    latestMessage: "Fleet route optimization completed.",
    unreadCount: 0,
    timestamp: "Sunday",
  },
];

export const messages = {
  vms: [
    {
      id: "m1",
      type: "informational",
      title: "Visitor Arrived",
      body: "Visitor John Doe arrived at Gate 1 for a meeting with HR.",
      timestamp: "10:42 AM",
      status: "success",
    },
    {
      id: "m2",
      type: "approval",
      title: "Visitor Access Request",
      body: "Jane Smith is requesting entry to the server room.",
      timestamp: "10:30 AM",
    },
  ],
  tms: [
    {
      id: "m1",
      type: "approval",
      title: "Delivery Approval",
      body: "Delivery #8489 from Logistics Partner requires signature.",
      timestamp: "09:15 AM",
    },
  ],
  "attendance-ai": [
    {
      id: "m1",
      type: "informational",
      title: "Attendance Marked",
      body: "Attendance marked successfully for Sarah Smith. Shift: Morning.",
      timestamp: "09:00 AM",
      status: "success",
    },
    {
      id: "m2",
      type: "informational",
      title: "Attendance Marked",
      body: "Attendance marked successfully for Michael Johnson. Shift: Morning.",
      timestamp: "08:58 AM",
      status: "success",
    },
  ],
  "camera-ai": [
    {
      id: "m1",
      type: "camera",
      title: "Security Alert",
      body: "Unauthorized access detected.",
      imageUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&q=80&w=600",
      confidence: "98%",
      location: "Sector G - Back Entrance",
      timestamp: "08:30 AM",
    },
  ],
};
