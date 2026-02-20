import React, { useState, useMemo, useRef, useEffect } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { freelancerCategories, getGroupedCategories, groupOrder, groupIcons } from "@/data/freelancerCategories";

interface CategoryComboboxProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
}

const CategoryCombobox = ({
  value,
  onValueChange,
  placeholder = "Välj kategori...",
  className,
  triggerClassName,
}: CategoryComboboxProps) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedCategory = freelancerCategories.find((cat) => cat.value === value);

  // Filter and group categories based on search
  const filteredGroups = useMemo(() => {
    const searchLower = search.toLowerCase().trim();
    
    if (!searchLower) {
      return getGroupedCategories();
    }
    
    // Filter categories that match the search
    const matchingCategories = freelancerCategories.filter((cat) =>
      cat.label.toLowerCase().includes(searchLower) ||
      cat.value.toLowerCase().includes(searchLower) ||
      cat.group.toLowerCase().includes(searchLower)
    );
    
    // Group the matching categories
    return groupOrder
      .map(groupName => ({
        name: groupName,
        icon: groupIcons[groupName],
        categories: matchingCategories.filter(cat => cat.group === groupName),
      }))
      .filter(group => group.categories.length > 0);
  }, [search]);

  // Focus search input when popover opens
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    } else {
      setSearch("");
    }
  }, [open]);

  const handleSelect = (categoryValue: string) => {
    onValueChange(categoryValue);
    setOpen(false);
    setSearch("");
  };

  const totalResults = filteredGroups.reduce((acc, group) => acc + group.categories.length, 0);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(
            "w-full justify-between font-normal text-foreground",
            triggerClassName
          )}
        >
          <span className={cn(!value && "text-muted-foreground", value && "text-foreground")}>{selectedCategory ? selectedCategory.label : placeholder}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className={cn("w-[var(--radix-popover-trigger-width)] p-0 bg-popover z-[60]", className)}
        align="start"
        side="bottom"
        sideOffset={4}
        avoidCollisions={true}
        collisionPadding={16}
      >
        <div className="flex items-center border-b px-3 py-2">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            ref={inputRef}
            placeholder="Sök kategori..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 border-0 bg-transparent p-0 shadow-none focus-visible:ring-0 placeholder:text-muted-foreground"
          />
        </div>
        <ScrollArea className="max-h-[min(350px,50dvh)]">
          {totalResults === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              Ingen kategori hittades
            </div>
          ) : (
            <div className="p-1">
              {filteredGroups.map((group) => {
                const GroupIcon = group.icon;
                return (
                  <div key={group.name} className="mb-2">
                    <div className="px-2 py-2 text-xs font-semibold text-foreground/70 uppercase tracking-wider sticky top-0 bg-popover flex items-center gap-2">
                      {GroupIcon && <GroupIcon className="h-3.5 w-3.5" />}
                      {group.name}
                    </div>
                    {group.categories.map((cat) => (
                      <button
                        key={cat.value}
                        type="button"
                        onClick={() => handleSelect(cat.value)}
                        className={cn(
                          "relative flex w-full cursor-pointer select-none items-center rounded-sm py-2 pl-8 pr-2 text-sm text-foreground outline-none transition-colors",
                          "hover:bg-accent hover:text-accent-foreground",
                          "focus:bg-accent focus:text-accent-foreground",
                          value === cat.value && "bg-accent"
                        )}
                      >
                        <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
                          {value === cat.value && <Check className="h-4 w-4" />}
                        </span>
                        {cat.label}
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

export default CategoryCombobox;
