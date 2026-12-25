import { useEffect, useState } from "react";
import { io } from "socket.io-client";

let socketInstance = null;

export const useSocket = () => {
  const [socket, setSocket] = useState(socketInstance);

  useEffect(() => {
    if (!socketInstance) {
      const target =
        import.meta.env.VITE_API_URL ||
        (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
      socketInstance = io(target, {
        withCredentials: true,
      });
    }
    setSocket(socketInstance);
  }, []);

  return socket;
};

export const getSocket = () => socketInstance;
