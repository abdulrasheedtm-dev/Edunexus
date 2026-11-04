import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { restoreSession, selectAuthStatus } from "../store/slices/authSlice";
import { AppRouter } from "../routes/AppRouter";

export default function App() {
  const dispatch = useDispatch();
  const authStatus = useSelector(selectAuthStatus);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (authStatus === "restoring") {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          background: "#EDEEE8",
        }}
      >
        <div
          style={{
            fontFamily: "IBM Plex Mono, monospace",
            fontSize: 13,
            color: "#3A4F63",
          }}
        >
          Restoring session…
        </div>
      </div>
    );
  }

  return <AppRouter />;
}
