export interface EducationDetail {
  monogram: string;
  institution: string;
  degree: string;
  location: string;
  period: string;
  cgpa: string;
  bullets: string[];
  courses: string[];
}

export interface SchoolEntry {
  school: string;
  credential: string;
  year: string;
  score: string;
}

export interface RelevantCourseworkItem {
  course: string;
  grade: 'A+' | 'A';
  relevance: string;
}

export const RELEVANT_COURSEWORK: RelevantCourseworkItem[] = [
  { course: 'Artificial Intelligence', grade: 'A+', relevance: 'Direct AI relevance' },
  { course: 'Machine Learning', grade: 'A+', relevance: 'Essential for ML career' },
  {
    course: 'Probability & Statistical Numerical Methods',
    grade: 'A+',
    relevance: 'Important ML foundation',
  },
  {
    course: 'Object Oriented Programming using C++',
    grade: 'A+',
    relevance: 'Programming foundation',
  },
  { course: 'Computer Organization', grade: 'A+', relevance: 'Core CS foundation' },
  { course: 'Discrete Mathematics', grade: 'A', relevance: 'Theoretical CS foundation' },
  {
    course: 'Design & Analysis of Algorithms',
    grade: 'A',
    relevance: 'Important for MSCS',
  },
  { course: 'Data Structures', grade: 'A', relevance: 'Core CS and interviews' },
  { course: 'Software Engineering', grade: 'A', relevance: 'Software development' },
  { course: 'Computer Programming', grade: 'A', relevance: 'Programming foundation' },
  { course: 'Cryptography', grade: 'A', relevance: 'Mathematics and security' },
  { course: 'Enterprise Java', grade: 'A', relevance: 'Software engineering' },
  {
    course: 'Engineering Mathematics-I',
    grade: 'A',
    relevance: 'Mathematical foundation',
  },
  {
    course: 'Engineering Mathematics-II',
    grade: 'A+',
    relevance: 'Mathematical foundation',
  },
];

export const UNIVERSITY_EDUCATION: EducationDetail = {
  monogram: 'IIIT',
  institution: 'Indian Institute of Information Technology (IIIT), Sonepat',
  degree: 'B.Tech in Information Technology',
  location: 'Sonepat, India',
  period: 'Jul 2023 – May 2027 (Expected)',
  cgpa: '8.7391 / 10 CGPA (up to 6th semester)',
  bullets: [
    'Focused on software engineering, backend systems, algorithms, and practical AI/ML applications.',
    'ICPC Asia West Amritapuri Regionalist (2025) and Kanpur Regional Qualifier (2026).',
    'JEE Main & JEE Advanced qualified.',
  ],
  courses: [
    'Data Structures',
    'Design & Analysis of Algorithms',
    'Discrete Mathematics',
    'Number Theory',
    'Object-Oriented Programming (C++, Java)',
    'Operating Systems',
    'Database Management Systems',
    'Computer Networks',
    'Computer Organization',
    'Machine Learning',
    'Artificial Intelligence',
    'Software Engineering',
    'Compiler Design',
    'Information Security & Cryptography',
    'Data Warehousing & Data Mining',
    'Probability, Statistics & Numerical Methods',
    'Automata & Formal Languages',
    'Operational Research',
  ],
};

export const SCHOOL_EDUCATION: SchoolEntry[] = [
  {
    school: 'Puna International School, Zundal, Gandhinagar',
    credential: 'Class 12 · CBSE',
    year: '2022',
    score: '88.40 / 100',
  },
  {
    school: 'Bhagwati International Public School, Patan',
    credential: 'Class 10 · CBSE',
    year: '2020',
    score: '87.40 / 100',
  },
];
