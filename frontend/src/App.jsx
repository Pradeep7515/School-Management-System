import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import School from "./school/School";
import Dashboard from "./school/components/dashboard/Dashboard";
import Class from "./school/components/class/Class";
import Examinations from "./school/components/examinations/Examinations";
import Notice from "./school/components/notice/Notice";
import Schedule from "./school/components/schedule/Schedule";
import Students from "./school/components/students/Students";
import Teachers from "./school/components/teachers/Teachers";
import Subjects from "./school/components/subjects/Subjects";
import Home from "./client/conponents/home/Home";
import Client from "./client/Client";
import Login from "./client/conponents/login/Login";
import Register from "./client/conponents/register/register";
import TeacherDetails from "./teacher/components/teacher details/TeacherDetails";
import ScheduleTeacher from "./teacher/components/schedule/ScheduleTeacher";
import AttendanceTeacher from "./teacher/components/attendance/AttendanceTeacher";
import ExaminationsTeacher from "./teacher/components/examinations/ExaminationsTeacher";
import NoticeTeacher from "./teacher/components/notice/NoticeTeacher";
import Teacher from "./teacher/Teacher";
import Student from "./student/Student";
import StudentDetails from "./student/components/student details/StudentDetails";
import AttendanceStudent from "./student/components/attendance/AttendanceStudent";
import ExaminationsStudent from "./student/components/examinations/ExaminationsStudent";
import NoticeStudent from "./student/components/notice/NoticeStudent";
import ScheduleStudent from "./student/components/schedule/ScheduleStudent";
import ProtectedRoute from "./guard/ProtectedRoute.jsx";
import { AuthContext, AuthProvider } from "./context/AuthContext";
import AttendanceStudentList from "./school/components/attendance/AttendanceStudentList.jsx";
import AttendanceDetails from "./school/components/attendance/AttendanceDetails.jsx";
import LogOut from "./client/conponents/logout/LogOut.jsx";
import DraggableButton from "./basc utility components/draggable/DraggableButton.jsx";
import { ThemeProvider } from "@emotion/react";
import { useContext } from "react";
import lightTheme from "./basc utility components/light theme/lightTheme.js";
import darkTheme from "./basc utility components/dark theme/darkTheme.js";
import Assignment from "./school/components/assignment/Assignment.jsx";
import StudentFees from "./school/components/fees/StudentFees.jsx";
import ClerkRegister from "./client/conponents/Clerk Register/Register.jsx";
import Fees from "./student/components/fees/Fees.jsx";
import Meetings from "./school/components/StaffMeeting/Meetings.jsx";
import Staff from "./school/components/sfatt/Staff.jsx";
import Standard from "./school/components/standard/Standard.jsx";
import TeacherAssignment from "./teacher/components/assignment/Assignment.jsx";
import AssignmentStudentDetails from "./teacher/components/assignment/StudentDetails.jsx";
import Parent from "./parent/Parent.jsx";
import ParentDetails from "./parent/components/parent Details/ParentDetails.jsx";
import ShowAttendances from "./parent/components/attendances/Attendances.jsx";
import ShowExaminations from "./parent/components/examinations/Examinations.jsx";
import ShowNotices from "./parent/components/notices/Notices.jsx";
import ShowAssignments from "./parent/components/assignments/Assignments.jsx";
import ShowFees from "./parent/components/fees/Fees.jsx";
import ShowStudentSchedule from "./parent/components/schedule/Schedule.jsx";
import StudentComplain from "./teacher/components/student complain/StudentComplain.jsx";
import ShowMeetings from "./teacher/components/Meetings/ShowMeetings.jsx";
import Event from "./school/components/event/Event.jsx";
import ParentRegisterForm from "./parent/components/parent register/ParentRegisterForm.jsx";
import ParentStatus from "./school/components/parent status/ParentStatus.jsx";
import AssignmentStudent from "./student/components/assignments/AssignmentStudent.jsx";
import ExamStudentDetail from "./school/components/examinations/ExamStudentDetail.jsx";
import Result from "./student/components/exam result/Result.jsx";
import StudentResult from "./teacher/components/examinations/StudentResult.jsx";
import StudentResultDetail from "./parent/components/student result/StudentResultDetail.jsx";
import ShowStudentComplaint from "./parent/components/student complaint/ShowStudentComplaint.jsx";
import SingleStudentDetail from "./school/components/students/SingleStudentDetail.jsx";
import MultiExam from "./school/components/examinations/MultiExam.jsx";
import NotFound from "./client/conponents/Page not Found/NotFound.jsx";

