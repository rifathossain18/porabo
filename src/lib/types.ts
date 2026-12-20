export type UserRole = 'STUDENT' | 'TUTOR';
export type PostStatus = 'OPEN' | 'MATCHED' | 'CLOSED' | 'CANCELLED';
export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';
export type GenderPreference = 'ANY' | 'MALE_ONLY' | 'FEMALE_ONLY';
export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type TuitionMode = 'ONLINE' | 'OFFLINE' | 'BOTH';
export type WeekDay = 'SAT' | 'SUN' | 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI';
export type IdentityDocumentType = 'NID' | 'BIRTH_CERTIFICATE';

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface VerificationDocumentSet {
  identityDocumentType: IdentityDocumentType;
  identityFront?: string;
  identityBack?: string;
  studentIdFront?: string;
  studentIdBack?: string;
  selfie?: string;
}

export interface RegistrationVerificationDocuments
  extends VerificationDocumentSet {
  identityFront: string;
  studentIdFront: string;
  selfie: string;
}

export interface TeacherVerificationResubmission {
  profilePicture: string;
  institution: string;
  department: string;
  academicYear: string;
  nidNumber: string;
  studentIdCardRoll: string;
  studentIdCardReg: string;
  verificationDocuments: RegistrationVerificationDocuments;
}

export interface WeeklyScheduleSlot {
  day: WeekDay;
  startTime: string;
  endTime: string;
}

export interface EducationalDegree {
  degreeName: string;
  institution: string;
  passingYear: string;
  result?: string;
}

export interface CategoricalRating {
  punctuality: number;
  subjectMastery: number;
  teachingStyle: number;
  overall: number;
  totalReviews: number;
}

export interface StudentReview {
  id: string;
  tutorId: string;
  postId: string;
  applicationId: string;
  studentId: string;
  studentName: string;
  studentPhotoUrl?: string;
  studentRoleOrGrade: string;
  punctuality: number;
  subjectMastery: number;
  teachingStyle: number;
  overall: number;
  comment: string;
  status: ReviewStatus;
  approvedAt?: string;
  rejectedReason?: string;
  acceptedAt?: string;
  createdAt: string;
}

export type UserGender = 'MALE' | 'FEMALE';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface TeachingHistoryMilestone {
  year: string;
  title: string;
  organizationOrArea: string;
  studentsCount: number;
  highlight: string;
}

export interface User {
  id: string;
  email: string;
  phone: string;
  guardianName?: string;
  guardianPhone?: string;
  password?: string;
  whatsapp?: string;
  role: UserRole;
  fullName: string;
  gender?: UserGender;
  avatarUrl?: string;
  bio?: string;
  district: string;
  areaName: string;
  exactAddress: string;
  latitude: number;
  longitude: number;

  // 🆕 Profile Picture (base64 data URL)
  profilePicture?: string;

  verificationStatus?: VerificationStatus;
  verificationRejectionReason?: string;
  selfiePhotoUrl?: string;
  nidNumber?: string;
  nidDocumentUrl?: string;
  nidFrontDocumentUrl?: string;
  nidBackDocumentUrl?: string;
  studentIdCardUrl?: string;
  studentIdCardRoll?: string;
  studentIdCardReg?: string;
  department?: string;
  academicYear?: string;
  verificationSubmittedAt?: string;

  yearsOfExperience?: number;
  degrees?: EducationalDegree[];
  subjectsTaught?: string[];
  gradesTaught?: string[];
  institution?: string;
  qualifications?: string;
  rating?: number;
  totalReviews?: number;
  ratingsBreakdown?: CategoricalRating;
  teachingHistory?: TeachingHistoryMilestone[];
  reviews?: StudentReview[];
  teachingPhilosophy?: string;
  hourlyOrMonthlyRate?: number;
  isVerified?: boolean;
  isBanned?: boolean;
  banReason?: string;
}

export interface ChatConversation {
  id: string;
  applicationId: string;
  postId: string;
  postTitle: string;
  studentId: string;
  studentName: string;
  tutorId: string;
  tutorName: string;
  createdAt: string;
  lastMessageAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  body: string;
  createdAt: string;
  expiresAt: string;
}

export interface ChatReport {
  id: string;
  conversationId: string;
  reporterId: string;
  reporterName: string;
  reportedUserId: string;
  reportedUserName: string;
  reportedMessageId?: string;
  reason: string;
  status: "OPEN" | "REVIEWED";
  createdAt: string;
}

export interface TuitionPost {
  id: string;
  studentId: string;
  studentName: string;
  studentPhone?: string;
  studentWhatsapp?: string;
  title: string;
  subject: string;
  gradeLevel: string;
  curriculum: string;
  daysPerWeek: number;
  hoursPerDay: number;
  salaryBudget: number;
  genderPreference: GenderPreference;
  district: string;
  areaName: string;
  exactAddress: string;
  latitude: number;
  longitude: number;
  specialRequirements?: string;
  status: PostStatus;
  approvalStatus?: 'APPROVED' | 'PENDING' | 'REJECTED';
  isSystemPost?: boolean;
  isFoundTutor?: boolean;
  acceptedTutorId?: string;
  acceptedAt?: string;
  createdAt: string;
  distanceKm?: number;
  applicationsCount?: number;
  isBookmarked?: boolean;
  tuitionMode?: TuitionMode;
  weeklySchedule?: WeeklyScheduleSlot[];
}

export interface TuitionApplication {
  id: string;
  postId: string;
  tutorId: string;
  tutorName: string;
  tutorAvatar?: string;
  tutorQualifications?: string;
  tutorInstitution?: string;
  tutorRating?: number;
  tutorExperienceYears?: number;
  tutorSubjects?: string[];
  tutorDistanceKm?: number;
  proposedSalary: number;
  availableSchedule: string;
  message: string;
  status: ApplicationStatus;
  statusReason?: string;
  statusUpdatedAt?: string;
  acceptedAt?: string;
  createdAt: string;
  tutorPhone?: string;
  tutorWhatsapp?: string;
  // 🆕 Student info captured on accept (survives post deletion)
  studentId?: string;
  studentName?: string;
  studentPhone?: string;
  studentWhatsapp?: string;
  studentExactAddress?: string;
  studentAreaName?: string;
  studentDistrict?: string;
}

export interface FilterState {
  subject: string;
  minBudget: number;
  maxBudget: number;
  gradeLevel: string;
  district: string;
  onlyBookmarked: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'APPLICATION_RECEIVED' | 'APPLICATION_ACCEPTED' | 'APPLICATION_REJECTED' | 'POST_APPROVED' | 'POST_REJECTED' | 'SYSTEM';
  isRead: boolean;
  createdAt: string;
  postId?: string;
  linkText?: string;
}