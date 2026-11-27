import type { IconName } from "@/components/ui/icon";

export const school = {
  name: "Oakridge Academy",
  year: "2026 – 2027",
  term: "Fall semester",
  date: "Friday, November 27, 2026",
  reportDate: "2026-11-27",
  students: 1248,
  teachers: 64,
  classes: 42,
  present: 1176,
  absent: 48,
  late: 24,
};

export const navigation: { label: string; href: string; icon: IconName }[] = [
  { label: "Dashboard", href: "/", icon: "dashboard" },
  { label: "Students", href: "/students", icon: "students" },
  { label: "Teachers", href: "/teachers", icon: "teachers" },
  { label: "Classes", href: "/classes", icon: "classes" },
  { label: "Attendance", href: "/attendance", icon: "attendance" },
  { label: "Results", href: "/results", icon: "results" },
  { label: "Settings", href: "/settings", icon: "settings" },
];

export const metrics: {
  label: string;
  value: string;
  change: string;
  detail: string;
  icon: IconName;
  color: "orange" | "purple" | "blue" | "green";
  points: number[];
  href: string;
}[] = [
  { label: "Total students", value: school.students.toLocaleString("en-US"), change: "+8.2%", detail: "vs. last semester", icon: "students", color: "orange", points: [19, 24, 20, 30, 27, 37, 34, 47, 43, 53], href: "/students" },
  { label: "Total teachers", value: String(school.teachers), change: "+4.9%", detail: "vs. last semester", icon: "teachers", color: "purple", points: [22, 22, 30, 28, 38, 34, 40, 39, 47, 47], href: "/teachers" },
  { label: "Active classes", value: String(school.classes), change: "+2 classes", detail: "this semester", icon: "classes", color: "blue", points: [18, 18, 28, 28, 28, 37, 37, 37, 48, 48], href: "/classes" },
  { label: "Today's attendance", value: `${((school.present / school.students) * 100).toFixed(1)}%`, change: "+2.1 pts", detail: "vs. last Friday", icon: "attendance", color: "green", points: [21, 33, 27, 41, 31, 43, 37, 46, 39, 48], href: "/attendance" },
];

export const attendancePeriods = {
  "This week": { dates: ["Nov 23", "Nov 24", "Nov 25", "Nov 26", "Nov 27"], values: [93.4, 95.8, 92.1, 96.5, 94.2] },
  "Last week": { dates: ["Nov 16", "Nov 17", "Nov 18", "Nov 19", "Nov 20"], values: [90.3, 93.8, 91.6, 94.1, 92.1] },
};

export const activities: {
  id: number;
  title: string;
  description: string;
  time: string;
  icon: IconName;
  color: string;
  category: string;
  href: string;
}[] = [
  { id: 1, title: "A new chapter for 3 students", description: "Emma Wilson and 2 others joined Grade 10.", time: "10 minutes ago", icon: "students", color: "orange", category: "Enrollment", href: "/students" },
  { id: 2, title: "Attendance is all caught up", description: "Sarah Johnson submitted attendance for Grade 9A.", time: "25 minutes ago", icon: "attendance", color: "green", category: "Attendance", href: "/attendance" },
  { id: 3, title: "Midterm results are ready", description: "Mathematics results published for Grade 11.", time: "1 hour ago", icon: "results", color: "purple", category: "Academics", href: "/results" },
  { id: 4, title: "Welcome to the team, Michael!", description: "Michael Chen joined the Science department.", time: "2 hours ago", icon: "teachers", color: "blue", category: "Faculty", href: "/teachers" },
  { id: 5, title: "A little more room to learn", description: "Grade 10C moved to the new Science building.", time: "3 hours ago", icon: "classes", color: "orange", category: "Classes", href: "/classes" },
  { id: 6, title: "English results published", description: "Grade 12 English assessments are now available.", time: "Yesterday", icon: "results", color: "purple", category: "Academics", href: "/results" },
];

export const events = [
  { id: 1, day: "30", month: "NOV", title: "Parent–teacher meet", time: "9:00 AM – 12:00 PM", location: "Main auditorium", category: "Community", color: "orange", description: "A chance for families and teachers to connect, celebrate progress, and discuss goals for the next semester." },
  { id: 2, day: "02", month: "DEC", title: "Science exhibition", time: "10:00 AM – 2:00 PM", location: "Science building", category: "Academic", color: "purple", description: "Explore student-led experiments and projects from Grades 9–12. All students, faculty, and families are welcome." },
  { id: 3, day: "04", month: "DEC", title: "Annual sports day", time: "8:00 AM – 3:00 PM", location: "School sports ground", category: "Sports", color: "blue", description: "A full day of track and field, team games, and school spirit. Students should bring their sports uniform and a water bottle." },
];

