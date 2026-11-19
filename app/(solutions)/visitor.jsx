import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  Activity,
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Clock,
  FileText,
  Hash,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Tag,
  Trash2,
  Upload,
  User,
  UserCheck,
  UserPlus,
  X,
  XCircle
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { API_URLS } from '../../utils/config';

// Helper function to format ISO date strings from server
const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${String(date.getDate()).padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
};

const formatTime = (dateString) => {
  if (!dateString) return "Just now";
  if (dateString.includes("AM") || dateString.includes("PM")) return dateString;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  let hours = date.getHours();
  let minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  minutes = minutes < 10 ? '0' + minutes : minutes;
  return hours + ':' + minutes + ' ' + ampm;
};

// Helper to construct real photo URL from server response
const getRealPhotoUrl = (photoPath) => {
  if (!photoPath) return null;
  if (typeof photoPath !== 'string') return null;
  
  let cleaned = photoPath.trim();
  // Replace internal local IP (192.168.x.x or localhost) with the configured API_URLS.VISITOR host
  if (cleaned.includes('192.168.') || cleaned.includes('localhost') || cleaned.includes('127.0.0.1')) {
    cleaned = cleaned.replace(/http:\/\/(192\.168\.\d+\.\d+|localhost|127\.0\.0\.1):\d+/, API_URLS.VISITOR);
  }

  if (cleaned.startsWith('http://') || cleaned.startsWith('https://')) {
    return cleaned;
  }
  if (cleaned.startsWith('/')) {
    return `${API_URLS.VISITOR}${cleaned}`;
  }
  return `${API_URLS.VISITOR}/uploads/${cleaned}`;
};

