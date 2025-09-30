import React from 'react';

interface HeaderProps {
  color: string;
  audience: string;
}

const Header: React.FC<HeaderProps> = ({ color, audience }) => {
  const pathData = {
    Kids: "M0,0 H300 V30 C200,60 100,0 0,30 Z",
    Teens: "M0,0 H300 V20 C200,40 100,10 0,20 Z",
    Adults: "M0,0 H300 V15 C200,25 100,5 0,15 Z",
  };
  
  const selectedPath = pathData[audience as keyof typeof pathData] || pathData.Adults;

  return (
    <div className="absolute top-0 left-0 w-full h-auto z-0">
      <svg
        viewBox="0 0 300 60"
        preserveAspectRatio="none"
        className="w-full"
      >
        <path d={selectedPath} fill={color} />
      </svg>
    </div>
  );
};

export default Header;