export const grades = [
  { label: "Grade 9", count: 320, color: "#ec8656", sections: "11 classes" },
  { label: "Grade 10", count: 306, color: "#a397d1", sections: "10 classes" },
  { label: "Grade 11", count: 328, color: "#7fa8d0", sections: "11 classes" },
  { label: "Grade 12", count: 294, color: "#79b8a1", sections: "10 classes" },
];

export type SampleDirectory = { description: string; columns: string[]; rows: string[][] };

export const directories: Record<string, SampleDirectory> = {
  students: {
    description: "Big potential. Bright futures. Meet your school community.",
    columns: ["Student", "Student ID", "Class", "Guardian", "Status"],
    rows: [
      ["Emma Wilson", "ST-2026-1248", "Grade 10A", "Olivia Wilson", "Active"],
      ["Noah Thompson", "ST-2026-1247", "Grade 10B", "James Thompson", "Active"],
      ["Sophia Patel", "ST-2026-1246", "Grade 10A", "Priya Patel", "Active"],
      ["Liam Anderson", "ST-2026-1182", "Grade 9A", "Charlotte Anderson", "Active"],
      ["Isabella Garcia", "ST-2026-1093", "Grade 11B", "Daniel Garcia", "Active"],
      ["Ethan Brooks", "ST-2026-1014", "Grade 12A", "Amelia Brooks", "Active"],
      ["Mia Robinson", "ST-2026-1108", "Grade 11A", "Henry Robinson", "Active"],
      ["Oliver Kim", "ST-2026-1157", "Grade 9B", "Grace Kim", "Active"],
    ],
  },
  teachers: {
    description: "The people making a difference, one classroom at a time.",
    columns: ["Teacher", "Faculty ID", "Department", "Assigned class", "Status"],
    rows: [
      ["Sarah Johnson", "FAC-001", "Mathematics", "Grade 9A", "Active"],
      ["Michael Chen", "FAC-064", "Science", "Grade 10B", "Active"],
      ["Emily Davis", "FAC-012", "English", "Grade 12A", "Active"],
      ["James Miller", "FAC-028", "History", "Grade 11B", "Active"],
      ["Aisha Hassan", "FAC-036", "Computer Science", "Grade 10A", "Active"],
      ["David Park", "FAC-041", "Physical Education", "Grade 9B", "Active"],
    ],
  },
  classes: {
    description: "A place for every learner. An overview of your classrooms.",
    columns: ["Class", "Class teacher", "Students", "Room", "Status"],
    rows: [
      ["Grade 9A", "Sarah Johnson", "30", "A-101", "Active"],
      ["Grade 9B", "David Park", "29", "A-102", "Active"],
      ["Grade 10A", "Aisha Hassan", "31", "B-201", "Active"],
      ["Grade 10B", "Michael Chen", "30", "B-202", "Active"],
      ["Grade 11B", "James Miller", "30", "C-302", "Active"],
      ["Grade 12A", "Emily Davis", "29", "D-401", "Active"],
    ],
  },
  attendance: {
    description: "Every day counts. Sample attendance for November 27, 2026.",
    columns: ["Student", "Class", "Date", "Check-in", "Status"],
    rows: [
      ["Emma Wilson", "Grade 10A", "Nov 27, 2026", "7:48 AM", "Present"],
      ["Noah Thompson", "Grade 10B", "Nov 27, 2026", "7:55 AM", "Present"],
      ["Sophia Patel", "Grade 10A", "Nov 27, 2026", "8:14 AM", "Late"],
      ["Liam Anderson", "Grade 9A", "Nov 27, 2026", "7:42 AM", "Present"],
      ["Isabella Garcia", "Grade 11B", "Nov 27, 2026", "—", "Absent"],
      ["Ethan Brooks", "Grade 12A", "Nov 27, 2026", "7:51 AM", "Present"],
    ],
  },
  results: {
    description: "Celebrate progress with a clear view of academic performance.",
    columns: ["Student", "Class", "Assessment", "Score", "Status"],
    rows: [
      ["Isabella Garcia", "Grade 11B", "Mathematics midterm", "94 / 100", "Published"],
      ["Mia Robinson", "Grade 11A", "Mathematics midterm", "89 / 100", "Published"],
      ["Ethan Brooks", "Grade 12A", "English assessment", "92 / 100", "Published"],
      ["Emma Wilson", "Grade 10A", "Science midterm", "87 / 100", "Published"],
      ["Noah Thompson", "Grade 10B", "Science midterm", "91 / 100", "Published"],
    ],
  },
};