export default function VisitorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState(params?.tab || 'requests'); // Default to 'requests' so user sees pending requests
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Real Server State (All Records, Checked In, Checked Out, Pending)
  const [stats, setStats] = useState({ allRecords: 6, checkedIn: 0, checkedOut: 6, pending: 1 });
  const [serverVisitors, setServerVisitors] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const [imageErrors, setImageErrors] = useState({});

  // Pre-Registration States
  const [preRegistrations, setPreRegistrations] = useState([]);
  const [preRegLoading, setPreRegLoading] = useState(false);
  const [preRegSubTab, setPreRegSubTab] = useState('scheduled'); // 'scheduled' | 'generated'
  const [preRegSearchQuery, setPreRegSearchQuery] = useState('');
  const [isCreatePreRegModalVisible, setIsCreatePreRegModalVisible] = useState(false);
  const [hostsList, setHostsList] = useState([]);
  const [generatingPreRegId, setGeneratingPreRegId] = useState(null);

  // New Pre-Registration Form States
  const [newVisitorName, setNewVisitorName] = useState('');
  const [newMobileNumber, setNewMobileNumber] = useState('');
  const [newPurpose, setNewPurpose] = useState('');
  const [newPersonToMeet, setNewPersonToMeet] = useState('');
  const [showPurposeDropdown, setShowPurposeDropdown] = useState(false);
  const [showHostDropdown, setShowHostDropdown] = useState(false);

  const getTodayDMY = () => {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  };
  const [newDateOfVisit, setNewDateOfVisit] = useState(getTodayDMY());
  const [submittingPreReg, setSubmittingPreReg] = useState(false);

  // Create Visitor Pass Modal States (triggered from "Generate Pass")
  const [isCreatePassModalVisible, setIsCreatePassModalVisible] = useState(false);
  const [passTargetItem, setPassTargetItem] = useState(null);
  const [passVisitorName, setPassVisitorName] = useState('');
  const [passCompanyName, setPassCompanyName] = useState('');
  const [passMobileNumber, setPassMobileNumber] = useState('');
  const [passPersonToMeet, setPassPersonToMeet] = useState('');
  const [passPersonToMeetId, setPassPersonToMeetId] = useState('');
  const [passPurpose, setPassPurpose] = useState('');
  const [passDateOfVisit, setPassDateOfVisit] = useState('');
  const [passDocNumber, setPassDocNumber] = useState('');
  const [passDocType, setPassDocType] = useState('Aadhaar Card');
  const [passPhotoUri, setPassPhotoUri] = useState(null);
  const [issuingPass, setIssuingPass] = useState(false);
  const [showPassPurposeDropdown, setShowPassPurposeDropdown] = useState(false);
  const [showPassHostDropdown, setShowPassHostDropdown] = useState(false);
  const [showPassDocTypeDropdown, setShowPassDocTypeDropdown] = useState(false);
  const [passModalActiveTab, setPassModalActiveTab] = useState('photo'); // 'photo' | 'doc'

  // Derived Pre-Registration lists (safe array guarantees)
  const preRegList = Array.isArray(preRegistrations) ? preRegistrations : [];
  const scheduledList = preRegList.filter(r => (r.status || '').toLowerCase() === 'scheduled');
  const generatedList = preRegList.filter(r => (r.status || '').toLowerCase() === 'generated');
  const currentList = preRegSubTab === 'scheduled' ? scheduledList : generatedList;
  const filteredPreRegList = currentList.filter(r => {
    if (!preRegSearchQuery.trim()) return true;
    const q = preRegSearchQuery.toLowerCase();
    return (
      (r.visitor_name || '').toLowerCase().includes(q) ||
      (r.mobile_number || '').includes(q) ||
      (r.purpose_of_visit || '').toLowerCase().includes(q) ||
      (r.person_to_meet || '').toLowerCase().includes(q)
    );
  });

  // Handle centralized notification navigation: auto-select tab and open target record
  useEffect(() => {
    if (params?.tab) {
      setActiveTab(params.tab);
    }
  }, [params?.tab]);

  useEffect(() => {
    if (params?.visitorId && serverVisitors.length > 0) {
      const vid = String(params.visitorId);
      const found = serverVisitors.find(v => String(v.id) === vid || String(v.passId) === vid || String(v.barcode) === vid);
      if (found) {
        setSelectedRecord(found);
        setModalVisible(true);
      }
    }
  }, [params?.visitorId, serverVisitors]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Fetch Pre-Registrations from real server API
  const fetchPreRegistrations = async (isSilent = false) => {
    if (!isSilent) setPreRegLoading(true);
    try {
      const res = await fetch(`${API_URLS.VISITOR}/api/pre-registrations`);
      if (res.ok) {
        const json = await res.json();
        const records = json.data?.records || json.data || (Array.isArray(json) ? json : []);
        setPreRegistrations(Array.isArray(records) ? records : []);
      }
      if (hostsList.length === 0) {
        const hRes = await fetch(`${API_URLS.VISITOR}/api/visitors/hosts`);
        if (hRes.ok) {
          const hJson = await hRes.json();
          if (Array.isArray(hJson.data)) {
            setHostsList(hJson.data);
          }
        }
      }
    } catch (e) {
      console.log('Error fetching pre-registrations:', e?.message);
    } finally {
      setPreRegLoading(false);
    }
  };

  const handleCreatePreRegistration = async () => {
    const cleanName = (newVisitorName || '').trim();
    if (!cleanName) {
      return Alert.alert('Required Field', 'Please enter the visitor name.');
    }
    // Validation: Only alphabetic characters and spaces allowed (no numbers or special characters)
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(cleanName) || cleanName.length < 2) {
      return Alert.alert(
        'Invalid Visitor Name',
        'Visitor name must contain only letters and spaces. Numbers and special characters are not allowed.'
      );
    }
    if (!newMobileNumber.trim() || newMobileNumber.trim().length < 10) {
      return Alert.alert('Required Field', 'Please enter a valid 10-digit mobile number.');
    }
    if (!newPurpose.trim()) {
      return Alert.alert('Required Field', 'Please select the purpose of visit.');
    }
    if (!newPersonToMeet.trim()) {
      return Alert.alert('Required Field', 'Please select or enter the employee to meet.');
    }

    let dateToSend = newDateOfVisit;
    if (newDateOfVisit && newDateOfVisit.includes('-')) {
      const parts = newDateOfVisit.split('-');
      if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
        // Convert DD-MM-YYYY to YYYY-MM-DD
        dateToSend = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }

    setSubmittingPreReg(true);
    try {
      const res = await fetch(`${API_URLS.VISITOR}/api/pre-registrations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visitor_name: cleanName,
          mobile_number: newMobileNumber.trim(),
          purpose_of_visit: newPurpose.trim(),
          person_to_meet: newPersonToMeet.trim(),
          date_of_visit: dateToSend || new Date().toISOString().split('T')[0]
        })
      });

      if (res.ok) {
        showToast(`✅ Pre-registration for ${cleanName} created!`, 'success');
        setNewVisitorName('');
        setNewMobileNumber('');
        setNewPersonToMeet('');
        setNewPurpose('');
        setShowPurposeDropdown(false);
        setShowHostDropdown(false);
        setIsCreatePreRegModalVisible(false);
        fetchPreRegistrations(true);
      } else {
        const errJson = await res.json();
        Alert.alert('Error', errJson.message || 'Failed to create pre-registration.');
      }
    } catch (e) {
      console.log('Error creating pre-registration:', e);
      Alert.alert('Error', 'Network error creating pre-registration.');
    } finally {
      setSubmittingPreReg(false);
    }
  };

  const openCreatePassModal = (item) => {
    setIssuingPass(false);
    setPassTargetItem(item);
    setPassVisitorName(item.visitor_name || '');
    setPassCompanyName(item.company_name || 'Rajyug');
    setPassMobileNumber(item.mobile_number || item.mobile || item.mobile_no || '');
    setPassPersonToMeet(item.person_to_meet || '');

    // Match host
    const normalizedTarget = (item.person_to_meet || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const foundHost = hostsList.find(h =>
      (h.full_name || h.name || '').toLowerCase().replace(/\s+/g, ' ').trim() === normalizedTarget
    );
    setPassPersonToMeetId(foundHost ? foundHost.employee_id : (hostsList[0]?.employee_id || '6'));

    setPassPurpose(item.purpose_of_visit || 'Meeting');

    // Format date for display (DD-MM-YYYY)
    let dmy = getTodayDMY();
    if (item.date_of_visit) {
      const dt = new Date(item.date_of_visit);
      if (!isNaN(dt.getTime())) {
        const d = String(dt.getDate()).padStart(2, '0');
        const m = String(dt.getMonth() + 1).padStart(2, '0');
        const y = dt.getFullYear();
        dmy = `${d}-${m}-${y}`;
      }
    }
    setPassDateOfVisit(dmy);
    setPassDocNumber('');
    setPassDocType('Aadhaar Card');
    setPassPhotoUri(null);
    setShowPassPurposeDropdown(false);
    setShowPassHostDropdown(false);
    setShowPassDocTypeDropdown(false);
    setPassModalActiveTab('photo');
    setIsCreatePassModalVisible(true);

    // Auto-fill existing visitor data if found (matches Web PreRegistrationList.jsx handleGeneratePass)
    const mobileToSearch = (item.mobile_number || item.mobile || item.mobile_no || '').replace(/\D/g, '');
    if (mobileToSearch && item.visitor_name) {
      fetch(`${API_URLS.VISITOR}/api/visitors/find-by-name-mobile`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: item.visitor_name,
          mobile: mobileToSearch
        })
      })
      .then(r => r.json())
      .then(res => {
        if (res && res.success && res.found && res.data) {
          if (res.data.document_number) setPassDocNumber(res.data.document_number);
          if (res.data.document_type) setPassDocType(res.data.document_type);
          if (res.data.company_name) setPassCompanyName(res.data.company_name);
          if (res.data.profile_photo) {
            const url = getRealPhotoUrl(res.data.profile_photo);
            if (url) setPassPhotoUri(url);
          }
          showToast('Found previous records: Details auto-filled!', 'info');
        }
      })
      .catch(() => {});
    }
  };

  const handleTakePassPhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Needed', 'Camera permission is required to capture visitor photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.5,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedUri = result.assets[0].uri;
        setPassPhotoUri(pickedUri);
        showToast('Photo captured successfully!', 'success');
      }
    } catch (e) {
      console.log('Error launching camera:', e);
      Alert.alert('Camera Error', 'Could not access camera on this device.');
    }
  };

  const handlePickPassPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.5,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const pickedUri = result.assets[0].uri;
        setPassPhotoUri(pickedUri);
        showToast('Photo selected successfully!', 'success');
      }
    } catch (e) {
      console.log('Error opening gallery:', e);
      Alert.alert('Gallery Error', 'Could not open image gallery.');
    }
  };

  const handleSaveAndIssuePass = async () => {
    const cleanPassName = (passVisitorName || '').trim();
    if (!cleanPassName) {
      return Alert.alert('Required Field', 'Please enter visitor name.');
    }
    const nameRegex = /^[a-zA-Z\s]+$/;
    if (!nameRegex.test(cleanPassName) || cleanPassName.length < 2) {
      return Alert.alert(
        'Invalid Visitor Name',
        'Visitor name must contain only letters and spaces. Numbers and special characters are not allowed.'
      );
    }
    const cleanMobile = (passMobileNumber || '').replace(/\D/g, '');
    if (!cleanMobile || cleanMobile.length < 10) {
      return Alert.alert('Required Field', 'Please enter a valid 10-digit mobile number.');
    }
    if (!passPersonToMeet || !passPersonToMeet.trim()) {
      return Alert.alert('Required Field', 'Please select person to meet.');
    }

    if (!passPhotoUri) {
      return Alert.alert(
        'Photo Required',
        'Visitor photo is mandatory for pass creation. Please click "Take Photo" or "Upload Photo" above to attach a photo.'
      );
    }

    setIssuingPass(true);
    showToast('Issuing pass, please wait...', 'info');

    // Failsafe timer: unlock button automatically after 12s if network hangs
    const safetyTimer = setTimeout(() => {
      setIssuingPass(false);
    }, 12000);

    try {
      // Find matching employee ID
      let hostId = passPersonToMeetId;
      if (!hostId) {
        const normalized = (passPersonToMeet || '').toLowerCase().replace(/\s+/g, ' ').trim();
        const found = hostsList.find(h =>
          (h.full_name || h.name || '').toLowerCase().replace(/\s+/g, ' ').trim() === normalized
        );
        hostId = found ? found.employee_id : (hostsList[0]?.employee_id || '6');
      }

      // Convert date to YYYY-MM-DD
      let dateToSend = passDateOfVisit;
      if (dateToSend && dateToSend.includes('-')) {
        const parts = dateToSend.split('-');
        if (parts.length === 3 && parts[0].length === 2 && parts[2].length === 4) {
          dateToSend = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
      }
      if (!dateToSend) {
        dateToSend = new Date().toISOString().split('T')[0];
      }

      const formData = new FormData();
      formData.append('visitor_name', passVisitorName.trim());
      formData.append('mobile', cleanMobile);
      formData.append('mobile_no', cleanMobile);
      formData.append('company_name', (passCompanyName || '').trim() || 'Rajyug');
      formData.append('person_to_meet', passPersonToMeet.trim());
      formData.append('person_to_meet_id', String(hostId));
      formData.append('employee_id', String(hostId));
      formData.append('purpose_of_visit', (passPurpose || '').trim() || 'Meeting');
      formData.append('date_of_visit', dateToSend);

      if (passDocNumber && passDocNumber.trim()) {
        formData.append('document_number', passDocNumber.trim());
      }
      if (passDocType) {
        formData.append('document_type', passDocType);
      }

      // Format safe filename and mimetype for Multer
      let filename = passPhotoUri.split('/').pop() || 'visitor_photo.jpg';
      filename = filename.split('?')[0];
      if (!filename.includes('.')) {
        filename = `${filename}.jpg`;
      }
      let mimeType = 'image/jpeg';
      if (filename.toLowerCase().endsWith('.png')) {
        mimeType = 'image/png';
      } else if (filename.toLowerCase().endsWith('.webp')) {
        mimeType = 'image/webp';
      }

      let json = null;
      let uploadSucceeded = false;

      // Method 1: FileSystem.uploadAsync (Native Android/iOS streaming - completely prevents Unsupported FormDataPart error)
      if (passPhotoUri && !passPhotoUri.startsWith('http://') && !passPhotoUri.startsWith('https://')) {
        try {
          if (FileSystem && typeof FileSystem.uploadAsync === 'function') {
            const uploadRes = await FileSystem.uploadAsync(
              `${API_URLS.VISITOR}/api/visitors/create-with-pass`,
              passPhotoUri,
              {
                fieldName: 'profile_photo',
                httpMethod: 'POST',
                uploadType: FileSystem.FileSystemUploadType.MULTIPART,
                parameters: {
                  visitor_name: passVisitorName.trim(),
                  mobile: cleanMobile,
                  mobile_no: cleanMobile,
                  company_name: (passCompanyName || '').trim() || 'Rajyug',
                  person_to_meet: passPersonToMeet.trim(),
                  person_to_meet_id: String(hostId),
                  employee_id: String(hostId),
                  purpose_of_visit: (passPurpose || '').trim() || 'Meeting',
                  date_of_visit: dateToSend,
                  document_number: (passDocNumber || '').trim(),
                  document_type: passDocType || '',
                },
              }
            );

            if (uploadRes && uploadRes.body) {
              try {
                json = JSON.parse(uploadRes.body);
              } catch (e) {
                json = { success: uploadRes.status >= 200 && uploadRes.status < 300, message: uploadRes.body };
              }
              if (uploadRes.status >= 200 && uploadRes.status < 300 && json?.success !== false) {
                uploadSucceeded = true;
              }
            }
          }
        } catch (uploadErr) {
          console.log('FileSystem.uploadAsync fallback triggered:', uploadErr);
        }
      }

      // Method 2: Web standard Blob fetch (WinterCG compliant for modern Expo/React Native)
      if (!uploadSucceeded) {
        const formData = new FormData();
        formData.append('visitor_name', passVisitorName.trim());
        formData.append('mobile', cleanMobile);
        formData.append('mobile_no', cleanMobile);
        formData.append('company_name', (passCompanyName || '').trim() || 'Rajyug');
        formData.append('person_to_meet', passPersonToMeet.trim());
        formData.append('person_to_meet_id', String(hostId));
        formData.append('employee_id', String(hostId));
        formData.append('purpose_of_visit', (passPurpose || '').trim() || 'Meeting');
        formData.append('date_of_visit', dateToSend);

        if (passDocNumber && passDocNumber.trim()) {
          formData.append('document_number', passDocNumber.trim());
        }
        if (passDocType) {
          formData.append('document_type', passDocType);
        }

        if (passPhotoUri) {
          if (passPhotoUri.startsWith('http://') || passPhotoUri.startsWith('https://')) {
            formData.append('profile_photo', passPhotoUri);
          } else {
            try {
              // Convert local file URI to Blob so WinterCG fetch accepts it
              const photoRes = await fetch(passPhotoUri);
              const photoBlob = await photoRes.blob();
              formData.append('profile_photo', photoBlob, filename);
            } catch (blobErr) {
              formData.append('profile_photo', {
                uri: passPhotoUri,
                name: filename,
                type: mimeType
              });
            }
          }
        }

        const res = await fetch(`${API_URLS.VISITOR}/api/visitors/create-with-pass`, {
          method: 'POST',
          body: formData,
        });

        json = await res.json().catch(() => null);
        if (res.ok && json && json.success) {
          uploadSucceeded = true;
        }
      }

      clearTimeout(safetyTimer);

      if (uploadSucceeded && json) {
        const generatedPassId =
          json.data?.generated_pass_id ||
          json.data?.pass_id ||
          json.data?.id ||
          json.generated_pass_id ||
          json.pass_id;

        // Update pre-registration status if we came from a pre-registration (matches Web PreRegistrationList.jsx handleAddSuccess)
        if (passTargetItem && (passTargetItem.pre_registration_id || passTargetItem.id)) {
          const preRegId = passTargetItem.pre_registration_id || passTargetItem.id;
          try {
            await fetch(`${API_URLS.VISITOR}/api/pre-registrations/${preRegId}/status`, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                status: 'generated',
                generated_pass_id: parseInt(generatedPassId) || Number(generatedPassId) || String(generatedPassId)
              })
            });
          } catch (e) {}

          try {
            await fetch(`${API_URLS.VISITOR}/api/dashboard/pre-registrations/${preRegId}/generate`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                generatedPassId: Number(generatedPassId) || Number(preRegId)
              })
            });
          } catch (e) {}
        }

        setIsCreatePassModalVisible(false);
        showToast(`✅ Pass #${generatedPassId || ''} created! Sent to Requests.`, 'success');

        // Refresh all records and immediately switch to Requests tab!
        fetchPreRegistrations(true);
        await fetchRealServerData(false, false);
        setActiveTab('requests');
      } else {
        Alert.alert('Issue Pass Failed', json?.message || 'Could not issue visitor pass.');
      }
    } catch (e) {
      clearTimeout(safetyTimer);
      console.log('Error creating visitor pass:', e);
      Alert.alert('Issue Pass Error', e.message || 'Network error issuing visitor pass.');
    } finally {
      clearTimeout(safetyTimer);
      setIssuingPass(false);
    }
  };

  const handleCancelPreRegistration = (item) => {
    Alert.alert(
      'Cancel Pre-Registration',
      `Are you sure you want to cancel the pre-registration for ${item.visitor_name}?`,
      [
        { text: 'No, Keep', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              let cancelled = false;
              try {
                const res = await fetch(`${API_URLS.VISITOR}/api/dashboard/pre-registrations/${item.pre_registration_id}/cancel`, {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ reason: 'Cancelled from app' })
                });
                if (res.ok) cancelled = true;
              } catch (e) {}

              if (!cancelled) {
                await fetch(`${API_URLS.VISITOR}/api/pre-registrations/${item.pre_registration_id}`, {
                  method: 'DELETE'
                });
              }

              showToast(`Pre-registration for ${item.visitor_name} cancelled`, 'info');
              fetchPreRegistrations(true);
            } catch (e) {
              console.log('Error cancelling pre-registration:', e);
            }
          }
        }
      ]
    );
  };

  // Fetch 100% Real Visitor Data from Server APIs
  const fetchRealServerData = async (isManualRefresh = false, isPolling = false) => {
    if (isManualRefresh) setRefreshing(true);
    else if (!isPolling) setLoading(true);

    try {
      const fetchWithTimeout = async (url, timeoutMs = 4500) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
          const res = await fetch(url, { signal: controller.signal });
          clearTimeout(timer);
          return res;
        } catch (e) {
          clearTimeout(timer);
          return null;
        }
      };

      // 1. Fetch real visitor audit/pass list from server
      let visitorsRes = await fetchWithTimeout(`${API_URLS.VISITOR}/api/visitors`);
      if (!visitorsRes || !visitorsRes.ok) {
        visitorsRes = await fetchWithTimeout(`${API_URLS.VISITOR}/api/dashboard/visitors`) ||
          await fetchWithTimeout(`${API_URLS.VISITOR}/api/visitors/all`) ||
          await fetchWithTimeout(`${API_URLS.VISITOR}/api/dashboard/registered-visitors`) ||
          await fetchWithTimeout(`${API_URLS.ASSEMBLY}/api/dashboard/visitors`);
      }

      if (visitorsRes && visitorsRes.ok) {
        const visitorsJson = await visitorsRes.json();
        const rawList = Array.isArray(visitorsJson.data) ? visitorsJson.data : (Array.isArray(visitorsJson) ? visitorsJson : []);

        if (rawList && rawList.length > 0) {
          const formatted = rawList.map((v, idx) => {
            const visitorId = v.id || v.visitor_id || idx + 1;
            const passId = v.pass_id || v.pass_number || v.id || idx + 1;
            const uniqueKey = `pass_${passId}_vis_${visitorId}_${idx}`;
            const name = v.visitor_name || v.name || v.first_name || `Visitor #${visitorId}`;
            const mobile = v.mobile_no || v.mobile || v.mobile_number || v.phone || 'N/A';
            const company = v.company_name || v.company || 'N/A';
            const purpose = (v.purpose_of_visit || v.purpose || 'INTERVIEW').toUpperCase();
            const passNumber = v.serial_no || v.pass_number || v.barcode || `PASS-${passId}`;
            const date = v.date || v.date_of_visit || formatDate(v.created_at || new Date());
            const personToMeet = (v.person_to_meet || v.person_to_meet_name || v.employee_name || 'N/A').trim();
            const checkIn = v.check_in_time || (v.in_time ? formatTime(v.in_time) : '-');
            const checkOut = v.check_out_time || (v.out_time ? formatTime(v.out_time) : '-');
            const time = checkIn !== '-' ? checkIn : formatTime(v.created_at);

            // Pass status evaluation
            const rawPassStatus = (v.pass_status || '').toLowerCase();
            const rawStatus = (v.status || '').toLowerCase();

            let badgeType = 'out';
            let status = 'OUT';

            if (rawPassStatus.includes('reject') || rawStatus.includes('reject') || rawPassStatus.includes('denied')) {
              badgeType = 'rejected';
              status = 'REJECTED';
            } else if (rawPassStatus.includes('pending') || rawStatus.includes('pending')) {
              badgeType = 'pending';
              status = 'PENDING';
            } else if (checkOut && checkOut !== '-' && checkOut !== '') {
              badgeType = 'out';
              status = 'OUT';
            } else if (rawStatus.includes('exit') || rawStatus.includes('out') || rawPassStatus.includes('exit')) {
              badgeType = 'out';
              status = 'OUT';
            } else if (rawPassStatus.includes('approve') || rawPassStatus.includes('checkin') || rawStatus.includes('approved') || (checkIn && checkIn !== '-')) {
              badgeType = 'in';
              status = 'IN';
            }

            const photoPath = v.profile_photo || v.profile_photo_url || v.photo;
            const photoUrl = getRealPhotoUrl(photoPath);

            return {
              id: visitorId,
              passId,
              uniqueKey,
              srNo: idx + 1,
              passNumber,
              visitorName: name,
              mobile,
              company,
              purpose,
              time,
              date,
              personToMeet,
              checkIn,
              checkOut,
              status,
              badgeType,
              photoUrl,
              barcode: v.barcode || '',
              serialNo: v.serial_no || '',
              batchId: v.batch_id || '',
              validFrom: v.valid_from || '',
              validTo: v.valid_to || '',
              address: v.address || ''
            };
          });

          setServerVisitors(formatted);

          // Compute KPI stats directly from the full audit dataset
          const totalRecords = formatted.length;
          const totalIn = formatted.filter(item => item.badgeType === 'in').length;
          const totalOut = formatted.filter(item => item.badgeType === 'out').length;
          const totalPending = formatted.filter(item => item.badgeType === 'pending').length;

          setStats({
            allRecords: totalRecords,
            checkedIn: totalIn,
            checkedOut: totalOut,
            pending: totalPending
          });
        } else {
          setServerVisitors([]);
          setStats({ allRecords: 0, checkedIn: 0, checkedOut: 0, pending: 0 });
        }
      }
    } catch (error) {
      console.log("Real server visitor data fetch error handled:", error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchRealServerData(false, false);
    fetchPreRegistrations(false);
    // Poll every 5 seconds for real-time dynamic data
    const interval = setInterval(() => {
      if (isMounted) {
        fetchRealServerData(false, true); // isPolling = true
        fetchPreRegistrations(true);
      }
    }, 5000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Check for any pending image result (if Android recreated activity while picking image)
  useEffect(() => {
    const checkPendingImage = async () => {
      try {
        if (ImagePicker.getPendingResultAsync) {
          const res = await ImagePicker.getPendingResultAsync();
          if (res && !res.canceled && res.assets && res.assets.length > 0) {
            setPassPhotoUri(res.assets[0].uri);
          }
        }
      } catch (e) {
        console.log('Error checking pending image picker result:', e);
      }
    };
    checkPendingImage();
  }, []);

  // Hardware back press handler for custom overlay
  useEffect(() => {
    if (!isCreatePassModalVisible) return;
    const backAction = () => {
      if (!issuingPass) {
        setIsCreatePassModalVisible(false);
      }
      return true;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [isCreatePassModalVisible, issuingPass]);

  // Real Server Approve API Call
  const handleApproveVisitor = async (record) => {
    const visitorId = typeof record === 'object' ? record.id : record;
    const passId = typeof record === 'object' ? record.passId : null;
    const visitorName = typeof record === 'object' ? record.visitorName : 'Visitor';

    try {
      // Optimistic update
      setServerVisitors(prev =>
        prev.map(item =>
          (item.id === visitorId && (!passId || item.passId === passId))
            ? { ...item, status: 'APPROVED', badgeType: 'in' }
            : item
        )
      );
      setStats(prev => ({
        ...prev,
        checkedIn: prev.checkedIn + 1,
        pending: Math.max(0, prev.pending - 1)
      }));

      showToast(`✅ Visitor ${visitorName} APPROVED on server!`, 'success');

      // 1. Try Dashboard PUT endpoint with visitorId
      let res = await fetch(`${API_URLS.VISITOR}/api/dashboard/visitors/${visitorId}/approve`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });

      // 2. Try with passId fallback
      if (!res || !res.ok) {
        if (passId) {
          res = await fetch(`${API_URLS.VISITOR}/api/dashboard/visitors/${passId}/approve`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' }
          });
        }
      }

      // 3. Try Mobile POST endpoint fallback
      if (!res || !res.ok) {
        res = await fetch(`${API_URLS.VISITOR}/api/visitors/approve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, status: 'Approved' })
        });
      }

      setTimeout(() => fetchRealServerData(true), 800);
    } catch (e) {
      console.log('Server approve error:', e.message);
    }
  };

  // Real Server Reject API Call
  const handleRejectVisitor = async (record) => {
    const visitorId = typeof record === 'object' ? record.id : record;
    const passId = typeof record === 'object' ? record.passId : null;
    const visitorName = typeof record === 'object' ? record.visitorName : 'Visitor';

    try {
      // Optimistic update
      setServerVisitors(prev =>
        prev.map(item =>
          (item.id === visitorId && (!passId || item.passId === passId))
            ? { ...item, status: 'REJECTED', badgeType: 'rejected' }
            : item
        )
      );
      setStats(prev => ({
        ...prev,
        pending: Math.max(0, prev.pending - 1)
      }));

      showToast(`❌ Visitor ${visitorName} REJECTED on server.`, 'error');

      // 1. Try Dashboard PUT endpoint
      let res = await fetch(`${API_URLS.VISITOR}/api/dashboard/visitors/${visitorId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Rejected from mobile app' })
      });

      if (!res || !res.ok && passId) {
        res = await fetch(`${API_URLS.VISITOR}/api/dashboard/visitors/${passId}/reject`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: 'Rejected from mobile app' })
        });
      }

      // 2. Try Mobile POST endpoint fallback
      if (!res || !res.ok) {
        res = await fetch(`${API_URLS.VISITOR}/api/visitors/reject`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, status: 'Rejected', reason: 'Rejected from app' })
        });
      }

      setTimeout(() => fetchRealServerData(true), 800);
    } catch (e) {
      console.log('Server reject error:', e.message);
    }
  };

  const pendingRequests = serverVisitors.filter(
    v => v.badgeType === 'pending' || (v.status || '').toLowerCase() === 'pending'
  );

  return (
    <View className="flex-1 bg-[#0b1120]">
      {/* Toast Feedback Notification Banner */}
      {toastMessage && (
        <View
          className={`absolute top-12 left-4 right-4 z-50 p-3.5 rounded-2xl flex-row items-center border shadow-xl ${toastMessage.type === 'error'
            ? 'bg-rose-950/95 border-rose-500/60 text-rose-200'
            : toastMessage.type === 'info'
              ? 'bg-blue-950/95 border-blue-500/60 text-blue-200'
              : 'bg-emerald-950/95 border-emerald-500/60 text-emerald-200'
            }`}
        >
          {toastMessage.type === 'error' ? (
            <XCircle size={20} color="#f43f5e" style={{ marginRight: 10 }} />
          ) : toastMessage.type === 'info' ? (
            <AlertCircle size={20} color="#60a5fa" style={{ marginRight: 10 }} />
          ) : (
            <CheckCircle2 size={20} color="#34d399" style={{ marginRight: 10 }} />
          )}
          <Text className="text-white text-xs font-bold flex-1">{toastMessage.message}</Text>
        </View>
      )}

      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pt-12 pb-4 bg-[#070d19] border-b border-slate-800/80">
        <View className="flex-row items-center flex-1 mr-2">
          <Pressable
            onPress={() => router.back()}
            className="w-10 h-10 rounded-xl bg-slate-800/60 items-center justify-center mr-3 border border-slate-700/50"
            hitSlop={8}
          >
            <ChevronLeft size={20} color="#e2e8f0" />
          </Pressable>
          <View className="flex-row items-center flex-1">
            <View className="w-8 h-8 rounded-lg border border-purple-500/40 bg-purple-950/40 items-center justify-center mr-2.5">
              <UserPlus size={15} color="#c084fc" />
            </View>
            <Text className="text-white font-bold text-lg tracking-tight shrink" numberOfLines={1}>
              Visitor Management
            </Text>
          </View>
        </View>

        {/* Manual Server Refresh Button */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => fetchRealServerData(true)}
          disabled={refreshing}
          className="w-9 h-9 rounded-xl bg-purple-950/50 border border-purple-500/40 items-center justify-center"
        >
          {refreshing ? (
            <ActivityIndicator size="small" color="#c084fc" />
          ) : (
            <RefreshCw size={16} color="#c084fc" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView 
        className="flex-1 px-4" 
        contentContainerStyle={{ paddingBottom: 40, paddingTop: 16 }} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchRealServerData(true)}
            tintColor="#c084fc"
            colors={['#c084fc']}
            progressBackgroundColor="#1e293b"
          />
        }
      >

        {/* KPI Grid - Real Server Counts matching Web Visitor Report */}
        <View className="flex-row gap-2.5 mb-5">
          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>ALL RECORDS</Text>
              <FileText size={13} color="#c084fc" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#c084fc" className="mt-1 items-start" /> : (
              <Text className="text-purple-400 font-black text-2xl">{stats.allRecords ?? serverVisitors.length}</Text>
            )}
          </View>

          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>CHECKED IN</Text>
              <UserCheck size={13} color="#10b981" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#10b981" className="mt-1 items-start" /> : (
              <Text className="text-emerald-400 font-black text-2xl">{stats.checkedIn ?? 0}</Text>
            )}
          </View>

          <View className="flex-1 bg-slate-900/60 rounded-2xl border border-slate-800/60 p-3.5">
            <View className="flex-row justify-between items-center mb-1.5">
              <Text className="text-slate-400 text-[10px] font-bold uppercase tracking-wider shrink" numberOfLines={1}>CHECKED OUT</Text>
              <CheckCircle2 size={13} color="#f43f5e" />
            </View>
            {loading ? <ActivityIndicator size="small" color="#f43f5e" className="mt-1 items-start" /> : (
              <Text className="text-rose-400 font-black text-2xl">{stats.checkedOut ?? serverVisitors.length}</Text>
            )}
          </View>
        </View>

        {/* Navigation Switcher: Visitor Requests, All Records & Pre-Registrations */}
        <View className="flex-row bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800/80 mb-5">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActiveTab('requests')}
            className={`flex-1 py-2.5 rounded-xl items-center flex-row justify-center ${
              activeTab === 'requests' ? 'bg-purple-600' : 'bg-transparent'
            }`}
          >
            <Camera size={13} color={activeTab === 'requests' ? '#ffffff' : '#94a3b8'} style={{ marginRight: 4 }} />
            <Text className={`text-[11px] font-bold ${activeTab === 'requests' ? 'text-white' : 'text-slate-400'}`}>
              Requests {pendingRequests.length > 0 ? `(${pendingRequests.length})` : '(0)'}
            </Text>
            {pendingRequests.length > 0 && (
              <View className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-1" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActiveTab('records')}
            className={`flex-1 py-2.5 rounded-xl items-center flex-row justify-center ${
              activeTab === 'records' ? 'bg-purple-600' : 'bg-transparent'
            }`}
          >
            <User size={13} color={activeTab === 'records' ? '#ffffff' : '#94a3b8'} style={{ marginRight: 4 }} />
            <Text className={`text-[11px] font-bold ${activeTab === 'records' ? 'text-white' : 'text-slate-400'}`}>
              Records ({serverVisitors.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setActiveTab('pre-registration')}
            className={`flex-1 py-2.5 rounded-xl items-center flex-row justify-center ${
              activeTab === 'pre-registration' ? 'bg-amber-600' : 'bg-transparent'
            }`}
          >
            <Calendar size={13} color={activeTab === 'pre-registration' ? '#ffffff' : '#94a3b8'} style={{ marginRight: 4 }} />
            <Text className={`text-[11px] font-bold ${activeTab === 'pre-registration' ? 'text-white' : 'text-slate-400'}`}>
              Pre-Reg ({preRegistrations.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* VISITOR REQUESTS CONTENT */}
        {activeTab === 'requests' ? (
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                LIVE VISITOR ENTRY REQUESTS
              </Text>
              {pendingRequests.length > 0 && (
                <View className="bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded-full">
                  <Text className="text-amber-300 text-[10px] font-bold">
                    {pendingRequests.length} ACTION REQUIRED
                  </Text>
                </View>
              )}
            </View>

            {loading ? (
              <View className="py-12 items-center justify-center">
                <ActivityIndicator size="large" color="#c084fc" />
                <Text className="text-slate-400 text-xs mt-3">Fetching visitor data from server...</Text>
              </View>
            ) : pendingRequests.length > 0 ? (
              pendingRequests.map((item) => (
                <View
                  key={item.uniqueKey || item.id}
                  className="bg-[#182032] border border-[#2b3854] rounded-3xl overflow-hidden mb-6 shadow-2xl"
                >
                  {/* Real Server CCTV / Profile Photo Frame */}
                  <View className="relative h-64 w-full bg-slate-950 border-b border-[#2b3854] justify-center items-center overflow-hidden">
                    {item.photoUrl && !imageErrors[item.uniqueKey || item.id] ? (
                      <Image
                        source={{ uri: item.photoUrl }}
                        onError={() => setImageErrors(prev => ({ ...prev, [item.uniqueKey || item.id]: true }))}
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="items-center justify-center p-6">
                        <Camera size={44} color="#64748b" className="mb-2" />
                        <Text className="text-slate-400 text-xs font-bold text-center">
                          DOOR ENTRY CAMERA PHOTO
                        </Text>
                        <Text className="text-slate-500 text-[11px] mt-1 text-center">Live snapshot captured at entrance</Text>
                      </View>
                    )}

                    {/* Top CCTV Overlay Badge */}
                    <View className="absolute top-3 left-3 bg-black/80 px-2.5 py-1 rounded-md border border-slate-700/60 flex-row items-center">
                      <View className="w-2 h-2 rounded-full bg-red-500 mr-1.5" />
                      <Text className="text-white text-[10px] font-mono font-bold tracking-wider">DOOR ENTRY CAMERA</Text>
                    </View>

                    {/* Pass ID Tag */}
                    <View className="absolute top-3 right-3 bg-purple-950/80 px-2.5 py-1 rounded-md border border-purple-500/60">
                      <Text className="text-purple-300 text-[10px] font-mono font-bold">PASS #{item.passId}</Text>
                    </View>
                  </View>

                  {/* Card Content Header */}
                  <View className="p-4 bg-[#1b253b]">
                    <View className="flex-row items-center justify-between mb-3">
                      <View className="flex-row items-center flex-1 mr-2">
                        <Text className="text-xl mr-2">🚪</Text>
                        <View>
                          <Text className="text-white font-black text-base tracking-wide">
                            NEW VISITOR REQUEST
                          </Text>
                          <Text className="text-slate-400 text-[10px]">{item.time}</Text>
                        </View>
                      </View>
                      <View className="bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 rounded-full">
                        <Text className="text-amber-300 text-[10px] font-bold">PENDING</Text>
                      </View>
                    </View>

                    {/* Detail Fields matching Telegram layout from REAL server data */}
                    <View className="mb-4 bg-[#131a2b] p-3 rounded-2xl border border-slate-800/80">
                      <View className="flex-row items-center py-1.5 border-b border-slate-800/40">
                        <User size={15} color="#60a5fa" style={{ marginRight: 8 }} />
                        <Text className="text-slate-400 text-xs font-bold w-24">Visitor Name:</Text>
                        <Text className="text-white font-bold text-xs flex-1">{item.visitorName}</Text>
                      </View>

                      <View className="flex-row items-center py-1.5 border-b border-slate-800/40">
                        <Phone size={15} color="#34d399" style={{ marginRight: 8 }} />
                        <Text className="text-slate-400 text-xs font-bold w-24">Mobile:</Text>
                        <Text className="text-emerald-400 font-bold text-xs font-mono">{item.mobile}</Text>
                      </View>

                      <View className="flex-row items-center py-1.5 border-b border-slate-800/40">
                        <UserCheck size={15} color="#c084fc" style={{ marginRight: 8 }} />
                        <Text className="text-slate-400 text-xs font-bold w-24">Person to Meet:</Text>
                        <Text className="text-purple-300 font-bold text-xs flex-1">{item.personToMeet}</Text>
                      </View>

                      <View className="flex-row items-center py-1.5 border-b border-slate-800/40">
                        <FileText size={15} color="#eab308" style={{ marginRight: 8 }} />
                        <Text className="text-slate-400 text-xs font-bold w-24">Purpose:</Text>
                        <Text className="text-white font-bold text-xs uppercase">{item.purpose}</Text>
                      </View>

                      <View className="flex-row items-center py-1.5">
                        <Calendar size={15} color="#f97316" style={{ marginRight: 8 }} />
                        <Text className="text-slate-400 text-xs font-bold w-24">Date:</Text>
                        <Text className="text-slate-200 font-medium text-xs">{item.date}</Text>
                      </View>
                    </View>

                    {/* Action Buttons: Real Backend Approve & Reject */}
                    {item.badgeType === 'pending' || (item.status || '').toLowerCase() === 'pending' ? (
                      <View className="flex-row gap-3 mt-2">
                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleApproveVisitor(item)}
                          className="flex-1 bg-emerald-600 py-3.5 rounded-2xl items-center flex-row justify-center border border-emerald-500/40 shadow-lg shadow-emerald-950"
                        >
                          <Text className="text-white text-base mr-1.5">✅</Text>
                          <Text className="text-white font-bold text-sm">Approve</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          activeOpacity={0.7}
                          onPress={() => handleRejectVisitor(item)}
                          className="flex-1 bg-rose-600 py-3.5 rounded-2xl items-center flex-row justify-center border border-rose-500/40 shadow-lg shadow-rose-950"
                        >
                          <Text className="text-white text-base mr-1.5">❌</Text>
                          <Text className="text-white font-bold text-sm">Reject</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View
                        className={`mt-2 p-3 rounded-2xl flex-row items-center justify-center border ${
                          item.badgeType === 'in' || item.status === 'APPROVED'
                            ? 'bg-emerald-950/70 border-emerald-500/50'
                            : 'bg-rose-950/70 border-rose-500/50'
                        }`}
                      >
                        {item.badgeType === 'in' || item.status === 'APPROVED' ? (
                          <>
                            <CheckCircle2 size={18} color="#34d399" style={{ marginRight: 8 }} />
                            <Text className="text-emerald-400 font-bold text-xs uppercase tracking-wider">
                              APPROVED & GRANTED ACCESS
                            </Text>
                          </>
                        ) : (
                          <>
                            <XCircle size={18} color="#f43f5e" style={{ marginRight: 8 }} />
                            <Text className="text-rose-400 font-bold text-xs uppercase tracking-wider">
                              REJECTED & DENIED ACCESS
                            </Text>
                          </>
                        )}
                      </View>
                    )}
                  </View>
                </View>
              ))
            ) : (
              /* CLEAN EMPTY STATE WHEN NO VISITORS FOUND ON SERVER */
              <View className="bg-slate-900/60 rounded-3xl border border-slate-800/60 p-8 items-center justify-center">
                <CheckCircle2 size={38} color="#10b981" className="mb-3" />
                <Text className="text-white font-bold text-base mb-1 text-center">No Active Visitor Requests</Text>
                <Text className="text-slate-400 text-xs text-center leading-5 px-4">
                  When a visitor applies at entry or checks in on the server, their live request and captured photo will automatically appear here.
                </Text>
                <Pressable
                  onPress={() => setActiveTab('records')}
                  className="mt-5 px-5 py-2.5 bg-purple-600/30 border border-purple-500/50 rounded-xl flex-row items-center"
                >
                  <User size={14} color="#c084fc" style={{ marginRight: 6 }} />
                  <Text className="text-purple-300 text-xs font-bold">View All Records ({serverVisitors.length})</Text>
                </Pressable>
              </View>
            )}
          </View>
        ) : activeTab === 'records' ? (
          /* ALL REAL SERVER VISITOR PASSES LIST */
          <View className="mb-4">
            <View className="flex-row items-center justify-between mb-3.5 mt-1">
              <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider">
                ALL VISITOR RECORDS FROM SERVER
              </Text>
              <View className="bg-purple-950/50 border border-purple-500/30 px-2.5 py-1 rounded-full">
                <Text className="text-purple-300 text-[10px] font-bold uppercase tracking-wider">
                  Audit Log
                </Text>
              </View>
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#10b981" className="mt-4" />
            ) : serverVisitors.length > 0 ? (
              serverVisitors.map((v, idx) => (
                <TouchableOpacity 
                  key={v.uniqueKey || idx} 
                  activeOpacity={0.7}
                  onPress={() => {
                    setSelectedRecord(v);
                    setModalVisible(true);
                  }}
                  className="bg-slate-900/80 rounded-2xl border border-slate-800/80 p-4 mb-3"
                >
                  {/* Top row: Sr No, Avatar, Name & Status Badge */}
                  <View className="flex-row items-center justify-between mb-2.5">
                    <View className="flex-row items-center flex-1 mr-2">
                      <View className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 items-center justify-center mr-2.5">
                        <Text className="text-slate-400 text-[11px] font-bold">#{v.srNo || idx + 1}</Text>
                      </View>
                      
                      {/* Avatar */}
                      <View className="w-10 h-10 rounded-full border border-purple-500/40 bg-purple-950/40 overflow-hidden items-center justify-center mr-2.5">
                        {v.photoUrl && !imageErrors[`all_${v.uniqueKey}`] ? (
                          <Image
                            source={{ uri: v.photoUrl }}
                            onError={() => setImageErrors(prev => ({ ...prev, [`all_${v.uniqueKey}`]: true }))}
                            style={{ width: '100%', height: '100%', resizeMode: 'cover' }}
                          />
                        ) : (
                          <User size={18} color="#c084fc" />
                        )}
                      </View>

                      <View className="flex-1">
                        <Text className="text-white font-bold text-sm tracking-tight" numberOfLines={1}>
                          {v.visitorName}
                        </Text>
                        <View className="flex-row items-center mt-0.5">
                          <Phone size={10} color="#94a3b8" style={{ marginRight: 4 }} />
                          <Text className="text-slate-400 text-xs font-mono">{v.mobile}</Text>
                        </View>
                      </View>
                    </View>

                    {/* Status Badge */}
                    <View className={`px-2.5 py-1 rounded-full border flex-row items-center ${
                      v.badgeType === 'out' 
                        ? 'border-rose-500/40 bg-rose-950/40' 
                        : v.badgeType === 'in'
                          ? 'border-emerald-500/40 bg-emerald-950/40'
                          : 'border-amber-500/40 bg-amber-950/40'
                    }`}>
                      <View className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                        v.badgeType === 'out' 
                          ? 'bg-rose-500' 
                          : v.badgeType === 'in' 
                            ? 'bg-emerald-400' 
                            : 'bg-amber-400'
                      }`} />
                      <Text className={`text-[11px] font-bold ${
                        v.badgeType === 'out' 
                          ? 'text-rose-400' 
                          : v.badgeType === 'in' 
                            ? 'text-emerald-400' 
                            : 'text-amber-400'
                      }`}>
                        {v.status}
                      </Text>
                    </View>
                  </View>

                  {/* Middle row: Person to Meet & Purpose */}
                  <View className="bg-slate-950/60 rounded-xl p-2.5 border border-slate-800/60 mb-2.5">
                    <View className="flex-row justify-between items-center mb-1">
                      <Text className="text-slate-400 text-xs">Person to Meet:</Text>
                      <Text className="text-white text-xs font-semibold">{v.personToMeet}</Text>
                    </View>
                    <View className="flex-row justify-between items-center">
                      <Text className="text-slate-400 text-xs">Purpose of Visit:</Text>
                      <View className="bg-purple-950/60 border border-purple-500/40 px-2 py-0.5 rounded">
                        <Text className="text-purple-300 text-[10px] font-bold uppercase">{v.purpose}</Text>
                      </View>
                    </View>
                  </View>

                  {/* Bottom row: Date & Check In / Out Time Pills */}
                  <View className="flex-row items-center justify-between pt-1 border-t border-slate-800/40">
                    <View className="flex-row items-center">
                      <Calendar size={11} color="#64748b" style={{ marginRight: 4 }} />
                      <Text className="text-slate-400 text-[11px] font-medium">{v.date}</Text>
                    </View>
                    <View className="flex-row items-center gap-1.5">
                      <View className="flex-row items-center bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700/40">
                        <Text className="text-emerald-400 text-[10px] font-bold">IN:</Text>
                        <Text className="text-slate-200 text-[10px] ml-1 font-mono">{v.checkIn}</Text>
                      </View>
                      <View className="flex-row items-center bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700/40">
                        <Text className="text-rose-400 text-[10px] font-bold">OUT:</Text>
                        <Text className="text-slate-200 text-[10px] ml-1 font-mono">{v.checkOut}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <View className="bg-slate-900/60 rounded-2xl border border-slate-800/60 p-8 items-center justify-center">
                <Activity size={24} color="#475569" className="mb-2" />
                <Text className="text-slate-500 text-xs font-medium text-center">No visitor passes registered on server.</Text>
              </View>
            )}
          </View>
        ) : (
          /* PRE-REGISTRATIONS CONTENT (MATCHING WEB DASHBOARD SCREENSHOT) */
          <View className="mb-4">
            {/* Header Card */}
            <View className="bg-[#0b1121] rounded-2xl border border-amber-500/40 p-4 mb-4">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center flex-1 pr-2">
                  <View className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 items-center justify-center mr-3">
                    <Calendar size={18} color="#f59e0b" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-white font-bold text-base">Pre-Registrations</Text>
                    <Text className="text-slate-400 text-[11px]" numberOfLines={1}>Manage visitor pre-registrations and generate passes</Text>
                  </View>
                </View>
              </View>

              {/* Action buttons row */}
              <View className="flex-row items-center gap-2 mt-3 pt-3 border-t border-slate-800/80">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setIsCreatePreRegModalVisible(true)}
                  className="flex-1 bg-amber-500 rounded-xl py-2.5 px-3 items-center flex-row justify-center"
                >
                  <Plus size={15} color="#000000" style={{ marginRight: 6 }} />
                  <Text className="text-slate-950 font-bold text-xs">+ Pre-Registration</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => fetchPreRegistrations(false)}
                  className="bg-slate-800 px-3.5 py-2.5 rounded-xl border border-slate-700 items-center flex-row justify-center"
                >
                  <RefreshCw size={13} color="#94a3b8" style={{ marginRight: 6 }} />
                  <Text className="text-slate-300 font-semibold text-xs">Refresh</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Search Input Bar */}
            <View className="flex-row items-center bg-[#0b1121] border border-slate-800 rounded-xl px-3 py-2.5 mb-4">
              <Search size={14} color="#64748b" style={{ marginRight: 8 }} />
              <TextInput
                placeholder="Search by name, mobile, purpose, host..."
                placeholderTextColor="#64748b"
                value={preRegSearchQuery}
                onChangeText={setPreRegSearchQuery}
                className="text-white text-xs flex-1 py-0"
              />
              {preRegSearchQuery.length > 0 && (
                <TouchableOpacity activeOpacity={0.7} onPress={() => setPreRegSearchQuery('')}>
                  <X size={14} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>

            {/* Sub-Tabs: Scheduled vs Generated (Exact match to web screenshot) */}
            <View className="flex-row border-b border-slate-800/80 mb-4 pb-1">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPreRegSubTab('scheduled')}
                className={`flex-row items-center pb-2.5 mr-6 border-b-2 ${
                  preRegSubTab === 'scheduled' ? 'border-amber-400' : 'border-transparent'
                }`}
              >
                <Calendar size={13} color={preRegSubTab === 'scheduled' ? '#f59e0b' : '#64748b'} style={{ marginRight: 6 }} />
                <Text className={`text-xs font-bold mr-2 ${preRegSubTab === 'scheduled' ? 'text-amber-400' : 'text-slate-400'}`}>
                  Scheduled
                </Text>
                <View className={`px-2 py-0.5 rounded-full ${preRegSubTab === 'scheduled' ? 'bg-amber-500/20' : 'bg-slate-800'}`}>
                  <Text className={`text-[10px] font-bold ${preRegSubTab === 'scheduled' ? 'text-amber-300' : 'text-slate-400'}`}>
                    {scheduledList.length}
                  </Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setPreRegSubTab('generated')}
                className={`flex-row items-center pb-2.5 border-b-2 ${
                  preRegSubTab === 'generated' ? 'border-emerald-400' : 'border-transparent'
                }`}
              >
                <CheckCircle2 size={13} color={preRegSubTab === 'generated' ? '#10b981' : '#64748b'} style={{ marginRight: 6 }} />
                <Text className={`text-xs font-bold mr-2 ${preRegSubTab === 'generated' ? 'text-emerald-400' : 'text-slate-400'}`}>
                  Generated
                </Text>
                <View className={`px-2 py-0.5 rounded-full ${preRegSubTab === 'generated' ? 'bg-emerald-500/20' : 'bg-slate-800'}`}>
                  <Text className={`text-[10px] font-bold ${preRegSubTab === 'generated' ? 'text-emerald-300' : 'text-slate-400'}`}>
                    {generatedList.length}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Pre-Registrations List */}
            {preRegLoading ? (
              <View className="py-12 items-center justify-center">
                <ActivityIndicator size="large" color="#f59e0b" />
                <Text className="text-slate-400 text-xs mt-3">Loading pre-registrations...</Text>
              </View>
            ) : filteredPreRegList.length > 0 ? (
              filteredPreRegList.map((item, idx) => (
                <View
                  key={String(item.pre_registration_id || idx)}
                  className="bg-[#0b1121] rounded-2xl border border-slate-800/80 p-4 mb-3.5 shadow-lg"
                >
                  {/* Header: Name and Badge */}
                  <View className="flex-row items-center justify-between mb-2.5">
                    <View className="flex-row items-center flex-1 pr-2">
                      <View className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 items-center justify-center mr-2.5">
                        <User size={15} color="#f59e0b" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-white font-bold text-sm" numberOfLines={1}>{item.visitor_name}</Text>
                        <Text className="text-slate-400 text-[11px]">{item.mobile_number}</Text>
                      </View>
                    </View>

                    <View className={`px-2.5 py-1 rounded-full border ${
                      item.status === 'generated'
                        ? 'bg-emerald-950/60 border-emerald-500/50'
                        : 'bg-amber-950/60 border-amber-500/50'
                    }`}>
                      <Text className={`text-[10px] font-bold uppercase ${
                        item.status === 'generated' ? 'text-emerald-300' : 'text-amber-300'
                      }`}>
                        {item.status === 'generated' ? 'GENERATED' : 'SCHEDULED'}
                      </Text>
                    </View>
                  </View>

                  {/* Details Grid */}
                  <View className="bg-[#0f172a] rounded-xl p-3 border border-slate-800/60 mb-3">
                    <View className="flex-row items-center justify-between mb-2">
                      <View className="flex-row items-center flex-1 pr-2">
                        <FileText size={12} color="#94a3b8" style={{ marginRight: 6 }} />
                        <Text className="text-slate-400 text-xs">
                          Purpose: <Text className="text-white font-medium">{item.purpose_of_visit || 'Meeting'}</Text>
                        </Text>
                      </View>
                      <View className="flex-row items-center">
                        <Calendar size={12} color="#94a3b8" style={{ marginRight: 6 }} />
                        <Text className="text-slate-400 text-xs">{formatDate(item.date_of_visit || item.created_at)}</Text>
                      </View>
                    </View>

                    <View className="flex-row items-center">
                      <Building2 size={12} color="#94a3b8" style={{ marginRight: 6 }} />
                      <Text className="text-slate-400 text-xs">
                        Meeting With: <Text className="text-blue-400 font-medium">{item.person_to_meet || 'Host'}</Text>
                      </Text>
                    </View>

                    {item.status === 'generated' && (item.generated_pass_id || item.pass_id) ? (
                      <View className="flex-row items-center pt-2 mt-2 border-t border-slate-800/60">
                        <Hash size={12} color="#10b981" style={{ marginRight: 6 }} />
                        <Text className="text-emerald-400 text-xs font-bold">
                          Generated Pass ID: #{item.generated_pass_id || item.pass_id}
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Actions */}
                  {item.status === 'scheduled' ? (
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => openCreatePassModal(item)}
                        className="flex-1 bg-emerald-600 rounded-xl py-2.5 items-center flex-row justify-center"
                      >
                        <CheckCircle2 size={14} color="#ffffff" style={{ marginRight: 6 }} />
                        <Text className="text-white font-bold text-xs">Generate Pass</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => handleCancelPreRegistration(item)}
                        disabled={generatingPreRegId === item.pre_registration_id}
                        className="px-3.5 py-2.5 bg-rose-950/50 border border-rose-800/60 rounded-xl items-center flex-row justify-center"
                      >
                        <XCircle size={14} color="#f43f5e" style={{ marginRight: 6 }} />
                        <Text className="text-rose-400 font-bold text-xs">Cancel</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl py-2 px-3 flex-row items-center justify-between">
                      <View className="flex-row items-center">
                        <CheckCircle2 size={14} color="#34d399" style={{ marginRight: 6 }} />
                        <Text className="text-emerald-300 text-xs font-semibold">Pass Ready for Gate Entry</Text>
                      </View>
                      <Text className="text-emerald-400 font-bold text-xs">PASS #{item.generated_pass_id || item.pre_registration_id}</Text>
                    </View>
                  )}
                </View>
              ))
            ) : (
              /* Exact Empty State from Screenshot */
              <View className="bg-[#0b1121] rounded-2xl border border-slate-800/80 p-8 items-center justify-center">
                <Calendar size={36} color="#64748b" style={{ marginBottom: 12 }} />
                <Text className="text-white font-bold text-sm text-center mb-1">
                  {preRegSubTab === 'scheduled'
                    ? 'No scheduled pre-registrations found.'
                    : 'No generated pre-registrations found.'}
                </Text>
                {preRegSubTab === 'scheduled' && (
                  <>
                    <Text className="text-slate-400 text-xs text-center mb-4 leading-5">
                      Click 'New Pre-Registration' to create one.
                    </Text>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={() => setIsCreatePreRegModalVisible(true)}
                      className="bg-amber-500 px-4 py-2.5 rounded-xl flex-row items-center"
                    >
                      <Plus size={15} color="#000000" style={{ marginRight: 6 }} />
                      <Text className="text-slate-950 font-bold text-xs">New Pre-Registration</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
          </View>
        )}

      </ScrollView>

      {/* DETAILED VISITOR MODAL */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          setSelectedRecord(null);
        }}
      >
        <View className="flex-1 justify-center items-center bg-black/80 px-5">
          <View className="bg-slate-900 w-full rounded-3xl border border-slate-800 shadow-2xl p-6">
            {selectedRecord && (
              <>
                <View className="flex-row justify-between items-center mb-6 border-b border-slate-800 pb-4">
                  <Text className="text-white text-lg font-bold">Visitor Details</Text>
                  <TouchableOpacity onPress={() => { setModalVisible(false); setSelectedRecord(null); }}>
                    <XCircle size={24} color="#94a3b8" />
                  </TouchableOpacity>
                </View>

                <View className="mb-2">
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Visitor Name</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.visitorName}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Mobile Number</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.mobile}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Purpose of Visit</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.purpose}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Person to Meet</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.personToMeet}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Date of Visit</Text>
                    <Text className="text-white font-bold text-sm text-right flex-1 ml-4">{selectedRecord.date}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Check In Time</Text>
                    <Text className="text-emerald-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.checkIn}</Text>
                  </View>
                  <View className="flex-row justify-between mb-4">
                    <Text className="text-slate-400 text-sm">Check Out Time</Text>
                    <Text className="text-rose-400 font-bold text-sm text-right flex-1 ml-4">{selectedRecord.checkOut}</Text>
                  </View>
                  {selectedRecord.barcode ? (
                    <View className="flex-row justify-between mb-4">
                      <Text className="text-slate-400 text-sm">Pass Barcode</Text>
                      <Text className="text-purple-300 font-mono text-xs text-right flex-1 ml-4">{selectedRecord.barcode}</Text>
                    </View>
                  ) : null}
                  {selectedRecord.serialNo ? (
                    <View className="flex-row justify-between mb-4">
                      <Text className="text-slate-400 text-sm">Serial No</Text>
                      <Text className="text-slate-300 font-mono text-xs text-right flex-1 ml-4">{selectedRecord.serialNo}</Text>
                    </View>
                  ) : null}
                  <View className="flex-row justify-between mb-2 mt-2 pt-4 border-t border-slate-800/50">
                    <Text className="text-slate-400 text-sm font-bold mt-1">Status</Text>
                    <View className={`px-4 py-1.5 rounded-full border ${selectedRecord.badgeType === 'out' ? 'border-rose-500/30 bg-rose-950/40' : selectedRecord.badgeType === 'in' ? 'border-emerald-500/30 bg-emerald-950/40' : 'border-amber-500/30 bg-amber-950/40'}`}>
                      <Text className={`text-xs font-bold uppercase ${selectedRecord.badgeType === 'out' ? 'text-rose-400' : selectedRecord.badgeType === 'in' ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selectedRecord.status}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <TouchableOpacity
                  className="mt-6 bg-slate-800 border border-slate-700 rounded-xl py-3.5 items-center justify-center flex-row"
                  activeOpacity={0.7}
                  onPress={() => {
                    setModalVisible(false);
                    setSelectedRecord(null);
                  }}
                >
                  <Text className="text-white font-bold">Close Details</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* NEW PRE-REGISTRATION MODAL (MATCHING SCREENSHOT) */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isCreatePreRegModalVisible}
        onRequestClose={() => {
          setShowPurposeDropdown(false);
          setShowHostDropdown(false);
          setIsCreatePreRegModalVisible(false);
        }}
      >
        <View className="flex-1 justify-center items-center bg-black/80 px-4">
          <View className="bg-[#0f172a] w-full rounded-2xl border border-slate-800 p-5 shadow-2xl max-h-[90%]">
            {/* Header */}
            <View className="flex-row justify-between items-center mb-4 border-b border-slate-800/80 pb-3">
              <Text className="text-[#eab308] text-lg font-bold">New Pre-Registration</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  setShowPurposeDropdown(false);
                  setShowHostDropdown(false);
                  setIsCreatePreRegModalVisible(false);
                }}
                className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800/80 items-center justify-center"
              >
                <X size={16} color="#cbd5e1" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} className="mb-2">
              {/* Visitor Name with strict alphabetic validation (Item 5) */}
              <View className="mb-3.5">
                <Text className="text-white text-xs font-bold mb-1.5">
                  Visitor Name <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  placeholder="Enter visitor name (letters only)"
                  placeholderTextColor="#64748b"
                  value={newVisitorName}
                  onChangeText={(text) => {
                    const filtered = text.replace(/[^a-zA-Z\s]/g, '');
                    setNewVisitorName(filtered);
                  }}
                  autoCapitalize="words"
                  className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-3 text-white text-sm"
                />
                <Text className="text-slate-500 text-[10px] mt-1">
                  Only alphabetic letters and spaces allowed (no numbers or symbols).
                </Text>
              </View>

              {/* Mobile Number */}
              <View className="mb-3.5">
                <Text className="text-white text-xs font-bold mb-1.5">
                  Mobile Number <Text className="text-red-500">*</Text>
                </Text>
                <View className="flex-row">
                  <View className="bg-[#0b1121] border border-slate-800 px-3.5 py-3 rounded-xl mr-2 justify-center items-center">
                    <Text className="text-white font-bold text-sm">+91</Text>
                  </View>
                  <TextInput
                    placeholder="10-digit mobile number"
                    placeholderTextColor="#64748b"
                    value={newMobileNumber}
                    onChangeText={setNewMobileNumber}
                    keyboardType="phone-pad"
                    maxLength={10}
                    className="flex-1 bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-3 text-white text-sm"
                  />
                </View>
              </View>

              {/* Purpose of Visit */}
              <View className="mb-3.5">
                <Text className="text-white text-xs font-bold mb-1.5">
                  Purpose of Visit <Text className="text-red-500">*</Text>
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setShowPurposeDropdown(!showPurposeDropdown);
                    setShowHostDropdown(false);
                  }}
                  className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-3 flex-row items-center justify-between"
                >
                  <Text className={newPurpose ? "text-white text-sm" : "text-[#64748b] text-sm"}>
                    {newPurpose || "Select purpose of visit"}
                  </Text>
                  <ChevronDown size={16} color="#94a3b8" />
                </TouchableOpacity>

                {showPurposeDropdown && (
                  <View className="bg-[#0b1121] border border-slate-700 rounded-xl mt-1.5 overflow-hidden">
                    {['Meeting', 'Delivery', 'Interview', 'Vendor Meeting', 'Audit', 'Maintenance', 'Training', 'Other'].map((p) => (
                      <TouchableOpacity
                        key={p}
                        activeOpacity={0.7}
                        onPress={() => {
                          setNewPurpose(p);
                          setShowPurposeDropdown(false);
                        }}
                        className={`px-3.5 py-2.5 border-b border-slate-800/60 ${newPurpose === p ? 'bg-amber-500/20' : 'bg-transparent'}`}
                      >
                        <Text className={`text-xs ${newPurpose === p ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>
                          {p}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Person to Meet */}
              <View className="mb-3.5">
                <Text className="text-white text-xs font-bold mb-1.5">
                  Person to Meet <Text className="text-red-500">*</Text>
                </Text>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => {
                    setShowHostDropdown(!showHostDropdown);
                    setShowPurposeDropdown(false);
                  }}
                  className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-3 flex-row items-center justify-between"
                >
                  <Text className={newPersonToMeet ? "text-white text-sm" : "text-[#64748b] text-sm"}>
                    {newPersonToMeet || "Select Employee"}
                  </Text>
                  <ChevronDown size={16} color="#94a3b8" />
                </TouchableOpacity>

                {showHostDropdown && (
                  <View className="bg-[#0b1121] border border-slate-700 rounded-xl mt-1.5 max-h-44 overflow-hidden">
                    <ScrollView nestedScrollEnabled={true}>
                      {(hostsList.length > 0 ? hostsList : [
                        { full_name: 'Siddhesh Gunwant' },
                        { full_name: 'Avinash Jathar' },
                        { full_name: 'Omkar Shitole' },
                        { full_name: 'Sahil Ghadge' },
                        { full_name: 'Nilesh Jare' },
                        { full_name: 'Pratibha Thakur' }
                      ]).map((h, idx) => {
                        const hostName = (h.full_name || h.name || '').trim();
                        if (!hostName) return null;
                        return (
                          <TouchableOpacity
                            key={idx}
                            activeOpacity={0.7}
                            onPress={() => {
                              setNewPersonToMeet(hostName);
                              setShowHostDropdown(false);
                            }}
                            className={`px-3.5 py-2.5 border-b border-slate-800/60 ${newPersonToMeet === hostName ? 'bg-blue-600/20' : 'bg-transparent'}`}
                          >
                            <Text className={`text-xs ${newPersonToMeet === hostName ? 'text-blue-400 font-bold' : 'text-slate-300'}`}>
                              {hostName}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </View>
                )}
              </View>

              {/* Date of Visit */}
              <View className="mb-4">
                <Text className="text-white text-xs font-bold mb-1.5">
                  Date of Visit <Text className="text-red-500">*</Text>
                </Text>
                <View className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-3 flex-row items-center justify-between">
                  <TextInput
                    placeholder="dd-mm-yyyy"
                    placeholderTextColor="#64748b"
                    value={newDateOfVisit}
                    onChangeText={setNewDateOfVisit}
                    className="text-white text-sm flex-1 py-0 mr-2"
                  />
                  <Calendar size={16} color="#94a3b8" />
                </View>
              </View>
            </ScrollView>

            {/* Actions */}
            <View className="flex-row gap-3 pt-3 border-t border-slate-800/80">
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  setShowPurposeDropdown(false);
                  setShowHostDropdown(false);
                  setIsCreatePreRegModalVisible(false);
                }}
                className="bg-[#162033] border border-[#2b3c5a] px-5 py-3 rounded-xl items-center justify-center"
              >
                <Text className="text-white font-bold text-sm">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleCreatePreRegistration}
                disabled={submittingPreReg}
                className="flex-1 bg-[#d97706] rounded-xl py-3 items-center justify-center flex-row shadow-lg shadow-amber-950"
              >
                {submittingPreReg ? (
                  <ActivityIndicator size="small" color="#000000" />
                ) : (
                  <>
                    <Send size={15} color="#000000" style={{ marginRight: 6 }} />
                    <Text className="text-black font-extrabold text-sm">Create Pre-Registration</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ======================================================== */}
      {/* 3. CREATE VISITOR PASS OVERLAY (Triggered by 'Generate Pass') */}
      {/* Uses in-tree overlay to prevent Android Dialog touch freeze on ImagePicker return */}
      {/* ======================================================== */}
      {isCreatePassModalVisible && (
        <View
          style={[StyleSheet.absoluteFillObject, { zIndex: 9999, elevation: 9999, backgroundColor: 'rgba(0, 0, 0, 0.88)' }]}
          className="justify-center items-center px-3 py-4"
        >
          <View style={{ width: '100%', height: '92%', maxHeight: '92%', backgroundColor: '#0f172a', borderRadius: 16, borderWidth: 1, borderColor: '#1e293b', padding: 14, display: 'flex', flexDirection: 'column' }}>
            
            {/* Header */}
            <View className="flex-row justify-between items-center mb-3 border-b border-slate-800/80 pb-2.5">
              <Text className="text-[#f59e0b] text-base font-extrabold tracking-wide">
                Create Visitor Pass
              </Text>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  if (!issuingPass) setIsCreatePassModalVisible(false);
                }}
                className="w-8 h-8 rounded-full border border-slate-700 bg-slate-800/80 items-center justify-center"
              >
                <X size={16} color="#cbd5e1" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={true} style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }}>
              
              {/* Top Sub-tabs: Profile Photo * vs Scan Document */}
              <View className="flex-row gap-2 mb-3">
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setPassModalActiveTab('photo')}
                  className={`px-3 py-1.5 rounded-lg flex-row items-center border ${
                    passModalActiveTab === 'photo'
                      ? 'bg-amber-600/20 border-amber-500'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <Briefcase size={12} color={passModalActiveTab === 'photo' ? '#f59e0b' : '#94a3b8'} style={{ marginRight: 6 }} />
                  <Text className={`text-xs font-bold ${passModalActiveTab === 'photo' ? 'text-amber-400' : 'text-slate-400'}`}>
                    Profile Photo *
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setPassModalActiveTab('doc')}
                  className={`px-3 py-1.5 rounded-lg flex-row items-center border ${
                    passModalActiveTab === 'doc'
                      ? 'bg-amber-600/20 border-amber-500'
                      : 'bg-slate-900 border-slate-800'
                  }`}
                >
                  <FileText size={12} color={passModalActiveTab === 'doc' ? '#f59e0b' : '#94a3b8'} style={{ marginRight: 6 }} />
                  <Text className={`text-xs font-bold ${passModalActiveTab === 'doc' ? 'text-amber-400' : 'text-slate-400'}`}>
                    Scan Document
                  </Text>
                </TouchableOpacity>
              </View>

              {/* LIVE CAMERA / UPLOAD BOX */}
              <View className="bg-[#0b1121] rounded-xl border border-slate-800 p-3 mb-3">
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-white text-xs font-bold tracking-wider">
                    LIVE CAMERA / UPLOAD <Text className="text-red-500">*</Text>
                  </Text>
                  <View className="bg-red-950/80 border border-red-800/80 px-2 py-0.5 rounded">
                    <Text className="text-red-400 text-[10px] font-bold">Mandatory</Text>
                  </View>
                </View>

                {/* Photo Display / Action Card */}
                {passPhotoUri ? (
                  <View className="items-center justify-center py-2">
                    <View style={{ width: 112, height: 112, borderRadius: 12, overflow: 'hidden', borderWidth: 2, borderColor: '#10b981', marginBottom: 8, backgroundColor: '#000000' }}>
                      <Image
                        key={`pass_large_${passPhotoUri}`}
                        source={{ uri: passPhotoUri }}
                        style={{ width: 112, height: 112 }}
                        resizeMode="cover"
                      />
                    </View>
                    <View className="flex-row items-center mb-2">
                      <CheckCircle2 size={13} color="#10b981" style={{ marginRight: 4 }} />
                      <Text className="text-emerald-400 text-xs font-bold">Photo Attached for Verification</Text>
                    </View>
                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={handleTakePassPhoto}
                        className="px-3 py-1.5 bg-slate-800 rounded-lg border border-slate-700 flex-row items-center"
                      >
                        <Camera size={12} color="#cbd5e1" style={{ marginRight: 4 }} />
                        <Text className="text-slate-200 text-xs font-bold">Retake</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={handlePickPassPhoto}
                        className="px-3 py-1.5 bg-slate-800 rounded-lg border border-slate-700 flex-row items-center"
                      >
                        <Upload size={12} color="#cbd5e1" style={{ marginRight: 4 }} />
                        <Text className="text-slate-200 text-xs font-bold">Upload Different</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View className="items-center justify-center py-3">
                    <View className="bg-[#1f1213] border border-rose-900/60 rounded-xl p-3 w-full items-center mb-3">
                      <Camera size={26} color="#f43f5e" style={{ marginBottom: 4 }} />
                      <Text className="text-rose-400 text-xs font-bold">Camera Ready</Text>
                      <Text className="text-slate-400 text-[10px] text-center mt-0.5">
                        Capture face photo or select from gallery for ID badge
                      </Text>
                    </View>
                    <View className="flex-row gap-2 w-full">
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={handleTakePassPhoto}
                        className="flex-1 bg-amber-600/90 py-2 rounded-xl border border-amber-500/60 flex-row items-center justify-center"
                      >
                        <Camera size={14} color="#000000" style={{ marginRight: 6 }} />
                        <Text className="text-black font-extrabold text-xs">Take Photo</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={handlePickPassPhoto}
                        className="flex-1 bg-slate-800 py-2 rounded-xl border border-slate-700 flex-row items-center justify-center"
                      >
                        <Upload size={14} color="#ffffff" style={{ marginRight: 6 }} />
                        <Text className="text-white font-bold text-xs">Upload Photo</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                <View className="mt-2 pt-2 border-t border-slate-800/80 flex-row items-center">
                  <AlertCircle size={11} color="#f87171" style={{ marginRight: 4 }} />
                  <Text className="text-rose-400 text-[10px] flex-1">
                    Visitor photo is mandatory for face verification and pass creation.
                  </Text>
                </View>
              </View>

              {/* LIVE TICKET / PASS PREVIEW CARD (Matching Web Screenshot) */}
              <View className="bg-white rounded-xl p-3 mb-4 border border-slate-300 shadow-md">
                <View className="flex-row justify-between items-start border-b border-slate-200 pb-2 mb-2">
                  <View className="flex-1 pr-2">
                    <Text className="text-slate-900 font-extrabold text-xs mb-0.5">
                      Welcome to Rajyug!
                    </Text>
                    <Text className="text-slate-500 text-[9px] italic mb-1">
                      Please read following instructions:
                    </Text>
                    <Text className="text-slate-600 text-[8px] leading-3">
                      • Abide by factory safety rules displayed at security gate.
                    </Text>
                    <Text className="text-slate-600 text-[8px] leading-3">
                      • Keep materials endorsed by security.
                    </Text>
                    <Text className="text-slate-600 text-[8px] leading-3">
                      • Produce pass on demand by security officers.
                    </Text>
                    <Text className="text-slate-600 text-[8px] leading-3">
                      • In Emergency dial 9 or report to nearest assembly point.
                    </Text>
                  </View>

                  <View className="items-end">
                    <Text className="text-slate-950 font-black text-sm">Rajyug</Text>
                    <Text className="text-slate-500 text-[7px] text-right mb-1">
                      512, 5th Floor, City Ave, Wakad, Pune
                    </Text>
                    <View style={{ width: 56, height: 56, borderRadius: 8, borderWidth: 1.5, borderColor: passPhotoUri ? '#10b981' : '#cbd5e1', backgroundColor: '#f1f5f9', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
                      {passPhotoUri ? (
                        <Image
                          key={`pass_small_${passPhotoUri}`}
                          source={{ uri: passPhotoUri }}
                          style={{ width: 56, height: 56 }}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                          <User size={22} color="#94a3b8" />
                          <Text style={{ fontSize: 7, color: '#94a3b8', fontWeight: 'bold', marginTop: 1 }}>PHOTO</Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>

                {/* Pass Ticket Data Rows */}
                <View className="gap-1">
                  <View className="flex-row">
                    <Text className="text-slate-500 text-[9px] font-bold w-24">Visitor Name :</Text>
                    <Text className="text-slate-900 text-[9px] font-bold flex-1" numberOfLines={1}>
                      {passVisitorName || 'Visitor'}
                    </Text>
                  </View>
                  <View className="flex-row">
                    <Text className="text-slate-500 text-[9px] font-bold w-24">Person To Meet :</Text>
                    <Text className="text-slate-900 text-[9px] font-bold flex-1" numberOfLines={1}>
                      {passPersonToMeet || 'Employee'}
                    </Text>
                  </View>
                  <View className="flex-row">
                    <Text className="text-slate-500 text-[9px] font-bold w-24">Purpose of Visit :</Text>
                    <Text className="text-slate-900 text-[9px] font-bold flex-1" numberOfLines={1}>
                      {passPurpose || 'Meeting'}
                    </Text>
                  </View>
                  <View className="flex-row">
                    <Text className="text-slate-500 text-[9px] font-bold w-24">Valid Date :</Text>
                    <Text className="text-slate-900 text-[9px] font-semibold flex-1">
                      {passDateOfVisit || getTodayDMY()}
                    </Text>
                  </View>
                </View>
              </View>

              {/* VISITOR INFORMATION FORM FIELDS */}
              <View className="mb-2">
                <Text className="text-slate-400 text-xs font-bold tracking-wider uppercase mb-2.5">
                  VISITOR INFORMATION
                </Text>

                {/* Visitor Name */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">
                    VISITOR NAME <Text className="text-red-500">*</Text>
                  </Text>
                  <TextInput
                    placeholder="Enter visitor name (letters only)"
                    placeholderTextColor="#64748b"
                    value={passVisitorName}
                    onChangeText={(text) => {
                      const filtered = text.replace(/[^a-zA-Z\s]/g, '');
                      setPassVisitorName(filtered);
                    }}
                    autoCapitalize="words"
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm"
                  />
                </View>

                {/* Company Name */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">
                    COMPANY NAME
                  </Text>
                  <TextInput
                    placeholder="Enter company name (max 50 chars)"
                    placeholderTextColor="#64748b"
                    value={passCompanyName}
                    onChangeText={setPassCompanyName}
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm"
                  />
                </View>

                {/* Mobile Number */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">
                    MOBILE NUMBER <Text className="text-red-500">*</Text>
                  </Text>
                  <TextInput
                    placeholder="10-digit mobile number"
                    placeholderTextColor="#64748b"
                    value={passMobileNumber}
                    onChangeText={setPassMobileNumber}
                    keyboardType="phone-pad"
                    maxLength={10}
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm"
                  />
                </View>

                {/* Person to Meet */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">
                    PERSON TO MEET <Text className="text-red-500">*</Text>
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowPassHostDropdown(!showPassHostDropdown);
                      setShowPassPurposeDropdown(false);
                      setShowPassDocTypeDropdown(false);
                    }}
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 flex-row items-center justify-between"
                  >
                    <Text className={passPersonToMeet ? "text-white text-sm" : "text-[#64748b] text-sm"}>
                      {passPersonToMeet || "Select Employee"}
                    </Text>
                    <ChevronDown size={16} color="#94a3b8" />
                  </TouchableOpacity>

                  {showPassHostDropdown && (
                    <View className="bg-[#0b1121] border border-slate-700 rounded-xl mt-1 max-h-40 overflow-hidden">
                      <ScrollView nestedScrollEnabled={true}>
                        {(hostsList.length > 0 ? hostsList : [
                          { employee_id: '6', full_name: 'Siddhesh Gunwant' },
                          { employee_id: '2', full_name: 'Nilesh Jare' },
                          { employee_id: '5', full_name: 'Avinash Jathar' },
                          { employee_id: '4', full_name: 'Omkar Shitole' },
                          { employee_id: '3', full_name: 'Sahil Ghadge' },
                          { employee_id: '1', full_name: 'Pratibha Thakur' }
                        ]).map((h, idx) => {
                          const hostName = (h.full_name || h.name || '').trim();
                          if (!hostName) return null;
                          return (
                            <TouchableOpacity
                              key={idx}
                              activeOpacity={0.7}
                              onPress={() => {
                                setPassPersonToMeet(hostName);
                                setPassPersonToMeetId(h.employee_id || '');
                                setShowPassHostDropdown(false);
                              }}
                              className={`px-3.5 py-2 border-b border-slate-800/60 ${passPersonToMeet === hostName ? 'bg-blue-600/20' : 'bg-transparent'}`}
                            >
                              <Text className={`text-xs ${passPersonToMeet === hostName ? 'text-blue-400 font-bold' : 'text-slate-300'}`}>
                                {hostName}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </View>
                  )}
                </View>

                {/* Purpose of Visit */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">
                    PURPOSE OF VISIT <Text className="text-red-500">*</Text>
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowPassPurposeDropdown(!showPassPurposeDropdown);
                      setShowPassHostDropdown(false);
                      setShowPassDocTypeDropdown(false);
                    }}
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 flex-row items-center justify-between"
                  >
                    <Text className={passPurpose ? "text-white text-sm" : "text-[#64748b] text-sm"}>
                      {passPurpose || "Select purpose"}
                    </Text>
                    <ChevronDown size={16} color="#94a3b8" />
                  </TouchableOpacity>

                  {showPassPurposeDropdown && (
                    <View className="bg-[#0b1121] border border-slate-700 rounded-xl mt-1 overflow-hidden">
                      {['Meeting', 'Delivery', 'Interview', 'Vendor Meeting', 'Audit', 'Maintenance', 'Training', 'Other'].map((p) => (
                        <TouchableOpacity
                          key={p}
                          activeOpacity={0.7}
                          onPress={() => {
                            setPassPurpose(p);
                            setShowPassPurposeDropdown(false);
                          }}
                          className={`px-3.5 py-2 border-b border-slate-800/60 ${passPurpose === p ? 'bg-amber-500/20' : 'bg-transparent'}`}
                        >
                          <Text className={`text-xs ${passPurpose === p ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>
                            {p}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                {/* Date of Visit */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">
                    DATE OF VISIT <Text className="text-red-500">*</Text>
                  </Text>
                  <View className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 flex-row items-center justify-between">
                    <TextInput
                      placeholder="dd-mm-yyyy"
                      placeholderTextColor="#64748b"
                      value={passDateOfVisit}
                      onChangeText={setPassDateOfVisit}
                      className="text-white text-sm flex-1 py-0 mr-2"
                    />
                    <Calendar size={16} color="#94a3b8" />
                  </View>
                </View>

                {/* Document Type & Number (Optional from screenshot) */}
                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">DOCUMENT TYPE</Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => {
                      setShowPassDocTypeDropdown(!showPassDocTypeDropdown);
                      setShowPassPurposeDropdown(false);
                      setShowPassHostDropdown(false);
                    }}
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 flex-row items-center justify-between"
                  >
                    <Text className="text-white text-sm">
                      {passDocType || "Select document type"}
                    </Text>
                    <ChevronDown size={16} color="#94a3b8" />
                  </TouchableOpacity>

                  {showPassDocTypeDropdown && (
                    <View className="bg-[#0b1121] border border-slate-700 rounded-xl mt-1 overflow-hidden">
                      {['Aadhaar Card', 'PAN Card', 'Driving License', 'Passport', 'Other'].map((doc) => (
                        <TouchableOpacity
                          key={doc}
                          activeOpacity={0.7}
                          onPress={() => {
                            setPassDocType(doc);
                            setShowPassDocTypeDropdown(false);
                          }}
                          className={`px-3.5 py-2 border-b border-slate-800/60 ${passDocType === doc ? 'bg-amber-500/20' : 'bg-transparent'}`}
                        >
                          <Text className={`text-xs ${passDocType === doc ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>
                            {doc}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <View className="mb-3">
                  <Text className="text-white text-xs font-bold mb-1">DOCUMENT NUMBER</Text>
                  <TextInput
                    placeholder="Enter document number (max 15 chars)"
                    placeholderTextColor="#64748b"
                    value={passDocNumber}
                    onChangeText={setPassDocNumber}
                    maxLength={15}
                    className="bg-[#0b1121] border border-slate-800 rounded-xl px-3.5 py-2.5 text-white text-sm"
                  />
                </View>
              </View>
            </ScrollView>

            {/* Bottom Actions Bar */}
            <View style={{ flexDirection: 'row', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#1e293b' }}>
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                  if (!issuingPass) setIsCreatePassModalVisible(false);
                }}
                disabled={issuingPass}
                className="bg-[#162033] border border-[#2b3c5a] px-5 py-3.5 rounded-xl items-center justify-center"
              >
                <Text className="text-white font-bold text-sm">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleSaveAndIssuePass}
                disabled={issuingPass}
                className="flex-1 bg-[#d97706] rounded-xl py-3.5 items-center justify-center flex-row shadow-lg shadow-amber-950"
              >
                {issuingPass ? (
                  <ActivityIndicator size="small" color="#000000" />
                ) : (
                  <>
                    <CheckCircle2 size={16} color="#000000" style={{ marginRight: 6 }} />
                    <Text className="text-black font-extrabold text-sm">Save & Issue Pass</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
