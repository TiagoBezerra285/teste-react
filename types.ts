
export enum Role {
  CITIZEN = 'CITIZEN',
  FIELD_TEAM = 'FIELD_TEAM',
  MANAGER = 'MANAGER',
  PUBLIC = 'PUBLIC'
}

export enum OccurrenceStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CANCELLED = 'CANCELLED'
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Occurrence {
  id: string;
  protocol: string;
  title: string;
  description: string;
  category: string;
  status: OccurrenceStatus;
  priority: Priority;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  imageBefore?: string;
  imageAfter?: string;
  citizenId: string;
  assignedTo?: string;
  createdAt: number;
  updatedAt: number;
  slaDeadline: number;
  comments: Comment[];
}

export interface Comment {
  id: string;
  author: string;
  text: string;
  timestamp: number;
  isInternal: boolean;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  slaHours: number;
}
