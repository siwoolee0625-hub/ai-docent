"use client";

import {
  captureNativeCameraPhoto,
  isNativeApp,
  preloadScanPermissionPlugins,
  queryCameraAccess,
  recheckCameraAccess,
  subscribeCameraPermission,
} from "@/lib/device-permission-client";
import {
  CAMERA_OPEN_FAILED_MESSAGE,
  type CameraAccess,
} from "@/lib/device-permissions";
import { useEffect, useRef, useState, type MouseEvent } from "react";

const INITIAL_ACCESS: CameraAccess = {
  state: "prompt",
  denialObserved: false,
};

export function useScanPermissionGate() {
  const [ready, setReady] = useState(false);
  const [access, setAccess] = useState<CameraAccess>(INITIAL_ACCESS);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);

  useEffect(() => {
    preloadScanPermissionPlugins();
    let cancelled = false;

    function apply(next: CameraAccess) {
      if (!cancelled && !pendingRef.current) {
        setAccess(next);
        setReady(true);
      }
    }

    void queryCameraAccess()
      .then((next) => {
        if (cancelled) {
          return;
        }
        setAccess(next);
        setReady(true);
      })
      .catch(() => {
        // A failed or rejected background check is not a disabled button.
      });

    function onVisible() {
      if (document.visibilityState !== "visible") {
        return;
      }
      void queryCameraAccess().then(apply).catch(() => undefined);
    }

    document.addEventListener("visibilitychange", onVisible);
    const unsubscribe = subscribeCameraPermission(apply);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      unsubscribe();
    };
  }, []);

  function onCameraClick(
    event: MouseEvent<HTMLButtonElement>,
    input: HTMLInputElement | null,
    handlers: {
      onPhoto: (file: File) => void;
      onError: (message: string) => void;
    },
  ) {
    event.preventDefault();
    if (pendingRef.current) {
      return;
    }

    if (!isNativeApp()) {
      if (!input) {
        handlers.onError(CAMERA_OPEN_FAILED_MESSAGE);
        return;
      }
      try {
        input.click();
      } catch {
        handlers.onError(CAMERA_OPEN_FAILED_MESSAGE);
      }
      return;
    }

    pendingRef.current = true;
    setPending(true);
    void captureNativeCameraPhoto()
      .then((result) => {
        if (result.ok) {
          setAccess({ state: "granted", denialObserved: false });
          setReady(true);
          handlers.onPhoto(result.file);
          return;
        }
        if (result.kind === "denied") {
          setAccess({ state: "denied", denialObserved: true });
          setReady(true);
        } else if (result.kind === "unavailable") {
          setAccess({ state: "unavailable", denialObserved: true });
          setReady(true);
        }
        handlers.onError(result.message);
      })
      .catch(() => {
        setAccess({ state: "unavailable", denialObserved: true });
        setReady(true);
        handlers.onError(CAMERA_OPEN_FAILED_MESSAGE);
      })
      .finally(() => {
        pendingRef.current = false;
        setPending(false);
      });
  }

  function onRecheckCamera() {
    if (pendingRef.current || access.state !== "denied") {
      return;
    }
    pendingRef.current = true;
    setPending(true);
    void recheckCameraAccess(access)
      .then((next) => {
        setAccess(next);
      })
      .finally(() => {
        pendingRef.current = false;
        setPending(false);
      });
  }

  return {
    ready,
    camera: access.state,
    pending,
    onCameraClick,
    onRecheckCamera,
  };
}
