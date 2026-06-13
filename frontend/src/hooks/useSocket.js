import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

let socketInstance = null;

export const useSocket = () => {
  const socketRef = useRef(null);

  useEffect(() => {
    if (!socketInstance) {
      socketInstance = io(import.meta.env.VITE_API_URL || "http://localhost:3000", {
        withCredentials: true,
      });
    }
    socketRef.current = socketInstance;

    return () => {
      // Don't disconnect on component unmount — keep a singleton
    };
  }, []);

  return socketRef.current;
};

export const getSocket = () => socketInstance;
