import { useEffect, useState } from "react";

interface CustomAlertProps {
  message: string | null;
  type: "success" | "error" | "warning";
  onClose: () => void;
  autoCloseDelay?: number;
}

export default function Alert({
  message,
  type,
  onClose,
  autoCloseDelay = 3000,
}: CustomAlertProps) {
  const [isVisible, setIsVisible] = useState<boolean>(true);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        onClose();
      }, autoCloseDelay);
      return () => clearTimeout(timer);
    }
  }, [message, autoCloseDelay, onClose]);

  if (!isVisible || !message) return null;

  return (
    <div
      className={`fixed top-5 left-1/2 transform -translate-x-1/2 w-full max-w-xs p-4 rounded-md flex items-center justify-between text-white ${alertTypeStyles[type]}`}
    >
      <div className="flex-1">{message}</div>
      <button
        type="button"
        className="ml-4 text-xl"
        onClick={() => {
          setIsVisible(false);
          onClose();
        }}
      >
        &times;
      </button>
    </div>
  );
}

const alertTypeStyles = {
  success: "bg-green-500",
  error: "bg-red-500",
  warning: "bg-yellow-500",
};
