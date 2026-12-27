import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { getDonorById, logoutUser } from "../api";

const AuthContext = createContext(null);
const AUTH_STORAGE_KEYS = ["accessToken", "refreshToken", "authRole", "userId"];
const INITIAL_AUTH_STATE = {
  role: null,
  accessToken: null,
  refreshToken: null,
  userId: null,
};

function readStoredAuth() {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    const role = storage.getItem("authRole");
    const accessToken = storage.getItem("accessToken");
    const refreshToken = storage.getItem("refreshToken");
    const userId = storage.getItem("userId");

    if (
      (role === "DONOR" || role === "ORPHANAGE" || role === "ADMIN") &&
      accessToken &&
      refreshToken
    ) {
      return { role, accessToken, refreshToken, userId };
    }
  }

  return INITIAL_AUTH_STATE;
}

function authReducer(state, action) {
  switch (action.type) {
    case "login":
      return action.payload;
    case "logout":
      return INITIAL_AUTH_STATE;
    default:
      return state;
  }
}

function clearStoredAuth(storage) {
  AUTH_STORAGE_KEYS.forEach((key) => storage.removeItem(key));
}

export function AuthProvider({ children }) {
  const [auth, dispatch] = useReducer(authReducer, undefined, readStoredAuth);
  const [donorProfileState, setDonorProfileState] = useState({
    userId: null,
    profile: null,
    error: "",
  });

  useEffect(() => {
    if (auth.role !== "DONOR" || !auth.userId) return undefined;

    const controller = new AbortController();
    getDonorById(auth.userId, controller.signal)
      .then((profile) => {
        setDonorProfileState({ userId: auth.userId, profile, error: "" });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setDonorProfileState({
          userId: auth.userId,
          profile: null,
          error:
            error instanceof Error
              ? error.message
              : "Could not load donor profile.",
        });
      });

    return () => controller.abort();
  }, [auth.role, auth.userId]);

  const login = useCallback(
    ({ role, accessToken, refreshToken, userId, rememberMe }) => {
      const storage = rememberMe ? window.localStorage : window.sessionStorage;
      const otherStorage = rememberMe
        ? window.sessionStorage
        : window.localStorage;

      clearStoredAuth(otherStorage);
      clearStoredAuth(storage);
      storage.setItem("accessToken", accessToken);
      storage.setItem("refreshToken", refreshToken);
      storage.setItem("authRole", role);
      if (userId) storage.setItem("userId", userId);
      dispatch({
        type: "login",
        payload: { role, accessToken, refreshToken, userId: userId ?? null },
      });
    },
    []
  );

  const logout = useCallback(() => {
    const session = auth;
    clearStoredAuth(window.localStorage);
    clearStoredAuth(window.sessionStorage);
    dispatch({ type: "logout" });
    return logoutUser(session).catch(() => null);
  }, [auth]);

  const value = useMemo(
    () => ({
      ...auth,
      donorProfile:
        auth.role === "DONOR" && donorProfileState.userId === auth.userId
          ? donorProfileState.profile
          : null,
      donorProfileError:
        auth.role === "DONOR" && donorProfileState.userId === auth.userId
          ? donorProfileState.error
          : "",
      donorProfileLoading:
        auth.role === "DONOR" &&
        Boolean(auth.userId) &&
        donorProfileState.userId !== auth.userId,
      isAuthenticated: Boolean(auth.role && auth.accessToken),
      login,
      logout,
    }),
    [auth, donorProfileState, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);

  if (!auth) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return auth;
}
