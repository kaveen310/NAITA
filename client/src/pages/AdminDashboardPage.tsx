import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Building2,
  Newspaper,
  Download,
  ClipboardList,
  Shield,
  Languages,
  LogOut,
  CheckCircle2,
  Plus,
  MessageSquare,
  FileDown,
  Search,
  Eye,
  Trash2,
  KeyRound,
  SlidersHorizontal,
  UserPlus,
  X,
  Power,
  Edit3,
  RefreshCw,
  Upload,
  Image as ImageIcon,
  MapPin,
} from 'lucide-react';
import { SeoHead } from '../components/layout/SeoHead';
import { VerifiedBlueTick } from '../components/common/VerificationBadge';
import { api, getAuthToken, setAuthToken } from '../services/api';
import { AdminUser, CourseCategory } from '../types';

type Tab =
  | 'overview'
  | 'applications'
  | 'courses'
  | 'institutions'
  | 'profiles'
  | 'news'
  | 'inquiries'
  | 'settings'
  | 'translations'
  | 'security';

const STATUS_OPTIONS = [
  'Submitted',
  'Under Review',
  'Additional Information Required',
  'Shortlisted',
  'Selected',
  'Rejected',
  'Approved',
  'Enrolled',
];

const SRI_LANKA_DISTRICTS = [
  'Ampara', 'Anuradhapura', 'Badulla', 'Batticaloa', 'Colombo',
  'Galle', 'Gampaha', 'Hambantota', 'Jaffna', 'Kalutara',
  'Kandy', 'Kegalle', 'Kilinochchi', 'Kurunegala', 'Mannar',
  'Matale', 'Matara', 'Monaragala', 'Mullaitivu', 'Nuwara Eliya',
  'Polonnaruwa', 'Puttalam', 'Ratnapura', 'Trincomalee', 'Vavuniya',
];

const STATUS_BADGE: Record<string, string> = {
  Submitted: 'bg-blue-50 text-blue-800 border-blue-200',
  'Under Review': 'bg-amber-50 text-amber-800 border-amber-200',
  'Additional Information Required': 'bg-orange-50 text-orange-800 border-orange-200',
  Shortlisted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Selected: 'bg-teal-50 text-teal-800 border-teal-200',
  Approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Enrolled: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Rejected: 'bg-red-50 text-red-800 border-red-200',
};

const PROFILE_GROUPS = [
  { id: 'all', label: 'All Members' },
  { id: 'oversight', label: 'Ministerial Oversight' },
  { id: 'board', label: 'Board of Management' },
  { id: 'executive', label: 'Executive (DG)' },
  { id: 'director', label: 'Directors' },
  { id: 'assistant_director', label: 'Assistant Directors' },
  { id: 'officer', label: 'Other Officers' },
];

const DEFAULT_AVATAR = '/naita-assets/images/default-avatar.jpg';

const BLANK_STUDENT = {
  courseId: '',
  district: 'Colombo',
  institutionName: 'NAITA Head Office / Regional Centre',
  fullName: '',
  dateOfBirth: '2003-01-01',
  nationality: 'Sri Lankan',
  nicOrPassport: '',
  gender: 'Male',
  permanentAddress: '',
  mobile: '',
  email: '',
  educationLevel: 'G.C.E. O/L',
  olResults: '',
  alResults: '',
  relevantExperience: '',
  preferredSchedule: 'Full-time (Weekdays)',
  additionalInfo: '',
  status: 'Submitted',
  statusNotes: 'Registered via Staff Portal',
};

const BLANK_COURSE = {
  code: '',
  title: '',
  title_si: '',
  title_ta: '',
  category_id: 1,
  nvq_level: 'nvq4',
  training_type: 'ebt',
  study_mode: 'Full-time',
  duration_display: '12 Months',
  is_free: false,
  fee_verified: false,
  fee_amount: '',
  fee_display: '',
  registration_fee_display: '',
  exam_fee_display: '',
  materials_fee_display: '',
  installment_info: '',
  certification: 'National Vocational Qualification (NVQ)',
  description: '',
  description_si: '',
  description_ta: '',
  thumbnail: '',
  background_image: '',
  syllabus_url: '',
  available_districts_text: 'All Districts',
  features_text: '',
  requirements_text: '',
  local_careers_text: '',
  international_careers_text: '',
  application_open: true,
  current_intake: '2026 Intake',
  is_active: true,
};

const BLANK_INSTITUTION = {
  name: '',
  name_si: '',
  name_ta: '',
  institution_type: 'Training Centre',
  district: 'Colombo',
  city: '',
  address: '',
  email: '',
  website: '',
  phone1: '',
  phone2: '',
  google_map_link: '',
  latitude: '',
  longitude: '',
  head_name: '',
  head_position: 'Officer in Charge',
  opening_hours: 'Weekdays: 8:30 AM - 4:15 PM',
  facilities_text: '',
  image_url: '',
  verification_status: 'verified',
  display_order: 50,
  is_active: true,
};

