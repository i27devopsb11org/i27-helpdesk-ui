"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
    title: string;
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    maxWidth?: string;
}

export default function Modal({
    title,
    isOpen,
    onClose,
    children,
    maxWidth = "max-w-md",
}: ModalProps) {
    // Prevent background scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
            />

            {/* Modal content */}
            <div
                className={`relative bg-white rounded-lg border border-gray-200 shadow-xl w-full ${maxWidth}`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 h-12 border-b border-gray-200">
                    <h3 className="text-[15px] font-semibold text-gray-900">{title}</h3>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-md hover:bg-gray-100"
                    >
                        <X size={16} className="text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-4">{children}</div>
            </div>
        </div>
    );
}
