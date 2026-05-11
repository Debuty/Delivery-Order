"use client";

import { useEffect, useRef } from "react";
import { useLazyMeQuery } from "@/features/auth/api/authApi";
import { clearUser, setUser } from "@/features/auth/store/authSlice";
import { useAppDispatch } from "@/shared/hooks/useAppDispatch";

export function AuthHydrator() {
  const dispatch = useAppDispatch();
  const [fetchMe] = useLazyMeQuery();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) {
      return;
    }
    ran.current = true;

    void fetchMe()
      .unwrap()
      .then((data) => {
        dispatch(setUser(data.user));
      })
      .catch(() => {
        dispatch(clearUser());
      });
  }, [dispatch, fetchMe]);

  return null;
}
