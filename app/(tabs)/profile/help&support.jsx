import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router"; // Change this line

// Mock data generator
const generateMockTickets = () => {
  const categories = [
    "Technical Issue",
    "Billing Support",
    "Account Management",
    "Technical Support",
    "General Inquiry",
  ];
  const statuses = ["open", "in-progress", "resolved", "closed"];
  const priorities = ["high", "medium", "low"];
  const subjects = [
    "Cannot login to account",
    "Payment not processed",
    "Feature request: Dark mode",
    "Account verification needed",
    "API integration issue",
    "Billing dispute",
    "Password reset not working",
    "Slow performance on dashboard",
  ];

  const tickets = [];
  for (let i = 1; i <= 25; i++) {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - Math.floor(Math.random() * 30));

    const updatedAt = new Date(createdAt);
    updatedAt.setDate(updatedAt.getDate() + Math.floor(Math.random() * 7));

    tickets.push({
      id: i,
      ticketId: `TKT-${String(1000 + i).slice(-4)}`,
      subject: subjects[Math.floor(Math.random() * subjects.length)],
      description: `This is a detailed description for ticket ${i}.`,
      category: categories[Math.floor(Math.random() * categories.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      dateCreated: createdAt.toISOString(),
      lastUpdated: updatedAt.toISOString(),
      serialNo: i,
    });
  }
  return tickets;
};

// Alert Component
const Alert = ({ show, type, title, message, onClose }) => {
  if (!show) return null;
  const bgColor = type === "success" ? "bg-green-50" : "bg-red-50";
  const borderColor = type === "success" ? "border-green-500" : "border-red-500";
  const iconName = type === "success" ? "checkmark-circle" : "close-circle";
  const iconColor = type === "success" ? "#10b981" : "#ef4444";
  
  return (
    <View className={`absolute top-4 right-4 left-4 z-50 ${bgColor} border-l-4 ${borderColor} p-4 rounded-lg shadow-lg`}>
      <View className="flex-row items-start">
        <Ionicons name={iconName} size={20} color={iconColor} className="mr-3" />
        <View className="flex-1">
          <Text className={`font-semibold ${type === "success" ? "text-green-800" : "text-red-800"}`}>
            {title}
          </Text>
          <Text className={`text-sm mt-1 ${type === "success" ? "text-green-700" : "text-red-700"}`}>
            {message}
          </Text>
        </View>
        <TouchableOpacity onPress={onClose}>
          <Ionicons name="close" size={16} color="#6b7280" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

// Stats Card Component
const StatsCard = ({ iconName, iconColor, title, value }) => (
  <View className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 flex-1 mx-1">
    <View className="flex-row items-center justify-between">
      <View>
        <Text className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          {title}
        </Text>
        <Text className="text-2xl font-bold text-gray-900 dark:text-white">
          {value}
        </Text>
      </View>
      <View
        className="p-3 rounded-full"
        style={{ backgroundColor: `${iconColor}20` }}
      >
        <Ionicons name={iconName} size={24} color={iconColor} />
      </View>
    </View>
  </View>
);

// Button Component
const Button = ({
  children,
  variant = "primary",
  iconName,
  onPress,
  className = "",
}) => (
  <TouchableOpacity
    onPress={onPress}
    className={`flex-row items-center px-4 py-2 rounded-lg ${variant === "primary" ? "bg-blue-600" : "border border-gray-300 dark:border-gray-600"} ${className}`}
    activeOpacity={0.85}
  >
    {iconName && (
      <Ionicons
        name={iconName}
        size={18}
        color={variant === "primary" ? "white" : "#374151"}
        className="mr-2"
      />
    )}
    <Text
      className={
        variant === "primary"
          ? "text-white"
          : "text-gray-700 dark:text-gray-300"
      }
    >
      {children}
    </Text>
  </TouchableOpacity>
);

// Search Bar Component
const SearchBar = ({ placeholder, value, onChange }) => (
  <View className="relative flex-1">
    <Ionicons
      name="search"
      size={18}
      color="#9ca3af"
      className="absolute left-3 top-1/2 transform -translate-y-1/2 z-10"
    />
    <TextInput
      placeholder={placeholder}
      placeholderTextColor="#9ca3af"
      value={value}
      onChangeText={onChange}
      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
    />
  </View>
);

// Records Per Page Component
const RecordsPerPage = ({ value, onChange }) => (
  <View className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800">
    <TextInput
      value={String(value)}
      onChangeText={(text) => onChange(text === "All" ? "All" : Number(text))}
      keyboardType="numeric"
      className="text-gray-900 dark:text-white"
      placeholder="10"
      placeholderTextColor="#9ca3af"
    />
  </View>
);

// Three Dots Menu Component
const ThreeDotsMenu = ({ onView, customActions = [] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View className="relative">
      <TouchableOpacity onPress={() => setIsOpen(!isOpen)} className="p-1">
        <Ionicons name="ellipsis-horizontal" size={20} color="#6b7280" />
      </TouchableOpacity>

      {isOpen && (
        <>
          <TouchableOpacity
            className="absolute inset-0 z-10"
            onPress={() => setIsOpen(false)}
          />
          <View className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
            <TouchableOpacity
              onPress={() => {
                onView();
                setIsOpen(false);
              }}
              className="flex-row items-center px-4 py-2"
            >
              <Ionicons
                name="eye-outline"
                size={16}
                color="#374151"
                className="mr-2"
              />
              <Text className="text-gray-700 dark:text-gray-300">
                View Details
              </Text>
            </TouchableOpacity>
            {customActions.map((action, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => {
                  action.onClick();
                  setIsOpen(false);
                }}
                className="flex-row items-center px-4 py-2"
              >
                <Ionicons
                  name={action.iconName}
                  size={16}
                  color="#374151"
                  className="mr-2"
                />
                <Text className="text-gray-700 dark:text-gray-300">
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );
};

// Drawer Component
const Drawer = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <>
      <TouchableOpacity
        className="absolute inset-0 bg-black bg-opacity-50 z-50"
        onPress={onClose}
      />
      <View className="absolute right-0 top-0 h-full w-full max-w-4xl bg-white dark:bg-gray-900 shadow-xl z-50">
        <View className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex-row justify-between items-center">
          <Text className="text-xl font-semibold text-gray-900 dark:text-white">
            {title}
          </Text>
          <TouchableOpacity onPress={onClose} className="p-1">
            <Ionicons name="close" size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>
        <ScrollView className="p-6">{children}</ScrollView>
      </View>
    </>
  );
};

// Create Ticket Component
const CreateTicket = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    subject: "",
    category: "Technical Issue",
    priority: "medium",
    description: "",
  });

  const handleSubmit = () => {
    onSuccess(formData);
  };

  return (
    <View className="space-y-6">
      <View>
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Subject *
        </Text>
        <TextInput
          value={formData.subject}
          onChangeText={(text) => setFormData({ ...formData, subject: text })}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          placeholder="Enter ticket subject"
          placeholderTextColor="#9ca3af"
        />
      </View>

      <View className="flex-row gap-4">
        <View className="flex-1">
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Category
          </Text>
          <TextInput
            value={formData.category}
            onChangeText={(text) =>
              setFormData({ ...formData, category: text })
            }
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </View>

        <View className="flex-1">
          <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Priority
          </Text>
          <TextInput
            value={formData.priority}
            onChangeText={(text) =>
              setFormData({ ...formData, priority: text })
            }
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </View>
      </View>

      <View>
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Description *
        </Text>
        <TextInput
          value={formData.description}
          onChangeText={(text) =>
            setFormData({ ...formData, description: text })
          }
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          placeholder="Describe your issue..."
          placeholderTextColor="#9ca3af"
        />
      </View>

      <View className="flex-row gap-3">
        <Button variant="outline" onPress={onClose}>
          Cancel
        </Button>
        <Button onPress={handleSubmit}>Submit Ticket</Button>
      </View>
    </View>
  );
};

// View Ticket Component
const ViewTicket = ({ ticket, onClose }) => {
  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      open: { color: "#3b82f6", bg: "#eff6ff", text: "Open" },
      "in-progress": { color: "#ca8a04", bg: "#fefce8", text: "In Progress" },
      resolved: { color: "#10b981", bg: "#ecfdf5", text: "Resolved" },
      closed: { color: "#6b7280", bg: "#f3f4f6", text: "Closed" },
    };
    const statusConfig = config[status] || config.open;
    return (
      <View
        className="px-2.5 py-1 rounded-full"
        style={{ backgroundColor: statusConfig.bg }}
      >
        <Text
          style={{ color: statusConfig.color }}
          className="text-xs font-medium"
        >
          {statusConfig.text}
        </Text>
      </View>
    );
  };

  const getPriorityBadge = (priority) => {
    const config = {
      high: { color: "#ef4444", bg: "#fef2f2", text: "High" },
      medium: { color: "#ca8a04", bg: "#fefce8", text: "Medium" },
      low: { color: "#10b981", bg: "#ecfdf5", text: "Low" },
    };
    const priorityConfig = config[priority] || config.medium;
    return (
      <View
        className="px-2.5 py-1 rounded-full"
        style={{ backgroundColor: priorityConfig.bg }}
      >
        <Text
          style={{ color: priorityConfig.color }}
          className="text-xs font-medium"
        >
          {priorityConfig.text}
        </Text>
      </View>
    );
  };

  return (
    <ScrollView className="flex-1">
      <View className="space-y-4">
        <View className="flex-row justify-between items-start">
          <View>
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              Ticket ID
            </Text>
            <Text className="text-lg font-semibold text-gray-900 dark:text-white">
              {ticket.ticketId}
            </Text>
          </View>
          {getStatusBadge(ticket.status)}
        </View>

        <View>
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            Subject
          </Text>
          <Text className="text-gray-900 dark:text-white">
            {ticket.subject}
          </Text>
        </View>

        <View>
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            Description
          </Text>
          <Text className="text-gray-900 dark:text-white">
            {ticket.description}
          </Text>
        </View>

        <View className="flex-row gap-4">
          <View className="flex-1">
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              Category
            </Text>
            <Text className="text-gray-900 dark:text-white">
              {ticket.category}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-sm text-gray-500 dark:text-gray-400">
              Priority
            </Text>
            {getPriorityBadge(ticket.priority)}
          </View>
        </View>

        <View>
          <Text className="text-sm text-gray-500 dark:text-gray-400">
            Created
          </Text>
          <Text className="text-gray-900 dark:text-white">
            {formatDate(ticket.dateCreated)}
          </Text>
        </View>

        <View className="flex-row gap-3 mt-4">
          <Button variant="outline" onPress={onClose}>
            Close
          </Button>
          <Button onPress={() => {}}>Respond</Button>
        </View>
      </View>
    </ScrollView>
  );
};

