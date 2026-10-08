import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import institutionReducer from "./slices/institutionSlice";
import usersReducer from "./slices/usersSlice";
import departmentsReducer from "./slices/departmentsSlice";
import departmentSubjectsReducer from "./slices/departmentsubjectsslice";
import academicYearsReducer from "./slices/academicYearsSlice";
import classesReducer from "./slices/classesSlice";
import subjectsReducer from "./slices/subjectsSlice";
import studentsReducer from "./slices/studentsSlice";
import teachersReducer from "./slices/teachersSlice";
import attendanceReducer from "./slices/attendanceSlice";
import assessmentsReducer from "./slices/assessmentsSlice";
import auditReducer from "./slices/auditSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    institution: institutionReducer,
    users: usersReducer,
    departments: departmentsReducer,
    departmentSubjects: departmentSubjectsReducer,
    academicYears: academicYearsReducer,
    classes: classesReducer,
    subjects: subjectsReducer,
    students: studentsReducer,
    teachers: teachersReducer,
    attendance: attendanceReducer,
    assessments: assessmentsReducer,
    audit: auditReducer,
  },
});
