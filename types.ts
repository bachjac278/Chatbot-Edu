export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface CourseData {
  total: number;
  under5: number;
  _5to8: number;
  over8: number;
  under5Pct: number;
  _5to8Pct: number;
  over8Pct: number;
}

export interface InternalCourseDifficulty {
  all: CourseData;
  dtts?: CourseData; // Optional for cases where DTTS data might not exist
}

export interface InternalDatabase {
  courseDifficulty: {
    [key: string]: InternalCourseDifficulty;
  };
  scholarshipInfo: {
    [key: string]: string;
  };
  internationalCooperation: string;
  studentActivities: string;
  universitySkills: {
    [key: string]: string;
  };
  defaultNoData: string;
}