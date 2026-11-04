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
import assessmentsReducer from "./slices/assessmentsSlice";
import auditReducer from "./slices/auditSlice";
import toastReducer from "./slices/toastSlice";
import { sessionExpired, sessionReplaced } from "./slices/authSlice";
import { addToast } from "./slices/toastSlice";
import {
  setSessionExpiredHandler,
  setSessionRefreshedHandler,
} from "../services/api";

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
    assessments: assessmentsReducer,
    audit: auditReducer,
    toasts: toastReducer,
  },
});
setSessionExpiredHandler(() => store.dispatch(sessionExpired()));
setSessionRefreshedHandler((user) => {
  const current = store.getState().auth.user;
  if (current && user && current.userId !== user.userId) {
    store.dispatch(sessionReplaced(user));
    store.dispatch(
      addToast({
        type: "notice",
        title: "Account changed",
        message: `Another tab signed in as ${user.name} (${user.role}), so this tab now shows that account.`,
      }),
    );
  }
});
