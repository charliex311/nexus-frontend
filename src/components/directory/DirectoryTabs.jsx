import React from "react";
import { Building2, Brain, Heart, Newspaper } from "lucide-react";

const DIRECTORIES = [
  { id: "business", label: "Business Directory", icon: Building2, color: "#3F51B5" },
  { id: "ai", label: "AI Directory", icon: Brain, color: "#E91E63" },
  { id: "help", label: "Help Directory", icon: Heart, color: "#00BCD4" },
  { id: "local", label: "The Local", icon: Newspaper, color: "#FF9800" }
];

export default function DirectoryTabs({ selectedDirectory, onDirectoryChange }) {
  return (
    <div className="md-elevation-2 bg-white rounded-lg p-2 mb-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {DIRECTORIES.map((directory) => {
          const Icon = directory.icon;
          const isSelected = selectedDirectory === directory.id;
          
          return (
            <button
              key={directory.id}
              onClick={() => onDirectoryChange(directory.id)}
              className={`relative p-6 rounded-lg md-ripple md-transition overflow-hidden ${
                isSelected ? "md-elevation-4" : "hover:md-elevation-1 hover:bg-gray-50"
              }`}
              style={{
                backgroundColor: isSelected ? directory.color : "white",
                color: isSelected ? "white" : "var(--md-text-primary)"
              }}
            >
              <div className="relative z-10 flex flex-col items-center gap-3">
                <Icon className="w-8 h-8" />
                <span className="font-medium text-base md:text-lg">{directory.label}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}