import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import institutionReducer from "./slices/institutionSlice";
import usersReducer from "./slices/usersSlice";
import departmentsReducer from "./slices/departmentsSlice";
import academicYearsReducer from "./slices/academicYearsSlice";
import classesReducer from "./slices/classesSlice";
import subjectsReducer from "./slices/subjectsSlice";
import studentsReducer from "./slices/studentsSlice";
import teachersReducer from "./slices/teachersSlice";
import attendanceReducer from "./slices/attendanceSlice";
import assessmentsReducer from "./slices/assessmentsSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    institution: institutionReducer,
    users: usersReducer,
    departments: departmentsReducer,
    academicYears: academicYearsReducer,
    classes: classesReducer,
    subjects: subjectsReducer,
    students: studentsReducer,
    teachers: teachersReducer,
    attendance: attendanceReducer,
    assessments: assessmentsReducer,
  },
});
