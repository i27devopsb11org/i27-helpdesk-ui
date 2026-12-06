"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, AlertCircle, X } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastProps {
    message: string;
    type?: ToastType;
    duration?: number;
    onClose: () => void;
}

const icons = {
    success: <CheckCircle2 size={16} className="text-emerald-400" />,
    error: <XCircle size={16} className="text-red-400" />,
    info: <AlertCircle size={16} className="text-blue-300" />,
};

const borderColors = {
    success: "border-l-emerald-500",
    error: "border-l-red-500",
    info: "border-l-blue-500",
};

export default function Toast({
    message,
    type = "info",
    duration = 4000,
    onClose,
}: ToastProps) {
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            setExiting(true);
            setTimeout(onClose, 300);
        }, duration);
        return () => clearTimeout(timer);
    }, [duration, onClose]);

    return (
        <div className="fixed bottom-5 right-5 z-50">
            <div
                className={`
          flex items-center gap-2.5 bg-gray-900 text-white rounded-md shadow-lg px-3.5 py-2.5
          
          max-w-[420px]
          ${exiting ? "animate-toast-out" : "animate-toast-in"}
        `}
            >
                {icons[type]}
                <p className="text-[13px] text-white flex-1">{message}</p>
                <button
                    onClick={() => {
                        setExiting(true);
                        setTimeout(onClose, 300);
                    }}
                    className="p-1 rounded hover:bg-white/10"
                >
                    <X size={14} className="text-gray-400" />
                </button>
            </div>
        </div>
    );
}
