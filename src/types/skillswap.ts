export type RequestStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface Student {
  id: number;
  uid: string;
  name: string;
  email: string;
  teach: string;
  learn: string;
}

export interface ExchangeRequest {
  id: string;
  fromUid: string;
  toUid: string;
  fromName: string;
  toName: string;
  offer: string;
  want: string;
  status: RequestStatus;
}

export interface CMatch {
  a: number;
  b: number;
  score: number;
  reciprocal: boolean;
  canTeach: string[];
  canLearn: string[];
}

export interface MatchInfo {
  score: number;
  reciprocal: boolean;
  canTeach: string[];
  canLearn: string[];
  fromC: boolean;
}

export interface ToastNotice {
  id: number;
  tone: 'success' | 'info' | 'error';
  message: string;
}
