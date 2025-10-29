import React, { useEffect, useRef } from "react";

interface DropdownProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  children: React.ReactNode;
  clickable?: boolean;
}

export default function Dropdown({
  title,
  children,
  clickable = false,
  ...props
}: DropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleDropdown = () => {
    if (clickable) {
      setIsOpen((prev) => !prev);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div
      {...props}
      className={`relative inline-block text-left group ${props.className}`}
      ref={dropdownRef}
    >
      <button
        type="button"
        onClick={toggleDropdown}
        className="w-full flex items-center justify-between betwee gap-2 px-4 py-2 rounded-md hover:bg-secondary-hover focus:outline-none hover:cursor-pointer"
      >
        {title}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          role="img"
          aria-label="Lista de especies"
          className="size-4"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m19.5 8.25-7.5 7.5-7.5-7.5"
          />
        </svg>
      </button>

      <select
        className={`w-full min-w-fit right-0 absolute bg-primary-bg rounded-md shadow-xl z-10 opacity-0 ${clickable ? (isOpen ? "opacity-100 block" : "opacity-0 hidden") : "hidden group-hover:opacity-100 group-hover:block"} transition-opacity duration-300 ease-in-out`}
      >
        {React.Children.map(children, (child) => {
          if (
            React.isValidElement<{
              className?: string;
              onClick?: React.MouseEventHandler<HTMLDivElement>;
            }>(child)
          ) {
            return React.cloneElement(child, {
              className: `w-full py-3 px-6 rounded-md whitespace-nowrap hover:bg-primary-bg-hover hover:cursor-pointer ${child.props.className || ""}`,
              onClick: (e) => {
                child.props.onClick?.(e);
                setIsOpen(false);
              },
            });
          }
          return child;
        })}
      </select>
    </div>
  );
}
