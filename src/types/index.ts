

import type { Timestamp } from 'firebase/firestore'; // Assuming usage of Firebase SDK Timestamp

// New User type for Firestore user collection
export interface User {
  uid: string;
  name: string;
  email: string;
  roles?: UserRole[];
  status?: UserRequestStatus;
  profilePhotoUrl?: string;
  languagePreference?: 'en' | 'zh' | 'ms' | 'ta';
  createdAt: Timestamp;
  updatedAt: Timestamp;
  currentInjury?: string;
  functionalDescription?: string;
  aiSuggestedPhase?: string;
}

export type UserRole = 'Admin' | 'User' | 'Audit';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  photoURL?: string | null;
  injuryHistory?: string[];
  currentInjury?: string;
  recoveryStage?: string; // e.g., 'early rehabilitation', 'mid-stage', 'late-stage', 'maintenance'
  lastActivity?: Timestamp | Date; // Using Date for easier client-side handling, convert to Timestamp for Firebase
  // Fields to store details from signup for assessment
  medicalDocumentName?: string;
  medicalDocumentDate?: string | Date; // Date of the medical document
  medicalDocumentDataUri?: string; // Data URI of the uploaded medical document
  functionalDescription?: string;
  roles?: UserRole[];
}

export interface Exercise {
  id: string;
  name: string;
  description:string;
  videoURL: string;
  targetMuscles: string[];
  injurySuitability: string[]; // Injuries this exercise is suitable for
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  equipmentNeeded?: string[];
  imageURL?: string; // For thumbnail or if video not available
  rationale?: string;
  guidelineReference?: string;
}

export interface ProgressEntry {
  date: Timestamp | Date;
  completedSets?: number;
  completedReps?: number;
  feedbackScore?: number; // e.g., 1-5 scale
  formErrors?: string[];
  notes?: string;
}

export interface UserExercise {
  id: string; // Auto-generated
  userId: string;
  exerciseId: string;
  exerciseName?: string; // Denormalized for easier display
  description?: string; // Denormalized for easier display
  assignedDate: Timestamp | Date;
  sets: number;
  reps: number;
  progress?: ProgressEntry[]; // Array to track multiple sessions of the same assigned exercise
  status: 'assigned' | 'in-progress' | 'completed' | 'skipped';
  // Additional fields for AI form correction insights
  avgFormScore?: number;
  commonMistakes?: string[];
  // Reference to specific plan if multiple plans exist
  planId?: string;
}

export interface Milestone {
  id: string; // Auto-generated
  userId: string;
  name: string; // e.g., 'Pain-free walking for 10 minutes', 'Achieve 90-degree knee flexion'
  description?: string;
  targetDate?: Timestamp | Date;
  completionDate?: Timestamp | Date;
  status: 'pending' | 'in-progress' | 'achieved' | 'missed';
  relatedExercises?: string[]; // IDs of exercises contributing to this milestone
  assignedDate?: Timestamp | Date; // Added for progress calculation if needed
}

// For AI Generated Exercise Plan
export interface AIExerciseDetail { // Renamed from AIExercise for clarity, represents one exercise's full details
  name: string;
  description: string;
  sets: number;
  reps: number;
}

export interface WeeklyScheduleDay {
  day: string;
  type: "workout" | "rest";
  exercises?: string[]; // Array of exercise names for this day
  notes?: string;
}

export interface AIGeneratedPlan {
  detailedExercises: AIExerciseDetail[];
  weeklySchedule: WeeklyScheduleDay[];
  overallNotes: string;
}


// For AI Performance Insights
export interface AIPerformanceSummary {
  summary: string;
}

// For AI Pain Protocol Suggestion
export type SuggestPainProtocolInput = import('@/ai/flows/suggest-pain-protocol-flow').SuggestPainProtocolInput;
export type SuggestPainProtocolOutput = import('@/ai/flows/suggest-pain-protocol-flow').SuggestPainProtocolOutput;

// For AI Audio Generation
export type GenerateAudioInput = import('@/ai/flows/generate-audio-flow').GenerateAudioInput;
export type GenerateAudioOutput = import('@/ai/flows/generate-audio-flow').GenerateAudioOutput;


// For Admin Panel
export type UserRequestStatus = 'pending' | 'approved' | 'denied';

export interface NewUserRequest {
  id: string;
  displayName: string;
  email: string;
  requestedDate: Date;
  status: UserRequestStatus;
  roles?: UserRole[];
  photoURL?: string;
  currentInjury?: string;
  medicalDocumentName?: string; // Name of the uploaded medical document
  functionalDescription?: string; // User's description of their functional abilities
  aiSuggestedPhase?: string; // AI suggested phase after initial assessment
}

export type FeedbackType = 'bug' | 'feature';

export interface FeedbackEntry {
  id: string;
  userId: string;
  userName: string; // Denormalized for easier display
  userEmail: string; // Denormalized
  submissionDate: Date;
  feedbackType: FeedbackType;
  message: string;
  isRead: boolean;
  pageContext?: string; // e.g., 'Exercise Library', 'Dashboard'
}

// For AI Milestone Assessment
// Re-exporting the types directly from the flow file is preferred for 'use server' compatibility
export type GenerateMilestoneAssessmentInput = import('@/ai/flows/generate-milestone-assessment-flow').GenerateMilestoneAssessmentInput;
export type GenerateMilestoneAssessmentOutput = import('@/ai/flows/generate-milestone-assessment-flow').GenerateMilestoneAssessmentOutput;

// For Audit Logging
export type AuditActionType =
  | 'USER_LOGIN_SUCCESS'
  | 'USER_LOGIN_FAILURE'
  | 'USER_SIGNUP_REQUEST'
  | 'USER_PHASE_UPDATED'
  | 'ADMIN_USER_STATUS_UPDATED'
  | 'ADMIN_USER_ROLE_UPDATED'
  | 'ADMIN_USER_DELETED' // Added action type
  | 'AI_PLAN_GENERATED'
  | 'AI_ASSESSMENT_GENERATED'
  | 'DATA_EXPORTED_BY_ADMIN'
  | 'PILOT_PROJECT_CREATED'
  | 'REPORT_GENERATED';

export interface AuditLogEntry {
  id: string; // Auto-generated by Firestore
  timestamp: Timestamp | Date; // Firestore serverTimestamp
  userId: string; // ID of the user performing the action, or 'system' or 'admin_system'
  userEmail?: string; // Email of the user, if applicable
  actionType: AuditActionType;
  details?: Record<string, any>; // Flexible field for action-specific data
  // Potentially: ipAddress, userAgent (harder to get reliably in all serverless contexts)
}


// For A/B Testing / Pilot Projects
export interface PilotProject {
    id: string;
    name: string;
    status: 'pending' | 'active' | 'completed';
    startDate: Date;
    endDate: Date;
    groupA_protocol: string;
    groupB_protocol: string;
    participants: number;
}

export interface CostEffectivenessReport {
    projectId: string;
    generatedDate: Date;
    summary: {
        objective: string;
        outcome: string;
        recommendation: string;
    };
    costAnalysis: {
        groupA_avgCost: number;
        groupB_avgCost: number;
        notes: string;
    };
    outcomeAnalysis: {
        chartData: { name: string; "AI Protocol (A)": number; "Standard Care (B)": number }[];
        notes: string;
    };
}

// For SaMD Certification Tracking
export type TaskStatus = 'completed' | 'in-progress' | 'not-started' | 'at-risk';

export interface AssignedMember {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface SaMDCertificationTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  deadline: Date;
  assigned: AssignedMember[];
  progress?: number;
}

    