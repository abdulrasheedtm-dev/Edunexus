import { useSelector } from "react-redux";
import { selectPermissions } from "../store/slices/authSlice";
export function usePermission() {
  const permissions = useSelector(selectPermissions);
  return (permission) => permissions.includes(permission);
}