function App() {
  const { dark } = useContext(AuthContext);

  return (
    <ThemeProvider theme={dark ? darkTheme : lightTheme}>
      <DraggableButton />
      <BrowserRouter>
        <Routes>
          {/* School */}
          <Route
            path="school"
            element={
              <ProtectedRoute allowedRoles={["SCHOOL", "clerk", "principal"]}>
                <School />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="attendance" element={<AttendanceStudentList />} />
            <Route path="attendance/:id" element={<AttendanceDetails />} />
            <Route path="class" element={<Class />} />
            <Route path="examinations" element={<Examinations />} />
            <Route path="multiexam" element={<MultiExam />} />
            <Route path="notice" element={<Notice />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="students" element={<Students />} />
            <Route path="students/:id" element={<SingleStudentDetail />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="assignments" element={<Assignment />} />
            <Route path="fees" element={<StudentFees />} />
            <Route path="meeting" element={<Meetings />} />
            <Route path="staff" element={<Staff />} />
            <Route path="standard" element={<Standard />} />
            <Route path="event" element={<Event />} />
            <Route path="parent-status" element={<ParentStatus />} />
            <Route
              path="examinations/:classId/:examinationId"
              element={<ExamStudentDetail />}
            />
          </Route>

          {/* Student */}
          <Route
            path="student"
            element={
              <ProtectedRoute allowedRoles={["STUDENT"]}>
                <Student />
              </ProtectedRoute>
            }
          >
            <Route index element={<StudentDetails />} />
            <Route path="attendance" element={<AttendanceStudent />} />
            <Route path="examinations" element={<ExaminationsStudent />} />
            <Route path="notice" element={<NoticeStudent />} />
            <Route path="schedule" element={<ScheduleStudent />} />
            <Route path="fees" element={<Fees />} />
            <Route path="assignments" element={<AssignmentStudent />} />
            <Route path="examresult" element={<Result />} />
          </Route>
          {/* Teacher */}
          <Route
            path="teacher"
            element={
              <ProtectedRoute allowedRoles={["TEACHER"]}>
                <Teacher />
              </ProtectedRoute>
            }
          >
            <Route index element={<TeacherDetails />} />
            <Route path="attendance" element={<AttendanceTeacher />} />
            <Route path="examinations" element={<ExaminationsTeacher />} />
            <Route path="notice" element={<NoticeTeacher />} />
            <Route path="schedule" element={<ScheduleTeacher />} />
            <Route path="assignments" element={<TeacherAssignment />} />
            <Route path="studentcomplain" element={<StudentComplain />} />
            <Route path="meeting" element={<ShowMeetings />} />
            <Route
              path="assignments/:classId/:assignmentId"
              element={<AssignmentStudentDetails />}
            />
            <Route
              path="examinations/:classId/:examinationId"
              element={<StudentResult />}
            />
          </Route>

          {/* Parent */}
          <Route
            path="parent"
            element={
              <ProtectedRoute allowedRoles={["PARENT"]}>
                <Parent />
              </ProtectedRoute>
            }
          >
            <Route index element={<ParentDetails />} />
            <Route path="attendance" element={<ShowAttendances />} />
            <Route path="examinations" element={<ShowExaminations />} />
            <Route path="notice" element={<ShowNotices />} />
            <Route path="assignments" element={<ShowAssignments />} />
            <Route path="fees" element={<ShowFees />} />
            <Route path="schedule" element={<ShowStudentSchedule />} />
            <Route path="studentresult" element={<StudentResultDetail />} />
            <Route path="studentcomplain" element={<ShowStudentComplaint />} />
          </Route>

          {/* Client */}
          <Route path="/" element={<Client />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="clerkRegister" element={<ClerkRegister />} />
            <Route path="logout" element={<LogOut />} />
            <Route path="parent/register" element={<ParentRegisterForm />} />
            <Route path="*" element={<NotFound />} />

            {/* <Route path="student/logout" element={<LogOut />} />
            <Route path="teacher/logout" element={<LogOut />} /> */}
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
