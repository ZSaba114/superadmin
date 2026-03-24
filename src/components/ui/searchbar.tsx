import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
  hideOnMobile?: boolean;
}

export function SearchBar({ 
  placeholder = "Search...", 
  className,
  onSearch,
  hideOnMobile = false 
}: SearchBarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <div
      className={cn(
        "relative transition-all duration-300 ease-in-out",
        searchFocused ? "flex-[1.2]" : "flex-1",
        "max-w-sm",
        hideOnMobile && "hidden lg:flex",
        className
      )}
    >
      <Search
        className={cn(
          "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none transition-colors duration-200",
          searchFocused ? "text-foreground" : "text-muted-foreground"
        )}
      />
      <input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={handleSearchChange}
        onFocus={() => setSearchFocused(true)}
        onBlur={() => setSearchFocused(false)}
        className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-card focus:shadow-md shadow-sm transition-all duration-200"
      />
    </div>
  );
}

export default SearchBar;