const BLANK_PROFILE = {
  group_type: 'board',
  role_title: '',
  name: '',
  designation: '',
  department: '',
  responsibilities: '',
  email: '',
  phone1: '',
  phone2: '',
  profile_pic_url: '',
  bio: '',
  appointment_info: '',
  is_vacant: false,
  verification_status: 'verified',
  display_order: 20,
};

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [tab, setTab] = useState<Tab>('overview');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [loadingTab, setLoadingTab] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Data states
  const [overview, setOverview] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [news, setNews] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<{ contactInquiries: any[]; partnerInquiries: any[] }>({
    contactInquiries: [],
    partnerInquiries: [],
  });
  const [usersData, setUsersData] = useState<{ users: any[]; roles: any[] }>({ users: [], roles: [] });
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Applications interactive state
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('ALL');
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [newStudent, setNewStudent] = useState<any>(BLANK_STUDENT);
  const [modalStatus, setModalStatus] = useState('Submitted');
  const [modalNotes, setModalNotes] = useState('');

  // Course filtering / editing / creation state
  const [courseSearch, setCourseSearch] = useState('');
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [isNewCourseModal, setIsNewCourseModal] = useState(false);

  // Institution & Profile search / modal states
  const [instSearch, setInstSearch] = useState('');
  const [editingInst, setEditingInst] = useState<any>(null);
  const [isNewInstModal, setIsNewInstModal] = useState(false);

  const [profileGroupFilter, setProfileGroupFilter] = useState('all');
  const [profileSearch, setProfileSearch] = useState('');
  const [editingProfile, setEditingProfile] = useState<any>(null);
  const [isNewProfileModal, setIsNewProfileModal] = useState(false);

  // Inquiries filter
  const [inquirySearch, setInquirySearch] = useState('');

  // News & Download creation state
  const [newPost, setNewPost] = useState({ title: '', post_type: 'NW', content: '' });
  const [newDownload, setNewDownload] = useState({
    title: '',
    category: 'Publications & Notices',
    language: 'English',
    file_url: '',
  });

  // Portal Settings & Stats state
  const [statsSettings, setStatsSettings] = useState<any>({
    active_learners: 24476,
    total_courses: 142,
    proud_graduates: 17765,
    current_year: 2026,
    popular_courses: [],
  });
  const [contactSettings, setContactSettings] = useState<any>({
    organization: 'National Apprentice and Industrial Training Authority (NAITA)',
    address: '',
    telephone: '',
    telephone_alt: '',
    fax: '',
    email: '',
    working_hours: '',
    youtube_video_id: '',
    social: {},
  });
  const [qualityPolicySettings, setQualityPolicySettings] = useState<any>({ content: '' });

  // Translation override state
  const [transForm, setTransForm] = useState({ lang: 'si' as 'en' | 'si' | 'ta', nsKey: 'hero.badge', value: '' });

  // Staff / User creation & management state
  const [newUser, setNewUser] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    roleName: 'District Student Manager',
    department: '',
    assignedDistrict: '',
    assignedInstitutionId: '' as string | number,
  });
  const [districtManagers, setDistrictManagers] = useState<any[]>([]);
  const [permissionAreas, setPermissionAreas] = useState<{ key: string; label: string; area: string }[]>([]);
  const [newRole, setNewRole] = useState<{ name: string; description: string; permissions: string[] }>({
    name: '',
    description: '',
    permissions: ['applications:read'],
  });
  const [rolePermsDraft, setRolePermsDraft] = useState<Record<string, { description: string; permissions: string[] }>>({});
  const [assigningApp, setAssigningApp] = useState<any | null>(null);
  const [assignForm, setAssignForm] = useState({
    assignedDistrict: '',
    assignedInstitutionId: '' as string | number,
    assignedManagerId: '' as string | number,
  });
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [resetPwUser, setResetPwUser] = useState<{ id: number; name: string; password: string } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigate('/admin/login');
      return;
    }
    api
      .getMe()
      .then((res) => {
        setUser(res.user);
        api.getCategories().then(setCategories).catch(() => {});
        loadTab('overview');
      })
      .catch(() => {
        setAuthToken(null);
        navigate('/admin/login');
      });
  }, [navigate]);

  const loadTab = async (nextTab: Tab) => {
    setTab(nextTab);
    setError('');
    setLoadingTab(true);
    try {
      if (nextTab === 'overview') setOverview(await api.adminOverview());
      else if (nextTab === 'applications') {
        const [apps, crs, insts, mgrs] = await Promise.all([
          api.adminGetApplications(),
          courses.length ? Promise.resolve(courses) : api.adminGetCourses().catch(() => []),
          institutions.length ? Promise.resolve(institutions) : api.adminGetInstitutions().catch(() => []),
          api.adminGetDistrictManagers().catch(() => []),
        ]);
        setApplications(apps);
        if (crs.length) setCourses(crs);
        if (insts.length) setInstitutions(insts);
        setDistrictManagers(mgrs);
      } else if (nextTab === 'courses') {
        const [crs, cats] = await Promise.all([
          api.adminGetCourses(),
          categories.length ? Promise.resolve(categories) : api.getCategories().catch(() => []),
        ]);
        setCourses(crs);
        if (cats.length) setCategories(cats);
      } else if (nextTab === 'institutions') setInstitutions(await api.adminGetInstitutions());
      else if (nextTab === 'profiles') setProfiles(await api.adminGetProfiles());
      else if (nextTab === 'news') setNews(await api.adminGetNews());
      else if (nextTab === 'inquiries') setInquiries(await api.adminGetInquiries());
      else if (nextTab === 'settings') {
        const [statsRes, contactRes, qpRes] = await Promise.all([
          api.adminGetSetting('dashboard_stats'),
          api.adminGetSetting('contact_info'),
          api.adminGetSetting('quality_policy'),
        ]);
        if (statsRes && Object.keys(statsRes).length > 0) setStatsSettings(statsRes);
        if (contactRes && Object.keys(contactRes).length > 0) setContactSettings(contactRes);
        if (qpRes && Object.keys(qpRes).length > 0) setQualityPolicySettings(qpRes);
      } else if (nextTab === 'security') {
        const [uRes, logs, insts] = await Promise.all([
          user?.role === 'Super Administrator'
            ? api.adminGetUsers()
            : Promise.resolve({ users: [], roles: [], permissionAreas: [] }),
          api.adminGetAuditLogs().catch(() => []),
          institutions.length ? Promise.resolve(institutions) : api.adminGetInstitutions().catch(() => []),
        ]);
        setUsersData({ users: uRes.users || [], roles: uRes.roles || [] });
        setPermissionAreas(uRes.permissionAreas || []);
        setRolePermsDraft({});
        setAuditLogs(logs);
        if (insts.length) setInstitutions(insts);
      }
    } catch (err: any) {
      setError(err.message || 'Permission denied or failed to load data.');
    } finally {
      setLoadingTab(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    navigate('/admin/login');
  };

  const uploadAdminImage = async (file: File, onUrl: (url: string) => void) => {
    setUploadingImage(true);
    setError('');
    try {
      const res = await api.adminUploadImage(file);
      onUrl(res.url);
      notify('Image uploaded securely.');
    } catch (err: any) {
      setError(err.message || 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  // --- Student / Application Actions ---
  const openApplicationDetails = (app: any) => {
    setSelectedApp(app);
    setEditingStudent(null);
    setModalStatus(app.status || 'Submitted');
    setModalNotes(app.status_notes || '');
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await api.adminCreateApplication(newStudent);
      notify(`Registered student application ${res.referenceNumber}`);
      setShowAddStudent(false);
      setNewStudent(BLANK_STUDENT);
      setApplications(await api.adminGetApplications());
    } catch (err: any) {
      setError(err.message || 'Failed to add student record');
    }
  };

  const handleSaveStudentEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setError('');
    try {
      await api.adminUpdateApplication(editingStudent.id, editingStudent);
      notify(`Updated student record ${editingStudent.reference_number}`);
      const refreshed = await api.adminGetApplications();
      setApplications(refreshed);
      const updated = refreshed.find((a) => a.id === editingStudent.id);
      if (updated) {
        setSelectedApp(updated);
        setModalStatus(updated.status);
        setModalNotes(updated.status_notes || '');
      }
      setEditingStudent(null);
    } catch (err: any) {
      setError(err.message || 'Failed to update student record');
    }
  };

  const handleDeleteStudent = async (app: any) => {
    if (!window.confirm(`Remove student record "${app.full_name}" (${app.reference_number})? This cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await api.adminDeleteApplication(app.id);
      notify(`Removed student record ${app.reference_number}`);
      if (selectedApp?.id === app.id) setSelectedApp(null);
      setApplications(await api.adminGetApplications());
    } catch (err: any) {
      setError(err.message || 'Failed to delete student record');
    }
  };

  const handleStatusUpdate = async (appId: number, status: string, notes: string) => {
    try {
      await api.adminUpdateApplicationStatus(appId, status, notes);
      notify(`Application status updated to "${status}"`);
      const refreshed = await api.adminGetApplications();
      setApplications(refreshed);
      if (selectedApp && selectedApp.id === appId) {
        const updated = refreshed.find((a) => a.id === appId);
        if (updated) setSelectedApp(updated);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDownloadApplicantDoc = async (docId: number, originalName: string) => {
    const token = getAuthToken();
    const res = await fetch(`/api/admin/applications/documents/${docId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setError('Unable to download document');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = originalName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportApplicationsCsv = () => {
    const headers = [
      'Reference Number',
      'Status',
      'Full Name',
      'NIC / Passport',
      'Date of Birth',
      'Gender',
      'Nationality',
      'Mobile',
      'Email',
      'District',
      'Permanent Address',
      'Course Title',
      'Institute',
      'Schedule',
      'Education Level',
      'O/L Results',
      'A/L Results',
      'Experience',
      'Additional Info',
      'Remarks',
      'Reviewed By',
      'Submitted At',
    ];
    const escapeCsv = (val: any) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredApplications.map((a) =>
      [
        a.reference_number,
        a.status,
        a.full_name,
        a.nic_or_passport,
        a.date_of_birth,
        a.gender,
        a.nationality,
        a.mobile,
        a.email,
        a.district,
        a.permanent_address,
        a.course_title,
        a.institution_name,
        a.preferred_schedule,
        a.education_level,
        a.ol_results,
        a.al_results,
        a.relevant_experience,
        a.additional_info,
        a.status_notes,
        a.reviewed_by,
        a.submitted_at,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvContent = [headers.map(escapeCsv).join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `naita-student-applications-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filteredApplications.length} application(s) to CSV.`);
  };

  // --- Filtered Lists ---
  const filteredApplications = useMemo(() => {
    const q = appSearch.trim().toLowerCase();
    return applications.filter((a) => {
      if (appStatusFilter !== 'ALL' && a.status !== appStatusFilter) return false;
      if (!q) return true;
      const hay = [
        a.reference_number,
        a.full_name,
        a.nic_or_passport,
        a.email,
        a.mobile,
        a.course_title,
        a.district,
        a.institution_name,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [applications, appSearch, appStatusFilter]);

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        (c.title || '').toLowerCase().includes(q) ||
        (c.code || '').toLowerCase().includes(q) ||
        (c.category_name || '').toLowerCase().includes(q)
    );
  }, [courses, courseSearch]);

  const filteredInstitutions = useMemo(() => {
    const q = instSearch.trim().toLowerCase();
    if (!q) return institutions;
    return institutions.filter(
      (i) =>
        (i.name || '').toLowerCase().includes(q) ||
        (i.district || '').toLowerCase().includes(q) ||
        (i.head_name || '').toLowerCase().includes(q) ||
        (i.institution_type || '').toLowerCase().includes(q)
    );
  }, [institutions, instSearch]);

  const filteredProfiles = useMemo(() => {
    const q = profileSearch.trim().toLowerCase();
    return profiles.filter((p) => {
      if (profileGroupFilter !== 'all' && p.group_type !== profileGroupFilter) return false;
      if (!q) return true;
      return [p.name, p.role_title, p.department, p.designation, p.email]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [profiles, profileGroupFilter, profileSearch]);

  const filteredContactInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    if (!q) return inquiries.contactInquiries;
    return inquiries.contactInquiries.filter((i) =>
      [i.full_name, i.email, i.subject, i.inquiry_type, i.message].join(' ').toLowerCase().includes(q)
    );
  }, [inquiries, inquirySearch]);

  const filteredPartnerInquiries = useMemo(() => {
    const q = inquirySearch.trim().toLowerCase();
    if (!q) return inquiries.partnerInquiries;
    return inquiries.partnerInquiries.filter((p) =>
      [p.organization_name, p.contact_person, p.industry_sector, p.collaboration_type, p.message]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [inquiries, inquirySearch]);

  // --- Course Actions ---
  const openEditCourse = (c: any) => {
    setIsNewCourseModal(false);
    setEditingCourse({
      ...c,
      available_districts_text: Array.isArray(c.available_districts) ? c.available_districts.join(', ') : 'All Districts',
      features_text: Array.isArray(c.features) ? c.features.join('\n') : '',
      requirements_text: Array.isArray(c.requirements) ? c.requirements.join('\n') : '',
      local_careers_text: Array.isArray(c.local_careers) ? c.local_careers.join('\n') : '',
      international_careers_text: Array.isArray(c.international_careers) ? c.international_careers.join('\n') : '',
    });
  };

  const handleSaveCourseModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    setError('');
    const splitLines = (txt: string) =>
      String(txt || '')
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

    const payload = {
      code: editingCourse.code,
      title: editingCourse.title,
      title_en: editingCourse.title,
      title_si: editingCourse.title_si,
      title_ta: editingCourse.title_ta,
      category_id: Number(editingCourse.category_id || 1),
      nvq_level: editingCourse.nvq_level,
      training_type: editingCourse.training_type,
      study_mode: editingCourse.study_mode,
      duration_display: editingCourse.duration_display,
      is_free: Boolean(editingCourse.is_free),
      fee_verified: Boolean(editingCourse.fee_verified),
      fee_amount: editingCourse.fee_amount,
      fee_display:
        editingCourse.fee_display?.trim() ||
        (editingCourse.fee_verified && editingCourse.fee_amount
          ? `Rs. ${Number(editingCourse.fee_amount).toLocaleString()}`
          : 'Course fee information is currently being updated. Please contact the relevant NAITA training centre.'),
      registration_fee_display: editingCourse.registration_fee_display,
      exam_fee_display: editingCourse.exam_fee_display,
      materials_fee_display: editingCourse.materials_fee_display,
      installment_info: editingCourse.installment_info,
      certification: editingCourse.certification,
      description: editingCourse.description,
      description_si: editingCourse.description_si,
      description_ta: editingCourse.description_ta,
      thumbnail: editingCourse.thumbnail || '',
      background_image: editingCourse.background_image || '',
      syllabus_url: editingCourse.syllabus_url || '',
      available_districts: splitLines(editingCourse.available_districts_text),
      features: String(editingCourse.features_text || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      requirements: String(editingCourse.requirements_text || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      local_careers: String(editingCourse.local_careers_text || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      international_careers: String(editingCourse.international_careers_text || '')
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      application_open: Boolean(editingCourse.application_open),
      current_intake: editingCourse.current_intake,
      is_active: editingCourse.is_active !== false && editingCourse.is_active !== 0,
    };

    try {
      if (isNewCourseModal) {
        await api.adminCreateCourse(payload);
        notify('New course added to official catalogue.');
      } else {
        await api.adminUpdateCourse(editingCourse.id, payload);
        notify('Course record updated and logged.');
      }
      setEditingCourse(null);
      setIsNewCourseModal(false);
      setCourses(await api.adminGetCourses());
    } catch (err: any) {
      setError(err.message || 'Failed to save course');
    }
  };

  const handleDeleteCourse = async (course: any) => {
    if (!window.confirm(`Delete or archive course "${course.title}" (${course.code})?`)) return;
    setError('');
    try {
      const res = await api.adminDeleteCourse(course.id);
      notify(res.archived ? `Archived course "${course.title}" (has existing student applications).` : `Deleted course "${course.title}".`);
      setCourses(await api.adminGetCourses());
    } catch (err: any) {
      setError(err.message);
    }
  };

  // --- Institution Actions ---
  const openEditInstitution = (ins: any) => {
    setIsNewInstModal(false);
    setEditingInst({
      ...ins,
      facilities_text: Array.isArray(ins.facilities) ? ins.facilities.join('\n') : '',
      is_active: ins.is_active !== 0,
    });
  };

  const handleSaveInstitutionModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInst) return;
    setError('');
    const facilities = String(editingInst.facilities_text || '')
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      ...editingInst,
      facilities,
      is_active: Boolean(editingInst.is_active),
    };
    try {
      if (isNewInstModal) {
        await api.adminCreateInstitution(payload);
        notify(`Added training institution "${editingInst.name}"`);
      } else {
        await api.adminUpdateInstitution(editingInst.id, payload);
        notify(`Updated institution "${editingInst.name}"`);
      }
      setEditingInst(null);
      setIsNewInstModal(false);
      setInstitutions(await api.adminGetInstitutions());
    } catch (err: any) {
      setError(err.message || 'Failed to save institution');
    }
  };

  const handleDeleteInstitution = async (ins: any) => {
    if (!window.confirm(`Remove institution "${ins.name}" (${ins.district})?`)) return;
    setError('');
    try {
      await api.adminDeleteInstitution(ins.id);
      notify(`Removed institution "${ins.name}"`);
      setInstitutions(await api.adminGetInstitutions());
    } catch (err: any) {
      setError(err.message);
    }
  };

  // --- Governance Profile Actions ---
  const handleSaveProfileModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    setError('');
    const payload = {
      ...editingProfile,
      is_vacant: Boolean(editingProfile.is_vacant) || String(editingProfile.name).toUpperCase().includes('VACANT'),
    };
    try {
      if (isNewProfileModal) {
        await api.adminCreateProfile(payload);
        notify(`Added member "${editingProfile.name}"`);
      } else {
        await api.adminUpdateProfile(editingProfile.id, payload);
        notify(`Updated profile "${editingProfile.name}"`);
      }
      setEditingProfile(null);
      setIsNewProfileModal(false);
      setProfiles(await api.adminGetProfiles());
    } catch (err: any) {
      setError(err.message || 'Failed to save profile');
    }
  };

  const handleToggleProfileVerify = async (p: any) => {
    setError('');
    const nextStatus = p.verification_status === 'verified' ? 'pending_verification' : 'verified';
    try {
      await api.adminUpdateProfile(p.id, { verification_status: nextStatus });
      notify(
        nextStatus === 'verified'
          ? `Verified "${p.name}" — blue tick badge now live.`
          : `Marked "${p.name}" as Bio / Term Pending Confirmation.`
      );
      setProfiles(await api.adminGetProfiles());
    } catch (err: any) {
      setError(err.message || 'Failed to update verification status');
    }
  };

  const handleDeleteProfile = async (p: any) => {
    if (!window.confirm(`Remove "${p.name}" (${p.role_title}) from governance profiles?`)) return;
    setError('');
    try {
      await api.adminDeleteProfile(p.id);
      notify(`Removed member "${p.name}"`);
      setProfiles(await api.adminGetProfiles());
    } catch (err: any) {
      setError(err.message);
    }
  };

  // --- Staff Management Actions ---
  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.adminCreateUser({
        ...newUser,
        username: newUser.username.trim() || newUser.email.split('@')[0],
        assignedInstitutionId: newUser.assignedInstitutionId ? Number(newUser.assignedInstitutionId) : null,
      });
      notify(`Created staff account "${newUser.fullName}"`);
      setNewUser({
        username: '',
        email: '',
        fullName: '',
        password: '',
        roleName: 'District Student Manager',
        department: '',
        assignedDistrict: '',
        assignedInstitutionId: '',
      });
      const uRes = await api.adminGetUsers();
      setUsersData({ users: uRes.users || [], roles: uRes.roles || [] });
      if (uRes.permissionAreas) setPermissionAreas(uRes.permissionAreas);
    } catch (err: any) {
      setError(err.message || 'Failed to create staff member.');
    }
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setError('');
    try {
      await api.adminUpdateUser(editingStaff.id, {
        fullName: editingStaff.full_name,
        username: editingStaff.username,
        email: editingStaff.email,
        roleName: editingStaff.role_name,
        department: editingStaff.department,
        assignedDistrict: editingStaff.assigned_district || '',
        assignedInstitutionId: editingStaff.assigned_institution_id ? Number(editingStaff.assigned_institution_id) : null,
        isActive: Boolean(editingStaff.is_active),
      });
      notify(`Updated staff member "${editingStaff.full_name}"`);
      setEditingStaff(null);
      const uRes = await api.adminGetUsers();
      setUsersData({ users: uRes.users || [], roles: uRes.roles || [] });
      if (uRes.permissionAreas) setPermissionAreas(uRes.permissionAreas);
    } catch (err: any) {
      setError(err.message || 'Failed to update staff account.');
    }
  };

  const handleAssignStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningApp) return;
    setError('');
    try {
      const selectedInst = institutions.find(
        (i) => String(i.id) === String(assignForm.assignedInstitutionId)
      );
      await api.adminAssignApplication(assigningApp.id, {
        assignedDistrict: assignForm.assignedDistrict,
        assignedInstitutionId: assignForm.assignedInstitutionId
          ? Number(assignForm.assignedInstitutionId)
          : null,
        assignedInstitutionName: selectedInst?.name || assigningApp.assigned_institution_name || '',
        assignedManagerId: assignForm.assignedManagerId
          ? Number(assignForm.assignedManagerId)
          : null,
      });
      notify(
        `Assigned ${assigningApp.full_name} to ${assignForm.assignedDistrict} District Office.`
      );
      setAssigningApp(null);
      setApplications(await api.adminGetApplications());
    } catch (err: any) {
      setError(err.message || 'Failed to assign student to district office.');
    }
  };

  const handleQuickRoleChange = async (staffId: number, roleName: string) => {
    setError('');
    try {
      await api.adminUpdateUser(staffId, { roleName });
      notify(`Updated staff role to "${roleName}"`);
      setUsersData(await api.adminGetUsers());
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleToggleStaffActive = async (staff: any) => {
    setError('');
    if (staff.id === user?.id) {
      setError('You cannot deactivate your own active administrator account.');
      return;
    }
    try {
      const nextActive = !Boolean(staff.is_active);
      await api.adminUpdateUser(staff.id, { isActive: nextActive });
      notify(`${staff.full_name} is now ${nextActive ? 'Active' : 'Disabled'}.`);
      setUsersData(await api.adminGetUsers());
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleResetStaffPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwUser) return;
    setError('');
    try {
      await api.adminUpdateUser(resetPwUser.id, { password: resetPwUser.password });
      notify(`Password updated for ${resetPwUser.name}`);
      setResetPwUser(null);
      setUsersData(await api.adminGetUsers());
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDeleteStaff = async (staff: any) => {
    if (staff.id === user?.id) {
      setError('You cannot delete your own active administrator account.');
      return;
    }
    if (!window.confirm(`Remove staff account "${staff.full_name}" (${staff.email})?`)) return;
    setError('');
    try {
      await api.adminDeleteUser(staff.id);
      notify(`Removed staff account "${staff.full_name}"`);
      setUsersData(await api.adminGetUsers());
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-naita-muted">
        Verifying administrative session...
      </div>
    );
  }

  const isSuperAdmin = user.role === 'Super Administrator';
  const hasPerm = (perm: string) => {
    const perms = user?.permissions || [];
    if (isSuperAdmin || perms.includes('*') || perms.includes(perm)) return true;
    const domain = perm.split(':')[0];
    return perms.includes(`${domain}:*`);
  };

  const navItems: { id: Tab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
    ...(hasPerm('applications:read') || hasPerm('applications:write')
      ? [{ id: 'applications' as Tab, label: 'Students & Applications', icon: ClipboardList }]
      : []),
    ...(hasPerm('courses:read') || hasPerm('courses:write')
      ? [{ id: 'courses' as Tab, label: 'Courses & Fees', icon: BookOpen }]
      : []),
    ...(hasPerm('institutions:read') || hasPerm('institutions:write')
      ? [{ id: 'institutions' as Tab, label: 'Institutes & Offices', icon: Building2 }]
      : []),
    ...(hasPerm('profiles:write')
      ? [{ id: 'profiles' as Tab, label: 'Oversight, Board & Mgmt', icon: Users }]
      : []),
    ...(hasPerm('news:read') || hasPerm('news:write') || hasPerm('downloads:write')
      ? [{ id: 'news' as Tab, label: 'News & Downloads', icon: Newspaper }]
      : []),
    ...(isSuperAdmin || hasPerm('applications:write') || hasPerm('settings:write') || hasPerm('news:write')
      ? [{ id: 'inquiries' as Tab, label: 'Inquiries & Partners', icon: MessageSquare }]
      : []),
    ...(hasPerm('settings:write')
      ? [{ id: 'settings' as Tab, label: 'Portal Stats & Settings', icon: SlidersHorizontal }]
      : []),
    ...(hasPerm('translations:write')
      ? [{ id: 'translations' as Tab, label: 'Multilingual CMS', icon: Languages }]
      : []),
    ...(isSuperAdmin ? [{ id: 'security' as Tab, label: 'Staff & Role Management', icon: Shield }] : []),
  ];

  return (
    <div className="min-h-screen bg-naita-surface flex flex-col lg:flex-row">
      <SeoHead title="NAITA Staff & Administrative CMS Portal" />

      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#1C1917] text-stone-200 flex flex-col shrink-0">
        <div className="p-5 border-b border-stone-800">
          <Link to="/" className="block bg-white rounded-lg p-2 mb-3">
            <img src="/naita-assets/images/naita-logo.png" alt="NAITA" className="h-8 w-auto mx-auto object-contain" />
          </Link>
          <p className="text-xs font-bold text-naita-gold truncate">{user.fullName}</p>
          <p className="text-[11px] text-stone-400 truncate">
            {user.role} {user.username ? `• @${user.username}` : ''}
          </p>
        </div>

        <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => loadTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-naita-maroon text-white shadow-sm'
                    : 'text-stone-300 hover:bg-stone-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-800 space-y-2">
          <Link to="/" className="block text-center text-xs text-stone-300 hover:text-naita-gold py-1.5">
            ← View Public Website
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-stone-800 hover:bg-red-900 text-xs font-bold transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
        {toast && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-semibold flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} className="text-red-700 hover:text-red-900">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loadingTab && (
          <div className="mb-4 text-xs text-naita-muted flex items-center gap-2">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Loading live records...
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && overview && (
          <div className="space-y-6">
            {(overview.scopedDistrict || user.role === 'District Student Manager') && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                    District Student Manager Workspace
                  </p>
                  <p className="text-sm font-bold mt-0.5">
                    Viewing students and applications assigned to{' '}
                    <span className="text-naita-maroon">
                      {overview.scopedDistrict || user.assignedDistrict || 'Your Assigned District Office'}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loadTab('applications')}
                  className="px-4 py-2 rounded-lg bg-naita-maroon text-white text-xs font-bold hover:bg-naita-maroon-dark cursor-pointer"
                >
                  Open Assigned Students →
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-naita-ink">Staff Portal Overview &amp; Analytics</h1>
                <p className="text-xs text-naita-muted mt-0.5">
                  Signed in as <strong>{user.fullName}</strong> ({user.role}
                  {user.assignedDistrict ? ` • ${user.assignedDistrict} District` : ''})
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(hasPerm('applications:read') || hasPerm('applications:write')) && (
                  <button
                    type="button"
                    onClick={() => loadTab('applications')}
                    className="px-3.5 py-2 rounded-lg bg-naita-maroon text-white text-xs font-bold flex items-center gap-1.5 hover:bg-naita-maroon-dark transition cursor-pointer"
                  >
                    <ClipboardList className="w-3.5 h-3.5" /> Manage Students
                  </button>
                )}
                {hasPerm('profiles:write') && (
                  <button
                    type="button"
                    onClick={() => loadTab('profiles')}
                    className="px-3.5 py-2 rounded-lg bg-white border border-naita-border text-naita-ink text-xs font-bold flex items-center gap-1.5 hover:bg-stone-50 transition cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-naita-maroon" /> Manage Board &amp; Oversight
                  </button>
                )}
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => loadTab('security')}
                    className="px-3.5 py-2 rounded-lg bg-white border border-naita-border text-naita-ink text-xs font-bold flex items-center gap-1.5 hover:bg-stone-50 transition cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5 text-naita-maroon" /> Staff &amp; Role Management
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                ['Active Courses', overview.counts.totalCourses, 'courses'],
                ['Courses Pending Verification', overview.counts.pendingVerificationCourses, 'courses'],
                ['Students / Applications', overview.counts.totalApplications, 'applications'],
                ['Institutions & Offices', overview.counts.totalInstitutions, 'institutions'],
                ['News & Notices', overview.counts.totalNews, 'news'],
                ['Downloads', overview.counts.totalDownloads, 'news'],
                ['Open Inquiries', overview.counts.openInquiries, 'inquiries'],
                ['Employer Requests', overview.counts.partnerInquiries, 'inquiries'],
              ].map(([label, val, targetTab]) => (
                <button
                  key={String(label)}
                  type="button"
                  onClick={() => loadTab(targetTab as Tab)}
                  className="text-left bg-white border border-naita-border rounded-xl p-4 hover:border-naita-maroon/50 hover:shadow-sm transition cursor-pointer"
                >
                  <p className="text-xs text-naita-muted">{label}</p>
                  <p className="text-2xl font-extrabold text-naita-maroon mt-1">{val}</p>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-naita-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-naita-ink">Recent Student Applications</h2>
                  <button
                    type="button"
                    onClick={() => loadTab('applications')}
                    className="text-xs font-bold text-naita-maroon hover:underline cursor-pointer"
                  >
                    Manage All →
                  </button>
                </div>
                {overview.recentApplications.length === 0 ? (
                  <p className="text-xs text-naita-muted">No applications submitted yet.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {overview.recentApplications.map((app: any) => (
                      <div key={app.id} className="p-2.5 rounded-lg bg-naita-surface flex justify-between items-center gap-2">
                        <div className="min-w-0">
                          <p className="font-bold truncate">
                            {app.reference_number} — {app.full_name}
                          </p>
                          <p className="text-naita-muted truncate">
                            {app.course_title} ({app.district})
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-naita-gold text-naita-ink font-bold shrink-0">
                          {app.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white border border-naita-border rounded-xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-naita-ink">Recent Security Audit Trail</h2>
                  {isSuperAdmin && (
                    <button
                      type="button"
                      onClick={() => loadTab('security')}
                      className="text-xs font-bold text-naita-maroon hover:underline cursor-pointer"
                    >
                      Full Log →
                    </button>
                  )}
                </div>
                <div className="space-y-2 text-xs max-h-64 overflow-y-auto">
                  {overview.recentAuditLogs.map((log: any) => (
                    <div key={log.id} className="p-2.5 rounded-lg bg-naita-surface flex justify-between gap-2">
                      <span>
                        <strong>{log.action}</strong> ({log.resource_type}) by {log.actor_email}
                      </span>
                      <span className="text-naita-muted shrink-0">{log.created_at}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENTS & APPLICATIONS */}
        {tab === 'applications' && (
          <div className="space-y-5">
            {(user.role === 'District Student Manager' || user.assignedDistrict) && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>District Office Access:</strong> Showing student registrations assigned to{' '}
                  <strong>{user.assignedDistrict || 'your assigned district office'}</strong>. You can review details, download documents, and update admission statuses for your district students.
                </span>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-naita-ink">Students &amp; Online Course Applications</h1>
                <p className="text-xs text-naita-muted">
                  Add or remove student records, inspect and edit complete applicant profiles, download documents, or export CSV.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setNewStudent({
                      ...BLANK_STUDENT,
                      courseId: courses[0]?.id ? String(courses[0].id) : '',
                    });
                    setShowAddStudent(true);
                  }}
                  className="px-4 py-2 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Student
                </button>
                <button
                  type="button"
                  onClick={handleExportApplicationsCsv}
                  disabled={filteredApplications.length === 0}
                  className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <FileDown className="w-4 h-4" /> Export CSV ({filteredApplications.length})
                </button>
              </div>
            </div>

            {/* Search & Filter Toolbar */}
            <div className="bg-white border border-naita-border rounded-xl p-4 flex flex-wrap gap-3 items-center">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-naita-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  placeholder="Search by Reference #, Name, NIC/Passport, Email, Mobile, District, or Course..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-naita-border rounded-lg"
                />
              </div>
              <select
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-white font-semibold"
              >
                <option value="ALL">All Statuses ({applications.length})</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s} ({applications.filter((a) => a.status === s).length})
                  </option>
                ))}
              </select>
            </div>

            {filteredApplications.length === 0 ? (
              <div className="bg-white border border-naita-border rounded-xl p-8 text-center text-sm text-naita-muted">
                No matching student records found. Click &ldquo;Add Student&rdquo; or submit via `/register`.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredApplications.map((app) => (
                  <div key={app.id} className="bg-white border border-naita-border rounded-xl p-5 space-y-3 shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-naita-border pb-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-naita-maroon bg-naita-maroon-tint px-2 py-0.5 rounded">
                            {app.reference_number}
                          </span>
                          <span className="text-[11px] text-naita-muted">
                            Submitted: {new Date(app.submitted_at).toLocaleString()}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-naita-ink mt-1">
                          {app.full_name} — <span className="text-naita-maroon">{app.course_title}</span>
                        </h3>
                        <p className="text-xs text-naita-muted">
                          {app.district} • {app.institution_name} • {app.mobile} • {app.email}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full border text-xs font-bold ${
                            STATUS_BADGE[app.status] || 'bg-naita-gold text-naita-ink border-transparent'
                          }`}
                        >
                          {app.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => openApplicationDetails(app)}
                          className="px-3 py-1 rounded-lg bg-naita-ink hover:bg-stone-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect / Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteStudent(app)}
                          className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs cursor-pointer"
                          title="Remove Student"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-xs text-naita-muted grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <div>
                        <strong>NIC / Passport:</strong> {app.nic_or_passport || 'N/A'}
                      </div>
                      <div>
                        <strong>DOB:</strong> {app.date_of_birth}
                      </div>
                      <div>
                        <strong>Education:</strong> {app.education_level}
                      </div>
                      <div>
                        <strong>Schedule:</strong> {app.preferred_schedule}
                      </div>
                    </div>

                    {app.documents?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {app.documents.map((doc: any) => (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => handleDownloadApplicantDoc(doc.id, doc.original_name)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-stone-100 hover:bg-stone-200 text-xs font-semibold cursor-pointer"
                          >
                            <FileDown className="w-3.5 h-3.5" /> {doc.original_name}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-naita-border/60 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-naita-muted">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 font-semibold">
                          <Building2 className="w-3 h-3" />
                          District Office: {app.assigned_district || app.district || 'Unassigned'}
                          {app.assigned_institution_name ? ` — ${app.assigned_institution_name}` : ''}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 text-sky-900 border border-sky-200 font-semibold">
                          <Users className="w-3 h-3" />
                          Representative: {app.assigned_manager_name || 'Auto / Pending District Manager'}
                        </span>
                      </div>
                      {hasPerm('applications:write') && (
                        <button
                          type="button"
                          onClick={() => {
                            setAssigningApp(app);
                            setAssignForm({
                              assignedDistrict: app.assigned_district || app.district || '',
                              assignedInstitutionId: app.assigned_institution_id || '',
                              assignedManagerId: app.assigned_manager_id || '',
                            });
                          }}
                          className="px-3 py-1 rounded-lg border border-naita-maroon/30 text-naita-maroon bg-naita-maroon/5 hover:bg-naita-maroon/10 font-bold cursor-pointer"
                        >
                          Assign District Office / Manager
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <select
                        defaultValue={app.status}
                        id={`status-${app.id}`}
                        className="px-3 py-1.5 text-xs border border-naita-border rounded-lg bg-naita-surface"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        id={`notes-${app.id}`}
                        defaultValue={app.status_notes}
                        placeholder="Officer remarks (visible to applicant)"
                        className="flex-1 min-w-[200px] px-3 py-1.5 text-xs border border-naita-border rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const sEl = document.getElementById(`status-${app.id}`) as HTMLSelectElement;
                          const nEl = document.getElementById(`notes-${app.id}`) as HTMLInputElement;
                          handleStatusUpdate(app.id, sEl.value, nEl.value);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-naita-maroon text-white text-xs font-bold hover:bg-naita-maroon-dark cursor-pointer"
                      >
                        Update Status
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Student Modal */}
            {showAddStudent && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <form
                  onSubmit={handleCreateStudent}
                  className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-naita-border text-xs"
                >
                  <div className="sticky top-0 bg-white border-b border-naita-border px-6 py-4 flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-naita-maroon">Add New Student / Application Record</h2>
                    <button type="button" onClick={() => setShowAddStudent(false)} className="p-1 text-naita-muted hover:text-naita-ink cursor-pointer">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold mb-1">Course *</label>
                        <select
                          required
                          value={newStudent.courseId}
                          onChange={(e) => setNewStudent({ ...newStudent, courseId: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="">-- Select Course --</option>
                          {courses.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.title} ({c.code})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">District *</label>
                        <input
                          required
                          value={newStudent.district}
                          onChange={(e) => setNewStudent({ ...newStudent, district: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Training Centre / Institute</label>
                        <input
                          value={newStudent.institutionName}
                          onChange={(e) => setNewStudent({ ...newStudent, institutionName: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Enrollment Status</label>
                        <select
                          value={newStudent.status}
                          onChange={(e) => setNewStudent({ ...newStudent, status: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Student Full Name *</label>
                        <input
                          required
                          value={newStudent.fullName}
                          onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">NIC / Passport</label>
                        <input
                          value={newStudent.nicOrPassport}
                          onChange={(e) => setNewStudent({ ...newStudent, nicOrPassport: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Date of Birth</label>
                        <input
                          type="date"
                          value={newStudent.dateOfBirth}
                          onChange={(e) => setNewStudent({ ...newStudent, dateOfBirth: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Gender</label>
                        <select
                          value={newStudent.gender}
                          onChange={(e) => setNewStudent({ ...newStudent, gender: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option>Male</option>
                          <option>Female</option>
                          <option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Mobile *</label>
                        <input
                          required
                          value={newStudent.mobile}
                          onChange={(e) => setNewStudent({ ...newStudent, mobile: e.target.value })}
                          placeholder="07XXXXXXXX"
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Email *</label>
                        <input
                          required
                          type="email"
                          value={newStudent.email}
                          onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Permanent Address *</label>
                        <input
                          required
                          value={newStudent.permanentAddress}
                          onChange={(e) => setNewStudent({ ...newStudent, permanentAddress: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Education Level</label>
                        <input
                          value={newStudent.educationLevel}
                          onChange={(e) => setNewStudent({ ...newStudent, educationLevel: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Preferred Schedule</label>
                        <input
                          value={newStudent.preferredSchedule}
                          onChange={(e) => setNewStudent({ ...newStudent, preferredSchedule: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">O/L Results Summary</label>
                        <textarea
                          rows={2}
                          value={newStudent.olResults}
                          onChange={(e) => setNewStudent({ ...newStudent, olResults: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">A/L Results Summary</label>
                        <textarea
                          rows={2}
                          value={newStudent.alResults}
                          onChange={(e) => setNewStudent({ ...newStudent, alResults: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-naita-border flex justify-end gap-2 bg-naita-surface">
                    <button type="button" onClick={() => setShowAddStudent(false)} className="px-4 py-2 rounded-lg border font-semibold cursor-pointer">
                      Cancel
                    </button>
                    <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                      Save Student Record
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Full Application Details & Edit Modal */}
            {selectedApp && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-naita-border">
                  <div className="sticky top-0 bg-white border-b border-naita-border px-6 py-4 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-naita-maroon">{selectedApp.reference_number}</span>
                      <h2 className="text-lg font-extrabold text-naita-ink">{selectedApp.full_name}</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await fetch(
                              `/api/applications/${encodeURIComponent(selectedApp.reference_number)}/pdf`,
                              { headers: { Authorization: `Bearer ${getAuthToken() || ''}` } }
                            );
                            if (!res.ok) throw new Error('Unable to generate PDF');
                            const blob = await res.blob();
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `NAITA-Application-${selectedApp.reference_number}.pdf`;
                            document.body.appendChild(a);
                            a.click();
                            a.remove();
                            URL.revokeObjectURL(url);
                          } catch (err: any) {
                            setError(err.message || 'Failed to download PDF');
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-naita-maroon text-white hover:bg-naita-maroon-dark text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5" /> Official PDF
                      </button>
                      {!editingStudent && (
                        <button
                          type="button"
                          onClick={() => setEditingStudent({ ...selectedApp })}
                          className="px-3 py-1.5 rounded-lg border border-naita-border hover:bg-stone-100 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-naita-maroon" /> Edit Record
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteStudent(selectedApp)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedApp(null);
                          setEditingStudent(null);
                        }}
                        className="p-1.5 rounded-lg hover:bg-stone-100 text-naita-muted cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {editingStudent ? (
                    <form onSubmit={handleSaveStudentEdit} className="p-6 space-y-3 text-xs">
                      <h3 className="text-sm font-bold text-naita-maroon">Edit Student Application Information</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold mb-1">Full Name</label>
                          <input
                            required
                            value={editingStudent.full_name || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, full_name: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">NIC / Passport</label>
                          <input
                            value={editingStudent.nic_or_passport || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, nic_or_passport: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Date of Birth</label>
                          <input
                            value={editingStudent.date_of_birth || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, date_of_birth: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Gender</label>
                          <input
                            value={editingStudent.gender || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, gender: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Mobile</label>
                          <input
                            required
                            value={editingStudent.mobile || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, mobile: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Email</label>
                          <input
                            required
                            type="email"
                            value={editingStudent.email || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">District</label>
                          <input
                            required
                            value={editingStudent.district || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, district: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Training Centre</label>
                          <input
                            value={editingStudent.institution_name || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, institution_name: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-bold mb-1">Permanent Address</label>
                          <input
                            required
                            value={editingStudent.permanent_address || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, permanent_address: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Education Level</label>
                          <input
                            value={editingStudent.education_level || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, education_level: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Preferred Schedule</label>
                          <input
                            value={editingStudent.preferred_schedule || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, preferred_schedule: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">O/L Results</label>
                          <textarea
                            rows={2}
                            value={editingStudent.ol_results || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, ol_results: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">A/L Results</label>
                          <textarea
                            rows={2}
                            value={editingStudent.al_results || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, al_results: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block font-bold mb-1">Relevant Work Experience</label>
                          <textarea
                            rows={2}
                            value={editingStudent.relevant_experience || ''}
                            onChange={(e) => setEditingStudent({ ...editingStudent, relevant_experience: e.target.value })}
                            className="w-full px-3 py-2 border rounded-lg"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2 pt-3">
                        <button type="button" onClick={() => setEditingStudent(null)} className="px-4 py-2 rounded-lg border font-semibold cursor-pointer">
                          Cancel
                        </button>
                        <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                          Save Student Changes
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-6 space-y-5 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-naita-surface p-4 rounded-xl border border-naita-border">
                        <div>
                          <p className="text-naita-muted">Applied Course</p>
                          <p className="font-bold text-naita-ink text-sm">{selectedApp.course_title}</p>
                        </div>
                        <div>
                          <p className="text-naita-muted">Training Institute &amp; District</p>
                          <p className="font-bold text-naita-ink">
                            {selectedApp.institution_name} ({selectedApp.district})
                          </p>
                        </div>
                        <div>
                          <p className="text-naita-muted">Preferred Schedule</p>
                          <p className="font-semibold">{selectedApp.preferred_schedule}</p>
                        </div>
                        <div>
                          <p className="text-naita-muted">Last Reviewed By</p>
                          <p className="font-semibold">{selectedApp.reviewed_by || 'Pending Review'}</p>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-naita-maroon mb-2">Personal &amp; Contact Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border border-naita-border rounded-xl p-4">
                          <div>
                            <span className="text-naita-muted block">Full Name</span>
                            <strong>{selectedApp.full_name}</strong>
                          </div>
                          <div>
                            <span className="text-naita-muted block">NIC / Passport</span>
                            <strong>{selectedApp.nic_or_passport || '—'}</strong>
                          </div>
                          <div>
                            <span className="text-naita-muted block">Date of Birth</span>
                            <strong>{selectedApp.date_of_birth}</strong>
                          </div>
                          <div>
                            <span className="text-naita-muted block">Gender</span>
                            <strong>{selectedApp.gender || '—'}</strong>
                          </div>
                          <div>
                            <span className="text-naita-muted block">Nationality</span>
                            <strong>{selectedApp.nationality}</strong>
                          </div>
                          <div>
                            <span className="text-naita-muted block">Mobile Number</span>
                            <strong>{selectedApp.mobile}</strong>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-naita-muted block">Email Address</span>
                            <strong>{selectedApp.email}</strong>
                          </div>
                          <div className="sm:col-span-3">
                            <span className="text-naita-muted block">Permanent Address</span>
                            <strong>{selectedApp.permanent_address}</strong>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-naita-maroon mb-2">Academic Qualifications &amp; Experience</h3>
                        <div className="space-y-2.5 border border-naita-border rounded-xl p-4">
                          <div>
                            <span className="text-naita-muted block">Highest Education Level</span>
                            <strong>{selectedApp.education_level}</strong>
                          </div>
                          <div>
                            <span className="text-naita-muted block">G.C.E. O/L Results</span>
                            <p className="mt-0.5 whitespace-pre-wrap">{selectedApp.ol_results || 'Not provided'}</p>
                          </div>
                          <div>
                            <span className="text-naita-muted block">G.C.E. A/L Results</span>
                            <p className="mt-0.5 whitespace-pre-wrap">{selectedApp.al_results || 'Not provided'}</p>
                          </div>
                          <div>
                            <span className="text-naita-muted block">Relevant Work / Apprenticeship Experience</span>
                            <p className="mt-0.5 whitespace-pre-wrap">{selectedApp.relevant_experience || 'Not provided'}</p>
                          </div>
                          <div>
                            <span className="text-naita-muted block">Additional Applicant Notes</span>
                            <p className="mt-0.5 whitespace-pre-wrap">{selectedApp.additional_info || 'None'}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-naita-maroon mb-2">Uploaded Verification Documents</h3>
                        {selectedApp.documents?.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {selectedApp.documents.map((doc: any) => (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() => handleDownloadApplicantDoc(doc.id, doc.original_name)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 font-semibold cursor-pointer"
                              >
                                <FileDown className="w-4 h-4 text-naita-maroon" />
                                <span>{doc.original_name}</span>
                                <span className="text-naita-muted">({Math.round((doc.size_bytes || 0) / 1024)} KB)</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <p className="text-naita-muted">No supporting documents attached.</p>
                        )}
                      </div>

                      <div className="bg-naita-surface border border-naita-border rounded-xl p-4 space-y-3">
                        <h3 className="text-sm font-bold text-naita-ink">Review Decision &amp; Officer Remarks</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <select
                            value={modalStatus}
                            onChange={(e) => setModalStatus(e.target.value)}
                            className="px-3 py-2 border border-naita-border rounded-lg bg-white font-semibold"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={modalNotes}
                            onChange={(e) => setModalNotes(e.target.value)}
                            placeholder="Remarks visible on public status tracker"
                            className="sm:col-span-2 px-3 py-2 border border-naita-border rounded-lg bg-white"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedApp(null)}
                            className="px-4 py-2 rounded-lg border border-naita-border font-semibold cursor-pointer"
                          >
                            Close
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusUpdate(selectedApp.id, modalStatus, modalNotes)}
                            className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold hover:bg-naita-maroon-dark cursor-pointer"
                          >
                            Save Application Decision
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Assign Student to District Office & District Student Manager Modal */}
            {assigningApp && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <form
                  onSubmit={handleAssignStudent}
                  className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-naita-border text-xs"
                >
                  <div className="px-6 py-4 border-b border-naita-border flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-naita-maroon">{assigningApp.reference_number}</span>
                      <h2 className="text-base font-extrabold text-naita-ink">
                        Share &amp; Assign Student to District Office
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAssigningApp(null)}
                      className="p-1 text-naita-muted hover:text-naita-ink cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-6 space-y-3">
                    <p className="text-naita-muted">
                      Assigning <strong>{assigningApp.full_name}</strong> ({assigningApp.course_title}) shares their application profile and uploaded documents with the selected District Office and District Student Manager.
                    </p>
                    <div>
                      <label className="block font-bold mb-1">Assigned District *</label>
                      <select
                        required
                        value={assignForm.assignedDistrict}
                        onChange={(e) => setAssignForm({ ...assignForm, assignedDistrict: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg bg-white"
                      >
                        <option value="">-- Select District --</option>
                        {SRI_LANKA_DISTRICTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Assigned District Office / Training Centre</label>
                      <select
                        value={assignForm.assignedInstitutionId}
                        onChange={(e) =>
                          setAssignForm({ ...assignForm, assignedInstitutionId: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-lg bg-white"
                      >
                        <option value="">-- Auto / Keep Student Choice ({assigningApp.institution_name}) --</option>
                        {institutions
                          .filter(
                            (inst) =>
                              !assignForm.assignedDistrict ||
                              inst.district?.toLowerCase() === assignForm.assignedDistrict.toLowerCase()
                          )
                          .map((inst) => (
                            <option key={inst.id} value={inst.id}>
                              {inst.name} ({inst.district})
                            </option>
                          ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">District Student Manager (Representative)</label>
                      <select
                        value={assignForm.assignedManagerId}
                        onChange={(e) =>
                          setAssignForm({ ...assignForm, assignedManagerId: e.target.value })
                        }
                        className="w-full px-3 py-2 border rounded-lg bg-white"
                      >
                        <option value="">-- Auto-match Active District Manager --</option>
                        {districtManagers.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.full_name} ({m.assigned_district || m.department || m.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-naita-border flex justify-end gap-2 bg-naita-surface">
                    <button
                      type="button"
                      onClick={() => setAssigningApp(null)}
                      className="px-4 py-2 rounded-lg border font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer"
                    >
                      Assign &amp; Share with District Office
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: COURSES & FEES */}
        {tab === 'courses' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-naita-ink">Course Catalogue &amp; Full CMS Editor</h1>
                <p className="text-xs text-naita-muted">
                  Create, edit all course metadata (multilingual titles, fees, curriculum, careers, images), or archive/delete courses.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewCourseModal(true);
                  setEditingCourse({ ...BLANK_COURSE });
                }}
                className="px-4 py-2 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add New Course
              </button>
            </div>

            <div className="bg-white border border-naita-border rounded-xl p-3 flex items-center gap-2">
              <Search className="w-4 h-4 text-naita-muted" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Filter courses by title, trade code, or sector..."
                className="flex-1 text-xs outline-none"
              />
            </div>

            <div className="bg-white border border-naita-border rounded-xl overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-naita-surface border-b border-naita-border font-bold">
                  <tr>
                    <th className="p-3">Course</th>
                    <th className="p-3">Sector &amp; Level</th>
                    <th className="p-3">Duration &amp; Fee</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-naita-border">
                  {filteredCourses.map((c) => (
                    <tr key={c.id} className="hover:bg-stone-50">
                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          {c.thumbnail && (
                            <img src={c.thumbnail} alt="" className="w-10 h-10 rounded-lg object-cover border shrink-0 bg-stone-100" />
                          )}
                          <div>
                            <p className="font-bold text-naita-ink">{c.title}</p>
                            <p className="text-naita-muted font-mono">{c.code}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="font-semibold">{c.category_name}</p>
                        <p className="text-naita-muted uppercase">{c.nvq_level} • {c.training_type}</p>
                      </td>
                      <td className="p-3">
                        <p>{c.duration_display}</p>
                        <p className="text-naita-muted">{c.fee_amount ? `Rs. ${Number(c.fee_amount).toLocaleString()}` : c.is_free ? 'Free' : 'Unverified'}</p>
                      </td>
                      <td className="p-3 space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-semibold ${
                            c.fee_verified ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {c.fee_verified ? 'Verified' : 'Pending Verification'}
                        </span>
                        {!c.is_active && (
                          <span className="ml-1 inline-block px-2 py-0.5 rounded bg-stone-200 text-stone-700 font-semibold">
                            Archived
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditCourse(c)}
                            className="px-2.5 py-1 rounded bg-naita-maroon text-white font-bold hover:bg-naita-maroon-dark cursor-pointer inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" /> Full Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(c)}
                            className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                            title="Delete / Archive Course"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Comprehensive Course Create/Edit Modal */}
            {editingCourse && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <form
                  onSubmit={handleSaveCourseModal}
                  className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-naita-border text-xs"
                >
                  <div className="sticky top-0 bg-white border-b border-naita-border px-6 py-4 flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-naita-maroon">
                      {isNewCourseModal ? 'Add New Official Course' : `Edit Course #${editingCourse.id}: ${editingCourse.title}`}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(null);
                        setIsNewCourseModal(false);
                      }}
                      className="p-1 text-naita-muted hover:text-naita-ink cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold mb-1">Trade Code *</label>
                        <input
                          required
                          value={editingCourse.code || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, code: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Sector Category</label>
                        <select
                          value={editingCourse.category_id || 1}
                          onChange={(e) => setEditingCourse({ ...editingCourse, category_id: Number(e.target.value) })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Current Intake Label</label>
                        <input
                          value={editingCourse.current_intake || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, current_intake: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Title (English) *</label>
                        <input
                          required
                          value={editingCourse.title || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Title (සිංහල)</label>
                        <input
                          value={editingCourse.title_si || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, title_si: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Title (தமிழ்)</label>
                        <input
                          value={editingCourse.title_ta || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, title_ta: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-naita-surface p-4 rounded-xl border border-naita-border">
                      <div>
                        <label className="block font-bold mb-1">NVQ Level</label>
                        <select
                          value={editingCourse.nvq_level || 'nvq4'}
                          onChange={(e) => setEditingCourse({ ...editingCourse, nvq_level: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="nvq3">NVQ Level 3</option>
                          <option value="nvq4">NVQ Level 4</option>
                          <option value="both">NVQ Level 3 &amp; 4</option>
                          <option value="nvq5">NVQ Level 5 / Diploma</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Training Type</label>
                        <select
                          value={editingCourse.training_type || 'ebt'}
                          onChange={(e) => setEditingCourse({ ...editingCourse, training_type: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="ebt">Enterprise-Based (EBT)</option>
                          <option value="cbt">Center-Based (CBT)</option>
                          <option value="rpl">NVQ-RPL / Trade Test</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Study Mode</label>
                        <input
                          value={editingCourse.study_mode || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, study_mode: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Official Duration</label>
                        <input
                          value={editingCourse.duration_display || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, duration_display: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Tuition Fee (LKR)</label>
                        <input
                          type="number"
                          value={editingCourse.fee_amount ?? ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, fee_amount: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Registration Fee</label>
                        <input
                          value={editingCourse.registration_fee_display || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, registration_fee_display: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Exam Fee</label>
                        <input
                          value={editingCourse.exam_fee_display || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, exam_fee_display: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Materials Fee</label>
                        <input
                          value={editingCourse.materials_fee_display || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, materials_fee_display: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Custom Fee Display Note</label>
                        <input
                          value={editingCourse.fee_display || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, fee_display: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Certification Awarded</label>
                        <input
                          value={editingCourse.certification || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, certification: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block font-bold mb-1">Overview Description (EN)</label>
                        <textarea
                          rows={3}
                          value={editingCourse.description || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Description (සිංහල)</label>
                        <textarea
                          rows={3}
                          value={editingCourse.description_si || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, description_si: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Description (தமிழ்)</label>
                        <textarea
                          rows={3}
                          value={editingCourse.description_ta || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, description_ta: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-naita-border rounded-xl p-4">
                      <div>
                        <label className="block font-bold mb-1">Course Thumbnail Image</label>
                        <div className="flex gap-2 items-center mb-2">
                          <input
                            value={editingCourse.thumbnail || ''}
                            onChange={(e) => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
                            placeholder="Image URL or upload..."
                            className="flex-1 px-3 py-1.5 border rounded-lg"
                          />
                          <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 font-bold cursor-pointer inline-flex items-center gap-1">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingImage ? '...' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) uploadAdminImage(f, (url) => setEditingCourse({ ...editingCourse, thumbnail: url }));
                              }}
                            />
                          </label>
                          {editingCourse.thumbnail && (
                            <button
                              type="button"
                              onClick={() => setEditingCourse({ ...editingCourse, thumbnail: '' })}
                              className="px-2 py-1.5 rounded-lg border border-red-200 text-red-700 font-semibold cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Banner Background Image</label>
                        <div className="flex gap-2 items-center mb-2">
                          <input
                            value={editingCourse.background_image || ''}
                            onChange={(e) => setEditingCourse({ ...editingCourse, background_image: e.target.value })}
                            placeholder="Banner URL or upload..."
                            className="flex-1 px-3 py-1.5 border rounded-lg"
                          />
                          <label className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 font-bold cursor-pointer inline-flex items-center gap-1">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingImage ? '...' : 'Upload'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) uploadAdminImage(f, (url) => setEditingCourse({ ...editingCourse, background_image: url }));
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold mb-1">Available Districts (comma separated)</label>
                        <input
                          value={editingCourse.available_districts_text || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, available_districts_text: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Syllabus PDF URL</label>
                        <input
                          value={editingCourse.syllabus_url || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, syllabus_url: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Entry Requirements (one per line)</label>
                        <textarea
                          rows={3}
                          value={editingCourse.requirements_text || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, requirements_text: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Course Highlights / Features (one per line)</label>
                        <textarea
                          rows={3}
                          value={editingCourse.features_text || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, features_text: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Local Career Pathways (one per line)</label>
                        <textarea
                          rows={2}
                          value={editingCourse.local_careers_text || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, local_careers_text: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">International Career Pathways (one per line)</label>
                        <textarea
                          rows={2}
                          value={editingCourse.international_careers_text || ''}
                          onChange={(e) => setEditingCourse({ ...editingCourse, international_careers_text: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-5 pt-1">
                      <label className="flex items-center gap-2 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingCourse.fee_verified)}
                          onChange={(e) => setEditingCourse({ ...editingCourse, fee_verified: e.target.checked })}
                        />
                        Mark Fees &amp; Details as Officially Verified
                      </label>
                      <label className="flex items-center gap-2 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingCourse.is_free)}
                          onChange={(e) => setEditingCourse({ ...editingCourse, is_free: e.target.checked })}
                        />
                        State-Sponsored Free Training
                      </label>
                      <label className="flex items-center gap-2 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingCourse.application_open)}
                          onChange={(e) => setEditingCourse({ ...editingCourse, application_open: e.target.checked })}
                        />
                        Online Applications Open
                      </label>
                      <label className="flex items-center gap-2 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingCourse.is_active !== false && editingCourse.is_active !== 0}
                          onChange={(e) => setEditingCourse({ ...editingCourse, is_active: e.target.checked })}
                        />
                        Published on Public Portal
                      </label>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-naita-surface px-6 py-4 border-t border-naita-border flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCourse(null);
                        setIsNewCourseModal(false);
                      }}
                      className="px-4 py-2 rounded-lg border font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="px-5 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                      {isNewCourseModal ? 'Create Course' : 'Save Course Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: INSTITUTIONS & OFFICES */}
        {tab === 'institutions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-naita-ink">Training Institutions &amp; District Offices</h1>
                <p className="text-xs text-naita-muted">
                  Add, remove, or edit all details for NAITA national institutes, district offices, and vocational centres.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={instSearch}
                  onChange={(e) => setInstSearch(e.target.value)}
                  placeholder="Search institute, district, or type..."
                  className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-white min-w-[220px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setIsNewInstModal(true);
                    setEditingInst({ ...BLANK_INSTITUTION });
                  }}
                  className="px-4 py-2 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Institution
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredInstitutions.map((ins) => (
                <div key={ins.id} className="bg-white border border-naita-border rounded-xl p-4 space-y-2 text-xs shadow-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-naita-maroon uppercase">{ins.institution_type}</span>
                    <span className="px-2 py-0.5 rounded bg-naita-surface font-semibold text-naita-muted">{ins.district}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    {ins.image_url && (
                      <img src={ins.image_url} alt={ins.name} className="w-14 h-14 rounded-lg object-cover border shrink-0 bg-stone-100" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-naita-ink">{ins.name}</p>
                      <p className="text-naita-muted">{ins.address || 'Address pending'}</p>
                    </div>
                  </div>
                  <p className="text-naita-muted">
                    <strong>Head:</strong> {ins.head_name || 'N/A'} {ins.head_position ? `(${ins.head_position})` : ''}
                  </p>
                  <p className="text-naita-muted">
                    <strong>Phone:</strong> {ins.phone1 || 'N/A'} {ins.phone2 ? `/ ${ins.phone2}` : ''} • <strong>Email:</strong> {ins.email || 'N/A'}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${ins.is_active === 0 ? 'bg-stone-200 text-stone-700' : 'bg-emerald-50 text-emerald-800'}`}>
                      {ins.is_active === 0 ? 'Inactive' : ins.verification_status || 'Verified'}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditInstitution(ins)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-naita-maroon text-white font-bold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit All Fields
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteInstitution(ins)}
                        className="p-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                        title="Remove Institution"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Institution Create / Full Edit Modal */}
            {editingInst && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <form
                  onSubmit={handleSaveInstitutionModal}
                  className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-naita-border text-xs"
                >
                  <div className="sticky top-0 bg-white border-b border-naita-border px-6 py-4 flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-naita-maroon flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      {isNewInstModal ? 'Add Training Institution / District Office' : `Edit Institution: ${editingInst.name}`}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingInst(null);
                        setIsNewInstModal(false);
                      }}
                      className="p-1 text-naita-muted hover:text-naita-ink cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold mb-1">Institution Name (EN) *</label>
                      <input
                        required
                        value={editingInst.name || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, name: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Institution Type</label>
                      <select
                        value={editingInst.institution_type || 'Training Centre'}
                        onChange={(e) => setEditingInst({ ...editingInst, institution_type: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg bg-white"
                      >
                        <option value="National Institute">National Institute</option>
                        <option value="District Office">District Office</option>
                        <option value="Training Centre">Training Centre</option>
                        <option value="Head Office">Head Office</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Name (සිංහල)</label>
                      <input
                        value={editingInst.name_si || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, name_si: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Name (தமிழ்)</label>
                      <input
                        value={editingInst.name_ta || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, name_ta: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">District *</label>
                      <input
                        required
                        value={editingInst.district || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, district: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">City / Town</label>
                      <input
                        value={editingInst.city || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, city: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold mb-1">Full Address</label>
                      <input
                        value={editingInst.address || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, address: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Officer in Charge</label>
                      <input
                        value={editingInst.head_name || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, head_name: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Officer Position</label>
                      <input
                        value={editingInst.head_position || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, head_position: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Primary Telephone</label>
                      <input
                        value={editingInst.phone1 || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, phone1: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Secondary Telephone</label>
                      <input
                        value={editingInst.phone2 || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, phone2: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Official Email</label>
                      <input
                        value={editingInst.email || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, email: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Website URL</label>
                      <input
                        value={editingInst.website || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, website: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Latitude (for Sri Lanka Map)</label>
                      <input
                        type="number"
                        step="any"
                        value={editingInst.latitude ?? ''}
                        onChange={(e) => setEditingInst({ ...editingInst, latitude: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Longitude (for Sri Lanka Map)</label>
                      <input
                        type="number"
                        step="any"
                        value={editingInst.longitude ?? ''}
                        onChange={(e) => setEditingInst({ ...editingInst, longitude: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold mb-1">Google Map Link</label>
                      <input
                        value={editingInst.google_map_link || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, google_map_link: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Opening Hours</label>
                      <input
                        value={editingInst.opening_hours || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, opening_hours: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Verification Status</label>
                      <select
                        value={editingInst.verification_status || 'verified'}
                        onChange={(e) => setEditingInst({ ...editingInst, verification_status: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg bg-white"
                      >
                        <option value="verified">Verified</option>
                        <option value="pending_verification">Pending Verification</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold mb-1">Campus / Centre Photo</label>
                      <div className="flex gap-2 items-center">
                        <input
                          value={editingInst.image_url || ''}
                          onChange={(e) => setEditingInst({ ...editingInst, image_url: e.target.value })}
                          placeholder="Image URL or upload..."
                          className="flex-1 px-3 py-2 border rounded-lg"
                        />
                        <label className="px-3 py-2 rounded-lg bg-stone-100 hover:bg-stone-200 font-bold cursor-pointer inline-flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5" /> Upload Photo
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) uploadAdminImage(f, (url) => setEditingInst({ ...editingInst, image_url: url }));
                            }}
                          />
                        </label>
                        {editingInst.image_url && (
                          <button
                            type="button"
                            onClick={() => setEditingInst({ ...editingInst, image_url: '' })}
                            className="px-2.5 py-2 rounded-lg border border-red-200 text-red-700 font-semibold cursor-pointer"
                          >
                            Remove Photo
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block font-bold mb-1">Facilities &amp; Labs (one per line)</label>
                      <textarea
                        rows={2}
                        value={editingInst.facilities_text || ''}
                        onChange={(e) => setEditingInst({ ...editingInst, facilities_text: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      />
                    </div>
                    <div className="sm:col-span-2 pt-1">
                      <label className="flex items-center gap-2 font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(editingInst.is_active)}
                          onChange={(e) => setEditingInst({ ...editingInst, is_active: e.target.checked })}
                        />
                        Active &amp; Visible on Public Directory
                      </label>
                    </div>
                  </div>

                  <div className="sticky bottom-0 bg-naita-surface px-6 py-4 border-t border-naita-border flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingInst(null);
                        setIsNewInstModal(false);
                      }}
                      className="px-4 py-2 rounded-lg border font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="px-5 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                      {isNewInstModal ? 'Create Institution' : 'Save Institution Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: BOARD, MINISTERIAL OVERSIGHT & MANAGEMENT PROFILES */}
        {tab === 'profiles' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-naita-ink">
                  Board, Ministerial Oversight &amp; Management Profiles
                </h1>
                <p className="text-xs text-naita-muted">
                  Add or remove members across Ministerial Oversight, Board of Management, Executive, Directors, and Officers, and upload or remove profile photos.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsNewProfileModal(true);
                  setEditingProfile({ ...BLANK_PROFILE });
                }}
                className="px-4 py-2 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Member
              </button>
            </div>

            {/* Group Tabs + Search */}
            <div className="bg-white border border-naita-border rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {PROFILE_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setProfileGroupFilter(g.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      profileGroupFilter === g.id
                        ? 'bg-naita-maroon text-white'
                        : 'bg-naita-surface text-naita-ink hover:bg-stone-200'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={profileSearch}
                onChange={(e) => setProfileSearch(e.target.value)}
                placeholder="Search member name or role..."
                className="px-3 py-1.5 text-xs border border-naita-border rounded-lg min-w-[200px]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProfiles.map((p) => (
                <div key={p.id} className="bg-white border border-naita-border rounded-xl p-4 flex gap-4 items-start text-xs shadow-xs">
                  <img
                    src={p.profile_pic_url || DEFAULT_AVATAR}
                    alt={p.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
                    }}
                    className="w-16 h-16 rounded-xl object-cover border border-naita-border shrink-0 bg-stone-100"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-naita-maroon uppercase truncate">{p.role_title}</span>
                      <span className="px-2 py-0.5 rounded bg-stone-100 text-naita-muted capitalize shrink-0">
                        {p.group_type}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-naita-ink flex items-center gap-1.5">
                      <span className="truncate">{p.name}</span>
                      {p.verification_status === 'verified' ? (
                        <VerifiedBlueTick />
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold shrink-0">
                          Pending Confirmation
                        </span>
                      )}
                    </p>
                    <p className="text-naita-muted truncate">
                      {p.designation || p.department || 'NAITA Leadership'}
                    </p>
                    <p className="text-naita-muted truncate">
                      {p.email || 'No email'} • {p.phone1 || 'No phone'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleToggleProfileVerify(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded font-bold cursor-pointer ${
                          p.verification_status === 'verified'
                            ? 'bg-sky-50 border border-sky-200 text-sky-800 hover:bg-sky-100'
                            : 'bg-emerald-600 text-white hover:bg-emerald-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {p.verification_status === 'verified' ? 'Verified (Set Pending)' : 'Verify Profile'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewProfileModal(false);
                          setEditingProfile({ ...p });
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-naita-maroon text-white font-bold cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit &amp; Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProfile(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Member Create / Edit Modal with Profile Image Upload & Remove */}
            {editingProfile && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                <form
                  onSubmit={handleSaveProfileModal}
                  className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-naita-border text-xs"
                >
                  <div className="sticky top-0 bg-white border-b border-naita-border px-6 py-4 flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-naita-maroon">
                      {isNewProfileModal ? 'Add Governance / Management Member' : `Edit Profile: ${editingProfile.name}`}
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProfile(null);
                        setIsNewProfileModal(false);
                      }}
                      className="p-1 text-naita-muted hover:text-naita-ink cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="p-6 space-y-4">
                    {/* Profile Picture Section */}
                    <div className="flex flex-wrap items-center gap-4 bg-naita-surface border border-naita-border rounded-xl p-4">
                      <img
                        src={editingProfile.profile_pic_url || DEFAULT_AVATAR}
                        alt="Profile preview"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = DEFAULT_AVATAR;
                        }}
                        className="w-20 h-20 rounded-2xl object-cover border border-naita-border bg-white"
                      />
                      <div className="flex-1 min-w-[200px] space-y-2">
                        <label className="block font-bold text-naita-ink flex items-center gap-1.5">
                          <ImageIcon className="w-4 h-4 text-naita-maroon" /> Profile Picture
                        </label>
                        <input
                          value={editingProfile.profile_pic_url || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, profile_pic_url: e.target.value })}
                          placeholder="Paste image URL or upload file below..."
                          className="w-full px-3 py-1.5 border rounded-lg bg-white"
                        />
                        <div className="flex flex-wrap gap-2">
                          <label className="px-3 py-1.5 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingImage ? 'Uploading...' : 'Upload Photo'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  uploadAdminImage(f, (url) =>
                                    setEditingProfile({ ...editingProfile, profile_pic_url: url })
                                  );
                                }
                              }}
                            />
                          </label>
                          {editingProfile.profile_pic_url && (
                            <button
                              type="button"
                              onClick={() => setEditingProfile({ ...editingProfile, profile_pic_url: '' })}
                              className="px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 font-bold cursor-pointer"
                            >
                              Remove Picture
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-bold mb-1">Governance Category *</label>
                        <select
                          value={editingProfile.group_type || 'board'}
                          onChange={(e) => setEditingProfile({ ...editingProfile, group_type: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white font-semibold"
                        >
                          <option value="oversight">National &amp; Ministerial Oversight (President / Minister)</option>
                          <option value="board">Board of Management (Chairman / Board Members)</option>
                          <option value="executive">Executive Leadership (Director General)</option>
                          <option value="director">Director</option>
                          <option value="assistant_director">Assistant Director</option>
                          <option value="officer">Senior Officer</option>
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Official Role / Position Title *</label>
                        <input
                          required
                          value={editingProfile.role_title || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, role_title: e.target.value })}
                          placeholder="e.g. Chairman & CEO / Board Member / Hon. Minister"
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Full Name *</label>
                        <input
                          required
                          value={editingProfile.name || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, name: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg font-bold"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Designation / Credentials</label>
                        <input
                          value={editingProfile.designation || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, designation: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Department / Ministry</label>
                        <input
                          value={editingProfile.department || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, department: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Display Sort Order</label>
                        <input
                          type="number"
                          value={editingProfile.display_order ?? 10}
                          onChange={(e) => setEditingProfile({ ...editingProfile, display_order: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Official Email</label>
                        <input
                          value={editingProfile.email || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, email: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Primary Telephone</label>
                        <input
                          value={editingProfile.phone1 || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, phone1: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Key Responsibilities</label>
                        <textarea
                          rows={2}
                          value={editingProfile.responsibilities || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, responsibilities: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Biography / Appointment Notes</label>
                        <textarea
                          rows={2}
                          value={editingProfile.bio || ''}
                          onChange={(e) => setEditingProfile({ ...editingProfile, bio: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Official Verification Status</label>
                        <select
                          value={editingProfile.verification_status || 'verified'}
                          onChange={(e) => setEditingProfile({ ...editingProfile, verification_status: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white font-semibold"
                        >
                          <option value="verified">Verified Official Profile (Displays Blue Tick; hides Pending Confirmation)</option>
                          <option value="pending_verification">Pending Confirmation (Displays &ldquo;Bio / Term Pending Confirmation&rdquo;)</option>
                        </select>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProfile.is_vacant)}
                        onChange={(e) => setEditingProfile({ ...editingProfile, is_vacant: e.target.checked })}
                      />
                      Mark Position as Currently Vacant
                    </label>
                  </div>

                  <div className="sticky bottom-0 bg-naita-surface px-6 py-4 border-t border-naita-border flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProfile(null);
                        setIsNewProfileModal(false);
                      }}
                      className="px-4 py-2 rounded-lg border font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="px-5 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                      {isNewProfileModal ? 'Add Member' : 'Save Profile Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: NEWS & DOWNLOADS */}
        {tab === 'news' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-extrabold text-naita-ink">News, Announcements &amp; Downloads CMS</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.adminCreateNews(newPost);
                  setNewPost({ title: '', post_type: 'NW', content: '' });
                  notify('Published new article.');
                  setNews(await api.adminGetNews());
                }}
                className="bg-white border border-naita-border rounded-xl p-5 space-y-3 text-xs"
              >
                <h2 className="text-sm font-bold">Publish News / Announcement / Vacancy</h2>
                <input
                  required
                  placeholder="Headline *"
                  value={newPost.title}
                  onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <select
                  value={newPost.post_type}
                  onChange={(e) => setNewPost({ ...newPost, post_type: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white"
                >
                  <option value="NW">Institutional News</option>
                  <option value="AN">Admissions / Public Announcement</option>
                  <option value="VC">Recruitment / Vacancy</option>
                </select>
                <textarea
                  required
                  rows={4}
                  placeholder="Full article content *"
                  value={newPost.content}
                  onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                  Publish Now
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.adminCreateDownload(newDownload);
                  setNewDownload({ title: '', category: 'Publications & Notices', language: 'English', file_url: '' });
                  notify('Added document to Download Centre.');
                }}
                className="bg-white border border-naita-border rounded-xl p-5 space-y-3 text-xs"
              >
                <h2 className="text-sm font-bold flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-naita-maroon" /> Add Official Downloadable Document
                </h2>
                <input
                  required
                  placeholder="Document Title *"
                  value={newDownload.title}
                  onChange={(e) => setNewDownload({ ...newDownload, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDownload.category}
                    onChange={(e) => setNewDownload({ ...newDownload, category: e.target.value })}
                    className="px-3 py-2 border rounded-lg bg-white"
                  >
                    <option>Annual Reports</option>
                    <option>Application Forms</option>
                    <option>NVQ-RPL &amp; Trade Tests</option>
                    <option>Legislation &amp; Acts</option>
                    <option>Procurement &amp; Tenders</option>
                    <option>Publications &amp; Notices</option>
                  </select>
                  <select
                    value={newDownload.language}
                    onChange={(e) => setNewDownload({ ...newDownload, language: e.target.value })}
                    className="px-3 py-2 border rounded-lg bg-white"
                  >
                    <option>English</option>
                    <option>Sinhala</option>
                    <option>Tamil</option>
                  </select>
                </div>
                <input
                  required
                  placeholder="PDF URL *"
                  value={newDownload.file_url}
                  onChange={(e) => setNewDownload({ ...newDownload, file_url: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                  Add Document
                </button>
              </form>
            </div>

            <div className="bg-white border border-naita-border rounded-xl p-5 text-xs space-y-2">
              <h2 className="text-sm font-bold">Published Articles ({news.length})</h2>
              {news.slice(0, 20).map((n) => (
                <div key={n.id} className="p-2.5 rounded bg-naita-surface flex items-center justify-between gap-2">
                  <span className="font-semibold">
                    [{n.post_type}] {n.title}
                  </span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-naita-muted">{new Date(n.published_date).toLocaleDateString()}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.adminDeleteNews(n.id);
                        notify('Deleted article.');
                        setNews(await api.adminGetNews());
                      }}
                      className="text-red-700 hover:text-red-900 cursor-pointer"
                      title="Delete Article"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-extrabold text-naita-ink">Public Inquiries &amp; Employer Collaborations</h1>
              <input
                type="text"
                value={inquirySearch}
                onChange={(e) => setInquirySearch(e.target.value)}
                placeholder="Search inquiries or employer organizations..."
                className="px-3 py-2 text-xs border border-naita-border rounded-lg bg-white min-w-[240px]"
              />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
              <div className="bg-white border border-naita-border rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold">Contact &amp; Support Inquiries ({filteredContactInquiries.length})</h2>
                {filteredContactInquiries.map((i) => (
                  <div key={i.id} className="p-3 rounded-lg bg-naita-surface border border-naita-border space-y-1">
                    <p className="font-bold text-naita-maroon">
                      {i.inquiry_type} — {i.subject}
                    </p>
                    <p className="font-semibold">
                      {i.full_name} ({i.email} {i.phone ? `• ${i.phone}` : ''})
                    </p>
                    <p className="text-naita-muted">{i.message}</p>
                  </div>
                ))}
              </div>
              <div className="bg-white border border-naita-border rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold">
                  Employer Collaboration Requests ({filteredPartnerInquiries.length})
                </h2>
                {filteredPartnerInquiries.map((p) => (
                  <div key={p.id} className="p-3 rounded-lg bg-naita-surface border border-naita-border space-y-1">
                    <p className="font-bold text-naita-maroon">{p.organization_name}</p>
                    <p className="font-semibold">
                      {p.contact_person} ({p.email}) • {p.industry_sector} • {p.collaboration_type}
                    </p>
                    <p className="text-naita-muted">{p.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: PORTAL STATS & SETTINGS */}
        {tab === 'settings' && (
          <div className="space-y-6 text-xs">
            <div>
              <h1 className="text-2xl font-extrabold text-naita-ink">Live Portal Statistics &amp; Institutional Settings</h1>
              <p className="text-naita-muted mt-0.5">
                All updates here reflect immediately across the public Homepage, Footer, Contact Directory, and About page.
              </p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.adminUpdateSetting('dashboard_stats', {
                    ...statsSettings,
                    active_learners: Number(statsSettings.active_learners),
                    total_courses: Number(statsSettings.total_courses),
                    proud_graduates: Number(statsSettings.proud_graduates),
                    current_year: Number(statsSettings.current_year),
                  });
                  notify('Saved live homepage statistics.');
                }}
                className="bg-white border border-naita-border rounded-xl p-6 space-y-4"
              >
                <h2 className="text-sm font-bold text-naita-maroon">Homepage Statistical Counters</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Active Learners</label>
                    <input
                      type="number"
                      value={statsSettings.active_learners ?? 0}
                      onChange={(e) => setStatsSettings({ ...statsSettings, active_learners: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Total Accredited Courses</label>
                    <input
                      type="number"
                      value={statsSettings.total_courses ?? 0}
                      onChange={(e) => setStatsSettings({ ...statsSettings, total_courses: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Proud Graduates</label>
                    <input
                      type="number"
                      value={statsSettings.proud_graduates ?? 0}
                      onChange={(e) => setStatsSettings({ ...statsSettings, proud_graduates: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Reporting Year</label>
                    <input
                      type="number"
                      value={statsSettings.current_year ?? 2026}
                      onChange={(e) => setStatsSettings({ ...statsSettings, current_year: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                  Update Live Statistics
                </button>
              </form>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await api.adminUpdateSetting('contact_info', contactSettings);
                  notify('Saved live institutional contact settings across Footer & Contact Page.');
                }}
                className="bg-white border border-naita-border rounded-xl p-6 space-y-3"
              >
                <h2 className="text-sm font-bold text-naita-maroon">Head Office Contact Information (Live Site-Wide)</h2>
                <div>
                  <label className="block font-bold mb-1">Organization Name</label>
                  <input
                    value={contactSettings.organization || ''}
                    onChange={(e) => setContactSettings({ ...contactSettings, organization: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Head Office Address</label>
                  <input
                    value={contactSettings.address || ''}
                    onChange={(e) => setContactSettings({ ...contactSettings, address: e.target.value })}
                    placeholder="Head Office Address"
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Primary Telephone</label>
                    <input
                      value={contactSettings.telephone || ''}
                      onChange={(e) => setContactSettings({ ...contactSettings, telephone: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Secondary Telephone</label>
                    <input
                      value={contactSettings.telephone_alt || ''}
                      onChange={(e) => setContactSettings({ ...contactSettings, telephone_alt: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Fax Number</label>
                    <input
                      value={contactSettings.fax || ''}
                      onChange={(e) => setContactSettings({ ...contactSettings, fax: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Official Email</label>
                    <input
                      value={contactSettings.email || ''}
                      onChange={(e) => setContactSettings({ ...contactSettings, email: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Working Hours</label>
                    <input
                      value={contactSettings.working_hours || ''}
                      onChange={(e) => setContactSettings({ ...contactSettings, working_hours: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Official YouTube Video ID</label>
                    <input
                      value={contactSettings.youtube_video_id || ''}
                      onChange={(e) => setContactSettings({ ...contactSettings, youtube_video_id: e.target.value })}
                      className="w-full px-3 py-2 border rounded-lg font-mono"
                    />
                  </div>
                </div>
                <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                  Save Contact Settings
                </button>
              </form>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await api.adminUpdateSetting('quality_policy', qualityPolicySettings);
                notify('Saved Official Quality Policy Statement.');
              }}
              className="bg-white border border-naita-border rounded-xl p-6 space-y-3"
            >
              <h2 className="text-sm font-bold text-naita-maroon">Official Quality Policy Statement (About Page)</h2>
              <textarea
                rows={3}
                value={qualityPolicySettings.content || ''}
                onChange={(e) => setQualityPolicySettings({ ...qualityPolicySettings, content: e.target.value })}
                placeholder="Quality Policy commitment statement..."
                className="w-full px-3 py-2 border rounded-lg"
              />
              <button type="submit" className="px-4 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                Save Quality Policy
              </button>
            </form>
          </div>
        )}

        {/* TAB 9: MULTILINGUAL CMS */}
        {tab === 'translations' && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await api.adminUpsertTranslation(transForm.lang, transForm.nsKey, transForm.value);
              notify('Translation override saved.');
            }}
            className="bg-white border border-naita-border rounded-xl p-6 max-w-2xl space-y-4 text-xs"
          >
            <h1 className="text-xl font-extrabold text-naita-ink">Multilingual Translation Manager (EN / SI / TA)</h1>
            <p className="text-naita-muted">
              Override any institutional UI translation key live across English, Sinhala, or Tamil.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={transForm.lang}
                onChange={(e) => setTransForm({ ...transForm, lang: e.target.value as any })}
                className="px-3 py-2 border rounded-lg bg-white"
              >
                <option value="en">English (en)</option>
                <option value="si">Sinhala (si - සිංහල)</option>
                <option value="ta">Tamil (ta - தமிழ்)</option>
              </select>
              <input
                required
                placeholder="Key e.g. hero.title"
                value={transForm.nsKey}
                onChange={(e) => setTransForm({ ...transForm, nsKey: e.target.value })}
                className="px-3 py-2 border rounded-lg"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Translated text..."
              value={transForm.value}
              onChange={(e) => setTransForm({ ...transForm, value: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg"
            />
            <button type="submit" className="px-5 py-2 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
              Save Translation
            </button>
          </form>
        )}

        {/* TAB 10: STAFF & ROLE MANAGEMENT (SUPER ADMINISTRATOR ONLY) */}
        {tab === 'security' && !isSuperAdmin && (
          <div className="bg-white border-2 border-red-200 rounded-2xl p-8 max-w-xl text-xs space-y-2">
            <h2 className="text-base font-extrabold text-red-900">Restricted Access — Super Administrator Only</h2>
            <p className="text-naita-muted">
              Only the <strong>Super Administrator</strong> account is authorized to add staff members, modify admin details, or manage institutional RBAC roles.
            </p>
          </div>
        )}

        {tab === 'security' && isSuperAdmin && (
          <div className="space-y-6 text-xs">
            <div>
              <h1 className="text-2xl font-extrabold text-naita-ink">Staff &amp; Role Management (Super Administrator Only)</h1>
              <p className="text-naita-muted mt-0.5">
                Restricted solely to Super Administrator. Create staff accounts, edit emails/names/departments, assign roles, reset passwords, or revoke access.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Add Staff Member Form */}
              <form
                onSubmit={handleCreateStaff}
                className="bg-white border border-naita-border rounded-xl p-5 space-y-3"
              >
                <h2 className="text-sm font-bold flex items-center gap-1.5 text-naita-maroon">
                  <UserPlus className="w-4 h-4" /> Add New Staff Member
                </h2>
                <input
                  required
                  placeholder="Staff Username (e.g. kamal.staff) *"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <input
                  required
                  type="email"
                  placeholder="Official Email (e.g. kamal@naita.gov.lk) *"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <input
                  required
                  placeholder="Full Name *"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <input
                  placeholder="Department / District Office (Optional)"
                  value={newUser.department}
                  onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <input
                  required
                  type="password"
                  minLength={6}
                  placeholder="Initial Password (min 6 chars) *"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                />
                <select
                  value={newUser.roleName}
                  onChange={(e) => setNewUser({ ...newUser, roleName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg bg-white font-semibold"
                >
                  {usersData.roles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={newUser.assignedDistrict}
                    onChange={(e) => setNewUser({ ...newUser, assignedDistrict: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="">Assigned District (All / HQ)</option>
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d} District
                      </option>
                    ))}
                  </select>
                  <select
                    value={newUser.assignedInstitutionId}
                    onChange={(e) => setNewUser({ ...newUser, assignedInstitutionId: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg bg-white"
                  >
                    <option value="">Assigned District Office (Optional)</option>
                    {institutions
                      .filter(
                        (inst) =>
                          !newUser.assignedDistrict ||
                          inst.district?.toLowerCase() === newUser.assignedDistrict.toLowerCase()
                      )
                      .map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.name} ({inst.district})
                        </option>
                      ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-naita-maroon hover:bg-naita-maroon-dark text-white font-bold cursor-pointer"
                >
                  Create Staff Account
                </button>
              </form>

              {/* Active Staff Directory & Editor */}
              <div className="xl:col-span-2 bg-white border border-naita-border rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">Staff Accounts Directory ({usersData.users.length})</h2>
                  <span className="text-naita-muted">Edit roles, toggle access, reset passwords, or remove staff</span>
                </div>

                {editingStaff && (
                  <form
                    onSubmit={handleUpdateStaff}
                    className="p-4 rounded-xl bg-naita-surface border-2 border-naita-maroon space-y-3"
                  >
                    <h3 className="font-bold text-naita-maroon">Editing Staff Member: {editingStaff.email}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div>
                        <label className="block font-bold mb-1">Full Name *</label>
                        <input
                          required
                          value={editingStaff.full_name}
                          onChange={(e) => setEditingStaff({ ...editingStaff, full_name: e.target.value })}
                          placeholder="Full Name"
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Staff Username</label>
                        <input
                          value={editingStaff.username || ''}
                          onChange={(e) => setEditingStaff({ ...editingStaff, username: e.target.value })}
                          placeholder="Username"
                          className="w-full px-3 py-2 border rounded-lg bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Official Email *</label>
                        <input
                          required
                          type="email"
                          value={editingStaff.email || ''}
                          onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })}
                          placeholder="Official Email"
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Department / Division</label>
                        <input
                          value={editingStaff.department || ''}
                          onChange={(e) => setEditingStaff({ ...editingStaff, department: e.target.value })}
                          placeholder="Department"
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Assigned Institutional Role</label>
                        <select
                          value={editingStaff.role_name}
                          disabled={editingStaff.id === user.id}
                          onChange={(e) => setEditingStaff({ ...editingStaff, role_name: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white font-semibold disabled:opacity-60"
                        >
                          {usersData.roles.map((r) => (
                            <option key={r.id} value={r.name}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Assigned District (for District Student Managers)</label>
                        <select
                          value={editingStaff.assigned_district || ''}
                          onChange={(e) => setEditingStaff({ ...editingStaff, assigned_district: e.target.value })}
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="">All / Head Office</option>
                          {SRI_LANKA_DISTRICTS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Assigned District Office / Institute</label>
                        <select
                          value={editingStaff.assigned_institution_id || ''}
                          onChange={(e) =>
                            setEditingStaff({
                              ...editingStaff,
                              assigned_institution_id: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="w-full px-3 py-2 border rounded-lg bg-white"
                        >
                          <option value="">None / District-wide</option>
                          {institutions
                            .filter(
                              (inst) =>
                                !editingStaff.assigned_district ||
                                inst.district?.toLowerCase() === editingStaff.assigned_district.toLowerCase()
                            )
                            .map((inst) => (
                              <option key={inst.id} value={inst.id}>
                                {inst.name} ({inst.district})
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                        Save Staff Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStaff(null)}
                        className="px-3.5 py-1.5 rounded-lg border bg-white font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {resetPwUser && (
                  <form
                    onSubmit={handleResetStaffPassword}
                    className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex flex-wrap items-center gap-2"
                  >
                    <span className="font-bold text-amber-950">Reset password for {resetPwUser.name}:</span>
                    <input
                      required
                      type="password"
                      minLength={6}
                      placeholder="New password (min 6 chars)"
                      value={resetPwUser.password}
                      onChange={(e) => setResetPwUser({ ...resetPwUser, password: e.target.value })}
                      className="px-3 py-1.5 border rounded-lg bg-white"
                    />
                    <button type="submit" className="px-3 py-1.5 rounded-lg bg-naita-maroon text-white font-bold cursor-pointer">
                      Save Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetPwUser(null)}
                      className="px-3 py-1.5 rounded-lg border bg-white font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </form>
                )}

                <div className="space-y-2 max-h-[420px] overflow-y-auto">
                  {usersData.users.map((u) => {
                    const isSelf = u.id === user.id;
                    return (
                      <div
                        key={u.id}
                        className="p-3 rounded-lg bg-naita-surface border border-naita-border flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-[180px]">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-naita-ink">{u.full_name}</span>
                            {u.username && (
                              <span className="font-mono text-[11px] bg-white border border-naita-border px-1.5 py-0.5 rounded">
                                @{u.username}
                              </span>
                            )}
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                u.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {u.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </div>
                          <p className="text-naita-muted">
                            {u.email} {u.department ? `• ${u.department}` : ''}
                            {u.assigned_district ? ` • Assigned District: ${u.assigned_district}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <select
                            value={u.role_name}
                            disabled={isSelf}
                            onChange={(e) => handleQuickRoleChange(u.id, e.target.value)}
                            className="px-2 py-1 border border-naita-border rounded bg-white font-semibold text-naita-maroon disabled:opacity-60"
                          >
                            {usersData.roles.map((r) => (
                              <option key={r.id} value={r.name}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setEditingStaff(u)}
                            className="p-1.5 rounded border border-naita-border bg-white hover:bg-stone-100 cursor-pointer"
                            title="Edit Details"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setResetPwUser({ id: u.id, name: u.full_name, password: '' })}
                            className="p-1.5 rounded border border-naita-border bg-white hover:bg-stone-100 cursor-pointer"
                            title="Reset Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleStaffActive(u)}
                            className="p-1.5 rounded border border-naita-border bg-white hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                            title={u.is_active ? 'Disable Account' : 'Enable Account'}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleDeleteStaff(u)}
                            className="p-1.5 rounded border border-naita-border bg-white text-red-700 hover:bg-red-50 disabled:opacity-40 cursor-pointer"
                            title="Remove Staff Member"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Institutional Roles Matrix, Portal Area Controls & Audit Trail */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-naita-border rounded-xl p-5 space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-naita-maroon">Dynamic RBAC Roles &amp; Editable Portal Areas</h2>
                  <p className="text-naita-muted text-[11px]">
                    Super Admin controls which portal areas each staff role can view and edit, or create new custom roles.
                  </p>
                </div>

                {/* Create New Role */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.adminCreateRole(newRole);
                      setNewRole({ name: '', description: '', permissions: ['applications:read'] });
                      notify('New role created with assigned portal areas.');
                      loadTab('security');
                    } catch (err: any) {
                      setError(err.message || 'Failed to create role');
                    }
                  }}
                  className="p-3.5 rounded-xl bg-naita-surface border border-naita-border space-y-2.5"
                >
                  <p className="font-bold text-naita-ink">Add New Portal Role</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      required
                      value={newRole.name}
                      onChange={(e) => setNewRole({ ...newRole, name: e.target.value })}
                      placeholder="Role Name (e.g. Regional Coordinator)"
                      className="px-2.5 py-1.5 border rounded-lg bg-white"
                    />
                    <input
                      required
                      value={newRole.description}
                      onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                      placeholder="Role Responsibility Description"
                      className="px-2.5 py-1.5 border rounded-lg bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-2 bg-white rounded-lg border border-naita-border">
                    {permissionAreas.map((area) => {
                      const checked = newRole.permissions.includes(area.key);
                      return (
                        <label key={area.key} className="flex items-start gap-1.5 cursor-pointer text-[11px]">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...newRole.permissions, area.key]
                                : newRole.permissions.filter((p) => p !== area.key);
                              setNewRole({ ...newRole, permissions: next });
                            }}
                          />
                          <span>
                            <strong>{area.area}:</strong> {area.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-naita-maroon text-white font-bold hover:bg-naita-maroon-dark cursor-pointer"
                  >
                    + Create Role &amp; Portal Areas
                  </button>
                </form>

                {/* Existing Roles Editor */}
                <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                  {usersData.roles.map((r) => {
                    const parsedPerms: string[] = (() => {
                      try {
                        return JSON.parse(r.permissions_json || '[]');
                      } catch {
                        return [];
                      }
                    })();
                    const draft = rolePermsDraft[r.id] || {
                      description: r.description || '',
                      permissions: parsedPerms,
                    };
                    const isLockedRole = r.name === 'Super Administrator';
                    const isProtectedCore = r.name === 'Super Administrator' || r.name === 'District Student Manager';
                    return (
                      <div key={r.id} className="p-3 rounded-xl bg-naita-surface border border-naita-border space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-naita-maroon">{r.name}</p>
                            <p className="text-[11px] text-naita-muted">{r.description}</p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {!isLockedRole && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await api.adminUpdateRole(r.id, {
                                      description: draft.description,
                                      permissions: draft.permissions,
                                    });
                                    notify(`Updated portal areas for ${r.name}.`);
                                    loadTab('security');
                                  } catch (err: any) {
                                    setError(err.message || 'Failed to update role');
                                  }
                                }}
                                className="px-2.5 py-1 rounded bg-naita-maroon text-white font-bold text-[11px] cursor-pointer"
                              >
                                Save Role Areas
                              </button>
                            )}
                            {!isProtectedCore && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (!window.confirm(`Delete role "${r.name}"?`)) return;
                                  try {
                                    await api.adminDeleteRole(r.id);
                                    notify(`Deleted role ${r.name}.`);
                                    loadTab('security');
                                  } catch (err: any) {
                                    setError(err.message || 'Cannot delete role');
                                  }
                                }}
                                className="p-1 rounded border border-red-200 bg-white text-red-700 hover:bg-red-50 cursor-pointer"
                                title="Delete Role"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        {isLockedRole ? (
                          <p className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded px-2 py-1">
                            Unrestricted wildcard access (`*`) across all NAITA portal areas &amp; staff administration.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                            {permissionAreas.map((area) => {
                              const domainPrefix = area.key.split(':')[0];
                              const isChecked =
                                draft.permissions.includes(area.key) ||
                                draft.permissions.includes(`${domainPrefix}:*`) ||
                                draft.permissions.includes('*');
                              return (
                                <label key={area.key} className="flex items-start gap-1.5 cursor-pointer text-[11px] bg-white p-1.5 rounded border border-naita-border/60">
                                  <input
                                    type="checkbox"
                                    checked={isChecked}
                                    onChange={(e) => {
                                      const base = draft.permissions.filter((p) => p !== `${domainPrefix}:*`);
                                      const nextPerms = e.target.checked
                                        ? Array.from(new Set([...base, area.key]))
                                        : base.filter((p) => p !== area.key);
                                      setRolePermsDraft({
                                        ...rolePermsDraft,
                                        [r.id]: { ...draft, permissions: nextPerms },
                                      });
                                    }}
                                  />
                                  <span>
                                    <strong className="text-naita-ink">{area.area}:</strong> {area.label}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white border border-naita-border rounded-xl p-5 space-y-2">
                <h2 className="text-sm font-bold">Immutable Administrative Audit Trail</h2>
                <div className="max-h-72 overflow-y-auto space-y-1.5">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-2 rounded bg-naita-surface flex flex-wrap justify-between gap-2">
                      <span>
                        <strong>{log.action}</strong> • {log.resource_type} #{log.resource_id} • {log.actor_email} (
                        {log.actor_role})
                      </span>
                      <span className="text-naita-muted">{log.created_at}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