// Main Component
export default function SupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({
    show: false,
    type: "success",
    title: "",
    message: "",
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState("tickets");
  const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);
  const [isViewTicketOpen, setIsViewTicketOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    highPriority: 0,
  });

  // Navigate to Live Chat page using Expo Router
  const handleStartChat = () => {
    router.push("/profile/LiveChat");
  };

  // Calculate stats from tickets
  const calculateStats = (ticketsData) => {
    setStats({
      total: ticketsData.length,
      open: ticketsData.filter((t) => t.status === "open").length,
      inProgress: ticketsData.filter((t) => t.status === "in-progress").length,
      resolved: ticketsData.filter((t) => t.status === "resolved").length,
      highPriority: ticketsData.filter((t) => t.priority === "high").length,
    });
  };

  // Load mock data
  useEffect(() => {
    setTimeout(() => {
      const mockData = generateMockTickets();
      setTickets(mockData);
      calculateStats(mockData);
      setLoading(false);
    }, 500);
  }, []);

  // Filter tickets
  const filteredTickets = tickets.filter((ticket) => {
    if (statusFilter !== "all" && ticket.status !== statusFilter) return false;
    if (priorityFilter !== "all" && ticket.priority !== priorityFilter)
      return false;
    if (categoryFilter !== "all" && ticket.category !== categoryFilter)
      return false;
    if (search) {
      const searchLower = search.toLowerCase();
      return (
        ticket.ticketId.toLowerCase().includes(searchLower) ||
        ticket.subject.toLowerCase().includes(searchLower)
      );
    }
    return true;
  });

  // Pagination
  const paginatedData =
    perPage === "All"
      ? filteredTickets
      : filteredTickets.slice(
          (currentPage - 1) * perPage,
          currentPage * perPage
        );

  const totalPages =
    perPage === "All" ? 1 : Math.ceil(filteredTickets.length / perPage);

  const getStatusBadge = (status) => {
    const config = {
      open: { color: "#3b82f6", bg: "#eff6ff", text: "Open" },
      "in-progress": { color: "#ca8a04", bg: "#fefce8", text: "In Progress" },
      resolved: { color: "#10b981", bg: "#ecfdf5", text: "Resolved" },
      closed: { color: "#6b7280", bg: "#f3f4f6", text: "Closed" },
    };
    const statusConfig = config[status] || config.open;
    return (
      <View
        className="px-2.5 py-1 rounded-full"
        style={{ backgroundColor: statusConfig.bg }}
      >
        <Text
          style={{ color: statusConfig.color }}
          className="text-xs font-medium"
        >
          {statusConfig.text}
        </Text>
      </View>
    );
  };

  const getPriorityBadge = (priority) => {
    const config = {
      high: { color: "#ef4444", bg: "#fef2f2", text: "High" },
      medium: { color: "#ca8a04", bg: "#fefce8", text: "Medium" },
      low: { color: "#10b981", bg: "#ecfdf5", text: "Low" },
    };
    const priorityConfig = config[priority] || config.medium;
    return (
      <View
        className="px-2.5 py-1 rounded-full"
        style={{ backgroundColor: priorityConfig.bg }}
      >
        <Text
          style={{ color: priorityConfig.color }}
          className="text-xs font-medium"
        >
          {priorityConfig.text}
        </Text>
      </View>
    );
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setIsViewTicketOpen(true);
  };

  const handleTicketCreated = (newTicket) => {
    const newTicketData = {
      id: tickets.length + 1,
      ticketId: `TKT-${String(1000 + tickets.length + 1).slice(-4)}`,
      subject: newTicket.subject,
      description: newTicket.description,
      category: newTicket.category,
      status: "open",
      priority: newTicket.priority,
      dateCreated: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
      serialNo: tickets.length + 1,
    };

    const updatedTickets = [newTicketData, ...tickets];
    setTickets(updatedTickets);
    calculateStats(updatedTickets);
    setIsCreateTicketOpen(false);
    setAlert({
      show: true,
      type: "success",
      title: "Success",
      message: "Ticket created successfully",
    });
    setTimeout(() => setAlert({ ...alert, show: false }), 3000);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <Alert
        show={alert.show}
        type={alert.type}
        title={alert.title}
        message={alert.message}
        onClose={() => setAlert({ ...alert, show: false })}
      />

      {/* Header */}
      <View className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-6 py-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Ionicons name="chevron-back" size={24} color="#374151" />
            </TouchableOpacity>
            <View>
              <Text className="text-2xl font-bold text-gray-900 dark:text-white">
                Support Tickets
              </Text>
              <Text className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Create and track support tickets
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-4">
            {/* Tabs */}
            <View className="flex-row gap-2 border border-gray-200 dark:border-gray-700 rounded-lg p-1">
              <TouchableOpacity
                onPress={() => setActiveTab("tickets")}
                className={`px-4 py-2 rounded-md ${activeTab === "tickets" ? "bg-blue-600" : ""}`}
              >
                <Text
                  className={
                    activeTab === "tickets"
                      ? "text-white"
                      : "text-gray-700 dark:text-gray-300"
                  }
                >
                  Tickets
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab("chat")}
                className={`px-4 py-2 rounded-md ${activeTab === "chat" ? "bg-blue-600" : ""}`}
              >
                <Text
                  className={
                    activeTab === "chat"
                      ? "text-white"
                      : "text-gray-700 dark:text-gray-300"
                  }
                >
                  Live Chat
                </Text>
              </TouchableOpacity>
            </View>

            {/* Search and Filters */}
            <View className="flex-row items-center gap-3 flex-1">
              <RecordsPerPage value={perPage} onChange={setPerPage} />
              <SearchBar
                placeholder="Search tickets..."
                value={search}
                onChange={setSearch}
              />
              <Button
                variant="outline"
                iconName="filter"
                onPress={() => setShowFilters(!showFilters)}
              >
                Filters
              </Button>
            </View>

            {/* Action Button */}
            {activeTab === "tickets" && (
              <Button
                iconName="add"
                onPress={() => setIsCreateTicketOpen(true)}
              >
                New Ticket
              </Button>
            )}
            {activeTab === "chat" && (
              <Button iconName="chatbubble" onPress={handleStartChat}>
                Start Chat
              </Button>
            )}
          </View>
        </View>
      </View>

      <ScrollView className="flex-1">
        {/* Stats Cards */}
        {activeTab === "tickets" && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="flex-row gap-4 px-6 pt-6"
          >
            <StatsCard
              iconName="ticket"
              iconColor="#3b82f6"
              title="Total Tickets"
              value={stats.total}
            />
            <StatsCard
              iconName="alert-circle"
              iconColor="#2563eb"
              title="Open"
              value={stats.open}
            />
            <StatsCard
              iconName="time"
              iconColor="#ca8a04"
              title="In Progress"
              value={stats.inProgress}
            />
            <StatsCard
              iconName="checkmark-circle"
              iconColor="#16a34a"
              title="Resolved"
              value={stats.resolved}
            />
            <StatsCard
              iconName="alert-circle"
              iconColor="#dc2626"
              title="High Priority"
              value={stats.highPriority}
            />
          </ScrollView>
        )}

        {/* Filters Section */}
        {showFilters && activeTab === "tickets" && (
          <View className="mx-6 mt-4 p-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <View className="flex-row gap-4">
              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </Text>
                <TextInput
                  value={statusFilter}
                  onChangeText={setStatusFilter}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  placeholder="all"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Priority
                </Text>
                <TextInput
                  value={priorityFilter}
                  onChangeText={setPriorityFilter}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  placeholder="all"
                  placeholderTextColor="#9ca3af"
                />
              </View>

              <View className="flex-1">
                <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Category
                </Text>
                <TextInput
                  value={categoryFilter}
                  onChangeText={setCategoryFilter}
                  className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                  placeholder="all"
                  placeholderTextColor="#9ca3af"
                />
              </View>
            </View>
          </View>
        )}

        {/* Tickets List */}
        {activeTab === "tickets" && (
          <View className="px-6 pt-6">
            {loading ? (
              <View className="items-center justify-center py-12">
                <ActivityIndicator size="large" color="#3b82f6" />
                <Text className="ml-2 text-gray-600 dark:text-gray-400 mt-2">
                  Loading tickets...
                </Text>
              </View>
            ) : (
              <>
                {paginatedData.map((ticket) => (
                  <TouchableOpacity
                    key={ticket.id}
                    onPress={() => handleViewTicket(ticket)}
                    className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-4 mb-3"
                  >
                    <View className="flex-row justify-between items-start mb-2">
                      <View>
                        <Text className="text-sm font-medium text-blue-600 dark:text-blue-400">
                          {ticket.ticketId}
                        </Text>
                        <Text className="text-base font-semibold text-gray-900 dark:text-white mt-1">
                          {ticket.subject}
                        </Text>
                      </View>
                      <ThreeDotsMenu onView={() => handleViewTicket(ticket)} />
                    </View>

                    <Text
                      className="text-sm text-gray-600 dark:text-gray-400 mt-1"
                      numberOfLines={2}
                    >
                      {ticket.description}
                    </Text>

                    <View className="flex-row justify-between items-center mt-3">
                      <View className="flex-row gap-2">
                        {getStatusBadge(ticket.status)}
                        {getPriorityBadge(ticket.priority)}
                      </View>
                      <Text className="text-xs text-gray-500 dark:text-gray-500">
                        {formatDate(ticket.dateCreated)}
                      </Text>
                    </View>

                    <Text className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                      Category: {ticket.category}
                    </Text>
                  </TouchableOpacity>
                ))}

                {/* Pagination */}
                {totalPages > 1 && (
                  <View className="flex-row justify-between items-center mt-6 pt-4 border-t border-gray-200 dark:border-gray-800 mb-6">
                    <Text className="text-sm text-gray-600 dark:text-gray-400">
                      Page {currentPage} of {totalPages}
                    </Text>
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        disabled={currentPage === 1}
                        className={`px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 ${currentPage === 1 ? "opacity-50" : ""}`}
                      >
                        <Text className="text-gray-700 dark:text-gray-300">
                          Previous
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        disabled={currentPage === totalPages}
                        className={`px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 ${currentPage === totalPages ? "opacity-50" : ""}`}
                      >
                        <Text className="text-gray-700 dark:text-gray-300">
                          Next
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        )}

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <View className="flex-1 items-center justify-center px-6 pt-6">
            <View className="max-w-md w-full">
              <View className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 p-8 items-center">
                <Ionicons
                  name="chatbubbles"
                  size={64}
                  color="#9ca3af"
                  className="mb-4"
                />
                <Text className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  Start a New Chat
                </Text>
                <Text className="text-gray-600 dark:text-gray-400 text-center mb-6">
                  Click the button below to start a live chat with our support
                  team
                </Text>
                <Button iconName="chatbubble" onPress={handleStartChat}>
                  Start Chat
                </Button>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Drawers */}
      {isCreateTicketOpen && (
        <Drawer
          isOpen={isCreateTicketOpen}
          onClose={() => setIsCreateTicketOpen(false)}
          title="Create New Support Ticket"
        >
          <CreateTicket
            onClose={() => setIsCreateTicketOpen(false)}
            onSuccess={handleTicketCreated}
          />
        </Drawer>
      )}

      {isViewTicketOpen && selectedTicket && (
        <Drawer
          isOpen={isViewTicketOpen}
          onClose={() => setIsViewTicketOpen(false)}
          title="Ticket Details"
        >
          <ViewTicket
            ticket={selectedTicket}
            onClose={() => setIsViewTicketOpen(false)}
          />
        </Drawer>
      )}
    </SafeAreaView>
  );
}