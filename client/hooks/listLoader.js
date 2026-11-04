import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
export function useListLoader(fetchThunk, status) {
  const dispatch = useDispatch();
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current && status === "idle") dispatch(fetchThunk());
  }, [dispatch, fetchThunk, status]);

  useEffect(() => {
    dispatch(fetchThunk());
    mounted.current = true;
  }, [dispatch, fetchThunk]);
}
