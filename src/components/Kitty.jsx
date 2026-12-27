// Our own cheetah kitten with cat-eye glasses. It shows only in the Vintage Cheetah Kitty theme (see .kitty-only in index.css).
export default function Kitty({ size = 110, className = '' }) {
  return <svg viewBox="0 0 120 104" width={size} height={size * 104 / 120} aria-hidden="true" className={`kitty-only shrink-0 ${className}`}>
    <g stroke="#2e1710" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
      <path d="M22 46C17 28 17 14 22 7C33 11 42 18 47 25Z" fill="#dfa866" /><path d="M98 46C103 28 103 14 98 7C87 11 78 18 73 25Z" fill="#dfa866" />
      <path d="M26 33C24 24 24 19 25.500 15C31 18 35 21 38 25Z" fill="#e79a92" stroke="none" /><path d="M94 33C96 24 96 19 94.500 15C89 18 85 21 82 25Z" fill="#e79a92" stroke="none" />
      <path d="M60 20C88 20 104 38 104 61C104 84 85 97 60 97C35 97 16 84 16 61C16 38 32 20 60 20Z" fill="#e9b877" />
    </g>
    <path d="M60 64C74 64 83 71 83 80C83 90 73 95 60 95C47 95 37 90 37 80C37 71 46 64 60 64Z" fill="#fff4e2" />
    <g fill="#2e1710"><ellipse cx="60" cy="29" rx="3" ry="4.500" /><ellipse cx="49" cy="33" rx="2.600" ry="3.800" transform="rotate(20 49 33)" /><ellipse cx="71" cy="33" rx="2.600" ry="3.800" transform="rotate(-20 71 33)" /><ellipse cx="25" cy="72" rx="3" ry="2.200" /><ellipse cx="95" cy="72" rx="3" ry="2.200" /><ellipse cx="31" cy="82" rx="2.700" ry="2" /><ellipse cx="89" cy="82" rx="2.700" ry="2" /><ellipse cx="23" cy="61" rx="2" ry="2.600" /><ellipse cx="97" cy="61" rx="2" ry="2.600" /></g>
    <g fill="none" stroke="#2e1710" strokeLinecap="round"><path d="M50 62C48 69 46 75 47 82" strokeWidth="2.600" /><path d="M70 62C72 69 74 75 73 82" strokeWidth="2.600" /><path d="M60 76V80M60 80C57 85 52 85 50 82M60 80C63 85 68 85 70 82" strokeWidth="2.200" /><path d="M32 77L10 73M33 82L12 86M88 77L110 73M87 82L108 86" strokeWidth="1.500" /></g>
    <path d="M55.500 71H64.500C64.500 74.500 62 76.500 60 77C58 76.500 55.500 74.500 55.500 71Z" fill="#b0473f" />
    <g stroke="#7c1f2d" strokeWidth="3.400" strokeLinejoin="round"><path d="M24 43C34 44 46 45 55 49C56 60 50 66 42 66C33 66 29 59 28 51Z" fill="#fff8ec" /><path d="M96 43C86 44 74 45 65 49C64 60 70 66 78 66C87 66 91 59 92 51Z" fill="#fff8ec" /><path d="M55 51C58 49 62 49 65 51" fill="none" /></g>
    <g fill="#2e1710"><ellipse cx="43" cy="55" rx="4.600" ry="6" /><ellipse cx="77" cy="55" rx="4.600" ry="6" /></g><g fill="#fff"><circle cx="44.800" cy="52.600" r="1.700" /><circle cx="78.800" cy="52.600" r="1.700" /></g>
    <g fill="#d9972f"><circle cx="28.500" cy="45.500" r="1.600" /><circle cx="91.500" cy="45.500" r="1.600" /></g>
  </svg>
}
