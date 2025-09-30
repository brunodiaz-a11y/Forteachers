import React from 'react';

interface FooterProps {
  color: string;
  audience: string;
}

const Footer: React.FC<FooterProps> = ({ color, audience }) => {
  const pathData = {
    Kids: "M0,30 C100,0 200,60 300,30 V60 H0 Z",
    Teens: "M0,40 C100,20 200,50 300,40 V60 H0 Z",
    Adults: "M0,45 C100,35 200,55 300,45 V60 H0 Z",
  };

  const selectedPath = pathData[audience as keyof typeof pathData] || pathData.Adults;

  return (
    <div className="absolute bottom-0 left-0 w-full h-auto z-0">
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

export default Footer;
